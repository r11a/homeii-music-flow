// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";

function playbackCard() {
  const card = new (globalThis.customElements.get("homeii-music-flow"))();
  card._state.selectedPlayer = "child";
  card._state.engineAvailable = true;
  card._state.players = ["leader", "child"].map((id, index) => ({
    entity_id: id, state: "idle", attributes: {
      mass_player_id: "ma-" + id, mass_player_type: "player", group_members: ["leader", "child"],
      synced_to: index ? "ma-leader" : null, volume_level: index ? .64 : .14,
      group_volume: index ? null : .64, is_volume_muted: !!index,
    },
  }));
  card._state.engineCapabilities = { group_volume_commands: true, playback_batch: true };
  card._state.maCapabilities = { commands: {
    "players/cmd/group_volume": { available: true, parameters: ["player_id", "volume_level"] },
    "players/cmd/group_volume_mute": { available: true, parameters: ["player_id", "muted"] },
  }};
  card._ensureHomeiiEngineReadyForAction = vi.fn(async () => true);
  card._homeiiEngineRequired = () => true;
  card._toastMediaQueued = vi.fn();
  card._toastError = vi.fn();
  card._scheduleQueueRefreshAfterMutation = vi.fn();
  card._schedulePlayerStateRefresh = vi.fn();
  card._homeiiEnginePlayerCommand = vi.fn(async () => ({ ok: true }));
  card._homeiiEnginePlayMedia = vi.fn(async () => ({ ok: true }));
  return card;
}

describe("speaker group and Play All dispatch", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

  it("uses the leader maximum and coalesces drags without unmuting individual members", async () => {
    const card = playbackCard();
    expect(card._groupAverageVolume(card._state.players[1])).toBe(64);
    const pending = card._setGroupVolumeFor("child", .51);
    card._setGroupVolumeFor("child", .33);
    card._setGroupVolumeFor("child", .21);
    await vi.advanceTimersByTimeAsync(300);
    expect(await pending).toBe(true);
    expect(card._homeiiEnginePlayerCommand.mock.calls.map(([arg]) => arg)).toEqual([
      { player: "leader", command: "group_volume", volume_level: .51 },
      { player: "leader", command: "group_volume", volume_level: .21 },
    ]);
    expect(card._state.players[1].attributes.is_volume_muted).toBe(true);
  });

  it("sends native group mute to the leader and honors a second toggle", async () => {
    const card = playbackCard();
    await Promise.all([card._toggleGroupMuteFor("child"), card._toggleGroupMuteFor("child")]);
    expect(card._homeiiEnginePlayerCommand.mock.calls.map(([arg]) => arg)).toEqual([
      { player: "leader", command: "group_volume_mute", is_volume_muted: true },
      { player: "leader", command: "group_volume_mute", is_volume_muted: false },
    ]);
  });

  it("keeps individual volume writes on legacy servers and never unmutes a muted member", async () => {
    const card = playbackCard();
    card._state.maCapabilities = {};
    const pending = card._setGroupVolumeFor("child", .37);
    await vi.advanceTimersByTimeAsync(250);
    expect(await pending).toBe(true);
    expect(card._homeiiEnginePlayerCommand.mock.calls.map(([arg]) => arg)).toEqual([
      { player: "leader", command: "volume", volume_level: .37 },
      { player: "child", command: "volume", volume_level: .37 },
    ]);
  });

  it("does not bypass denied group actions with individual speaker writes", async () => {
    const card = playbackCard();
    card._state.maCapabilities.commands["players/cmd/group_volume"].permitted = false;
    card._state.maCapabilities.commands["players/cmd/group_volume_mute"].permitted = false;
    expect(await card._setGroupVolumeFor("child", .42)).toBe(false);
    expect(await card._toggleGroupMuteFor("child")).toBe(false);
    expect(card._homeiiEnginePlayerCommand).not.toHaveBeenCalled();
  });

  it("drops pending drag values when switching to a different family account", async () => {
    const card = playbackCard();
    const pending = card._setGroupVolumeFor("child", .33);
    card._setGroupVolumeFor("child", .4);
    card._state.engineFamilyScope = "other";
    await vi.advanceTimersByTimeAsync(250);
    expect(await pending).toBe(false);
    expect(card._homeiiEnginePlayerCommand).toHaveBeenCalledOnce();
  });

  it("never retries uncertain group writes on individual speakers", async () => {
    const card = playbackCard();
    card._homeiiEnginePlayerCommand.mockRejectedValueOnce(new Error("Timeout"));
    expect(await card._setGroupVolumeFor("child", .4)).toBe(false);
    expect(card._homeiiEnginePlayerCommand).toHaveBeenCalledOnce();
    expect(card._toastError).toHaveBeenCalledOnce();
  });

  it("sends Play All as one selection with the remaining URIs in order", async () => {
    const card = playbackCard();
    expect(await card._playAll([{uri:"one"}, {uri:"two"}, {uri:"three"}], true)).toBe(true);
    expect(card._homeiiEnginePlayMedia).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      player: "child", media_id: "one", append_uris: ["two", "three"], enqueue: "shuffle",
    }));
  });

  it("does not append to a newly selected room while an old Engine confirms playback", async () => {
    const card = playbackCard();
    card._state.engineCapabilities = {};
    card._homeiiEnginePlayMedia.mockImplementationOnce(async () => {
      card._state.selectedPlayer = "leader";
      return { ok: true };
    });
    expect(await card._playAll([{uri:"one"}, {uri:"two"}])).toBe(false);
    expect(card._homeiiEnginePlayMedia).toHaveBeenCalledOnce();
  });

  it("leaves play state to the Engine when transferring", async () => {
    const card = playbackCard();
    card._homeiiEngineTransferQueue = vi.fn(async () => ({ ok: true }));
    await card._callMusicAssistantTransferQueue("a", "b");
    expect(card._homeiiEngineTransferQueue).toHaveBeenCalledExactlyOnceWith({source_player: "a", target_player: "b"});
  });
});
