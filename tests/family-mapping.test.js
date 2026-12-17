// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({matches:false}));
});
afterEach(() => {
  globalThis.localStorage.clear();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup(config = {}) {
  const card = globalThis.document.createElement("homeii-music-flow");
  card.setConfig({type:"custom:homeii-music-flow",card_id:"dashboard", ...config});
  card._hass = {user:{id:"child"},connection:{}};
  card._hydrateSystemMobileState = vi.fn(async () => false);
  card._homeiiEngineCommand = vi.fn(async () => ({
    version:"1.4.0",instance_id:"child",profile_id:"room",
    family:{scope:"one",preferred_player:"media_player.b"},
  }));
  return card;
}

it("starts without an identity hint and isolates history, device IDs, likes and preferences", async () => {
  const card = setup();
  const unscoped = card._lsKey("history");
  globalThis.localStorage.setItem("homeii_music_flow_likes", JSON.stringify(["adult"]));
  card._state.mobileRecentHistory = [{name:"adult"}];
  card._state.engineInstanceId = "old";
  card._state.engineProfileId = "old";
  expect(card._homeiiEngineMessage("bootstrap/get")).toEqual({type:"homeii_flow/bootstrap/get",card_id:"dashboard"});
  await card._refreshHomeiiEngineContext({force:true});
  expect(card._homeiiEngineMessage("players/get")).toMatchObject({instance_id:"child",profile_id:"room"});
  expect(card._state.mobileRecentHistory).toEqual([]);
  expect(card._loadLikedUris().has("adult")).toBe(false);
  expect(card._lsKey("history")).not.toBe(unscoped);
  const keys = () => [card._lsKey("history"), card._systemMobileStateKey(), card._thisDeviceStorageKey(),card._localSendspinIdStorageKey()];
  const first = keys();
  card._cache.library.set("tracks", {private:true});
  card._state.queueItems = [{private:true}];
  card._hass.user.id = "second";
  await card._refreshHomeiiEngineContext();
  keys().forEach((key,index) => expect(key).not.toBe(first[index]));
  expect(card._cache.library.size).toBe(0);
  expect(card._state.queueItems).toEqual([]);
});

it("uses a visible preferred room and keeps explicit dashboard player and instance choices", async () => {
  for (const entity of ["", "media_player.a"]) {
    const card = setup({entity,homeii_engine_instance_id:"child"});
    expect(card._homeiiEngineMessage("bootstrap/get").instance_id).toBe("child");
    await card._refreshHomeiiEngineContext({force:true});
    card._enginePlayerEntities = () => ["a","b"].map(id => ({entity_id:"media_player."+id, state:"idle", attributes:{friendly_name:id}}));
    card._syncActivePlayerHelper = vi.fn();
    card._loadPlayers();
    expect(card._state.selectedPlayer).toBe(entity || "media_player.b");
    card._state.enginePreferredPlayer = "media_player.hidden";
    card._state.selectedPlayer = null;
    card._loadPlayers();
    expect(card._state.selectedPlayer).toBe("media_player.a");
  }
});

it("drops stale reads and never retries a permission denial over HTTP", async () => {
  const card = setup();
  const command = Object.getPrototypeOf(card)._homeiiEngineCommand.bind(card);
  let release;
  card._callHomeAssistantWs = vi.fn(() => new Promise(resolve => {release = resolve;}));
  const stale = command("library/get");
  card._resetEngineSession();
  release({items:["private"]});
  await expect(stale).resolves.toBeNull();
  card._homeiiEngineHttpCommand = vi.fn();
  card._callHomeAssistantWs.mockRejectedValue({code:"ma_permission_denied"});
  await expect(command("library/get")).rejects.toMatchObject({code:"ma_permission_denied"});
  expect(card._homeiiEngineHttpCommand).not.toHaveBeenCalled();
});
