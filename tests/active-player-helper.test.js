// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";

const helper = "input_text.target";
const a = "media_player.active", b = "media_player.office", c = "media_player.hidden";
const player = (entity_id, state = "idle") => ({ entity_id, state, attributes: { friendly_name: entity_id } });

function setup(follow = true) {
  vi.useFakeTimers();
  const card = new (globalThis.customElements.get("homeii-music-flow"))();
  card._config = { active_player_helper_entity: helper, active_player_helper_follow: follow };
  card._hass = { states: { [helper]: {state: a} }, callService: vi.fn(async () => {}) };
  card._state.enginePlayers = [player(a,"playing"), player(b), player(c), player("media_player.down","unavailable")];
  card._state.selectedPlayer = a;
  card._excludedPlayerPreferences = () => [c];
  card._callEngineMaCommand = vi.fn();
  card._isLocalSendspinPlayer = () => false;
  card._isExternalBrowserPlayer = () => false;
  card._syncNowPlayingUI = card._renderPlayerSummary = card._syncBrandPlayingState = vi.fn();
  card._renderNowPlayingPage = vi.fn();
  card.$ = () => null;
  const update = value => {
    card._hass.states[helper] = {state:value};
    card._loadPlayers();
  };
  update(a);
  card._hass.callService.mockClear();
  return { card, update };
}

afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

describe("external active player helper", () => {
  it("follows visible changes like manual picks, without playback or echoing", () => {
    const {card, update} = setup();
    update(b);
    update(b);
    expect(card._state.selectedPlayer).toBe(b);
    expect(card._state.manualFrontPlayerEntity).toBe(b);
    expect(card._hass.callService).not.toHaveBeenCalled();
    expect(card._callEngineMaCommand).not.toHaveBeenCalled();
    card._selectPlayer(a, true);
    expect(card._hass.callService).toHaveBeenCalledWith("input_text", "set_value", {entity_id:helper,value:a});
    update(a);
    update(b);
    expect(card._state.selectedPlayer).toBe(b);
    expect(card._hass.callService).toHaveBeenCalledTimes(1);
  });
  it("remains write-only by default", () => {
    const {card,update} = setup(false);
    update(b);
    expect(card._state.selectedPlayer).toBe(a);
  });
  it("rejects empty, missing, unavailable and excluded targets", () => {
    const {card,update} = setup();
    for (const target of ["","unknown","unavailable",c,"media_player.missing","media_player.down"]) {
      update(target);
      expect(card._state.selectedPlayer).toBe(a);
    }
    expect(card._hass.callService).not.toHaveBeenCalled();
  });
  it("does not apply late echoes after two quick manual choices", () => {
    const {card,update} = setup();
    card._selectPlayer(b,true);
    card._selectPlayer(a,true);
    update(b);
    expect(card._state.selectedPlayer).toBe(a);
    update(a);
    update(b);
    expect(card._state.selectedPlayer).toBe(b);
  });
});
