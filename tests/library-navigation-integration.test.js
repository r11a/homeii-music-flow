// @vitest-environment jsdom
import { afterAll, afterEach, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";
vi.hoisted(() => { vi.useFakeTimers(); });
afterEach(() => { vi.clearAllTimers(); globalThis.history.replaceState(null, "", "/"); });
afterAll(() => vi.useRealTimers());

function card() {
  const c = globalThis.document.createElement("homeii-music-flow");
  c.shadowRoot.innerHTML = '<div id="mobileMenu"><span id="mobileMenuTitle"></span><button id="mobileMenuBackBtn"></button><button id="mobileMenuAuxBtn"></button><button id="mobileMenuCloseBtn"></button><div id="mobileMenuBody"></div></div>';
  c._state.menuOpen = true;
  c._state.menuPage = "library_playlists";
  c._state.libraryProviderInstance = "spotify--two";
  c._state.engineCapabilities = { library_pagination: true };
  c._state.maCapabilities = {
    commands: Object.fromEntries(["playlists", "radios"].map(root => [`music/${root}/library_items`, { available: true, parameters: ["provider", "order_by", "limit", "offset"] }])),
    providers: [{ instance_id: "spotify--two", domain: "spotify", type: "music", available: true, name: "Spotify 2" }],
  };
  c._callEngineMaCommand = vi.fn(async () => [{ uri: "library://playlist/1", name: "Chosen library item", provider: "library", media_type: "playlist" }]);
  c._getLibrary = vi.fn(async () => [{ uri: "library://playlist/merged", name: "Merged library item", provider: "library", media_type: "playlist" }]);
  c._applyMenuLibraryThemeFromItems = vi.fn();
  c._hydrateImages = vi.fn();
  return c;
}

it("keeps the source and artist filter together after search", async () => {
  const c = card();
  c._state.menuPage = "library_artists";
  c._state.maCapabilities.commands["music/artists/library_items"] = { available:true, parameters:["provider"] };
  await c._renderMobileMenu();
  const body = c.$("mobileMenuBody");
  const filters = body.querySelector(".library-toolbar-minimal + .library-refine");
  expect(filters?.querySelector("[data-album-artists-only]")).toBeTruthy();
  expect(filters.querySelector("select").value).toBe("spotify--two");
  expect(body.querySelectorAll("#libraryProviderSelect")).toHaveLength(1);
});

it("does not raise a missing Engine alert while its first player snapshot is pending", async () => {
  const c = card();
  c._homeiiEngineRequired = () => true;
  c._state.engineAvailable = true;
  let finish;
  c._homeiiEngineGetPlayers = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  c._notifyCardIssue = vi.fn();
  c._syncActivePlayerHelper = vi.fn();
  const pending = c._refreshEnginePlayers();
  c._loadPlayers();
  c._loadPlayers();
  expect(c._homeiiEngineGetPlayers).toHaveBeenCalledOnce();
  expect(c._notifyCardIssue).not.toHaveBeenCalled();
  finish({ music_assistant_players: [] });
  await pending;
  c._loadPlayers();
  expect(c._notifyCardIssue).toHaveBeenCalledWith("music-assistant-not-ready", expect.any(String), "error", expect.any(Number));
});

it("renders the selected library, then restores merged results through the source control", async () => {
  const c = card(); await c._renderMobileMenu();
  expect(c.$("mobileMenuBody").textContent).toContain("Chosen library item");
  expect(c._getLibrary).not.toHaveBeenCalled();
  const select = c.$("libraryProviderSelect"); expect(select.value).toBe("spotify--two");
  select.value = ""; await c._handleMobileMenuChange({ target: select, type: "change" });
  expect(c.$("mobileMenuBody").textContent).toContain("Merged library item");
  expect(c._getLibrary).toHaveBeenCalledOnce();
});

it("keeps selected-source tab search local to that library", async () => {
  const c = card(); c._state.libraryTabSearchQueries = { library_playlists: "Chosen" };
  c._searchLibraryTabProviderItems = vi.fn(async () => []);
  await c._renderMobileMenu();
  expect(c.$("mobileMenuBody").textContent).toContain("Chosen library item");
  expect(c._callEngineMaCommand).toHaveBeenCalledWith("music/playlists/library_items", expect.objectContaining({ provider: "spotify--two", search: "Chosen" }));
  expect(c._searchLibraryTabProviderItems).not.toHaveBeenCalled();
});

it("never mixes Radio Browser fallback into a selected provider library", async () => {
  const c = card(); c._state.menuPage = "library_radio"; c._callEngineMaCommand.mockResolvedValue([]);
  c._fetchRadioBrowserCountries = vi.fn(async () => []); c._fetchRadioBrowserStations = vi.fn(async () => []);
  await c._renderMobileMenu();
  expect(c.$("libraryProviderSelect").value).toBe("spotify--two");
  expect(c._fetchRadioBrowserCountries).not.toHaveBeenCalled(); expect(c._fetchRadioBrowserStations).not.toHaveBeenCalled();
});

it("does not paint an old provider response after switching back to merged library", async () => {
  const c = card(); let finish;
  c._callEngineMaCommand.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  const old = c._renderMobileMenu();
  const select = c.$("libraryProviderSelect"); select.value = "";
  await c._handleMobileMenuChange({ target: select, type: "change" });
  finish([{ uri: "library://playlist/old", name: "Old provider item" }]); await old;
  expect(c.$("mobileMenuBody").textContent).toContain("Merged library item");
  expect(c.$("mobileMenuBody").textContent).not.toContain("Old provider item");
});

it("does not show cached merged album artists while the selected source loads", async () => {
  const c = card(); let finish;
  c._state.menuPage = "library_artists"; c._state.albumArtistsOnly = true;
  c._mobileLibraryOrderBy = () => "sort_name";
  c._state.maCapabilities.commands["music/artists/library_items"] = { available: true, parameters: ["provider", "album_artists_only"] };
  c._cache.library.set("album-artists:sort_name:60:false:", { ts: Date.now(), items: [{ name: "Merged stale result" }] });
  c.$("mobileMenuBody").textContent = "Merged stale result";
  c._callEngineMaCommand.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  const pending = c._renderMobileMenu();
  expect(c.$("mobileMenuBody").textContent).not.toContain("Merged stale result");
  finish([]); await pending;
});

it("applies the hash URL library hint after the real initial player selection", async () => {
  globalThis.history.replaceState(null, "", "/#/music?player=kitchen&view=library");
  const c = card(); c._state.menuOpen = false; c._state.menuPage = "main";
  c._state.enginePlayers = [{ entity_id: "media_player.kitchen", state: "idle", attributes: { friendly_name: "Kitchen", app_id: "music_assistant" } }];
  for (const method of ["_ensureHomeiiEngineHandshake", "_refreshEnginePlayers", "_ensureQueueSnapshot"]) c[method] = vi.fn(async () => true);
  for (const method of ["_connectMA", "_refreshGroupingState", "_renderCurrentView", "_startLoops", "_restoreScreensaverIfOpen", "_restoreMobileMenuAfterBuild", "_syncActivePlayerHelper", "_openMobileMenu"]) c[method] = vi.fn();
  await c._init();
  expect(c._state.selectedPlayer).toBe("media_player.kitchen");
  expect(c._openMobileMenu).toHaveBeenCalledExactlyOnceWith("library_playlists");
  c._loadPlayers(); await c._init();
  expect(c._openMobileMenu).toHaveBeenCalledTimes(1);
});
