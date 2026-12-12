// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { captureStartupLibraryView, applyStartupLibraryView } from "../src/core/media/library-startup.js";

afterEach(() => globalThis.history.replaceState(null, "", "/"));
function card(query, { id = "", state = "idle", tabs = ["library_search", "library_playlists"] } = {}) {
  globalThis.history.replaceState(null, "", `/${query}`);
  const result = new globalThis.EventTarget();
  Object.assign(result, {
    _config: { card_id: id }, _state: { menuOpen: false },
    _urlPlayerOverrideParams: () => new URLSearchParams(globalThis.location.search),
    _getSelectedPlayer: () => state ? { entity_id: "media_player.kitchen", state } : null,
    _mobileLibraryTabs: () => tabs, _openMobileMenu: vi.fn(),
  });
  captureStartupLibraryView(result);
  return result;
}
describe("one-shot library URL startup", () => {
  it.each(["idle", "paused", "off"])("opens the enabled library for an initial %s player", state => {
    const c = card("?player=kitchen&view=library", { state });
    applyStartupLibraryView(c);
    expect(c._openMobileMenu).toHaveBeenCalledExactlyOnceWith("library_playlists");
  });
  it("uses the first enabled tab when playlists are hidden", () => {
    const c = card("?homeii_view=library", { tabs: ["library_search", "library_albums"] });
    applyStartupLibraryView(c);
    expect(c._openMobileMenu).toHaveBeenCalledWith("library_search");
  });
  it("never opens an unconfigured tab or arbitrary route", () => {
    for (const query of ["?view=settings", "?view=library_tracks", "?view=Library", ""]) {
      const c = card(query); applyStartupLibraryView(c); expect(c._openMobileMenu).not.toHaveBeenCalled();
    }
    const c = card("?view=library", { tabs: [] });
    applyStartupLibraryView(c); expect(c._openMobileMenu).not.toHaveBeenCalled();
  });
  it("does not open when initially playing, even if playback later stops", () => {
    const c = card("?view=library", { state: "playing" }); applyStartupLibraryView(c);
    c._getSelectedPlayer = () => ({ state: "idle" }); applyStartupLibraryView(c);
    expect(c._openMobileMenu).not.toHaveBeenCalled();
  });
  it("waits for the initial player snapshot then opens once across reconnects", () => {
    const c = card("?view=library", { state: null }); applyStartupLibraryView(c);
    expect(c._openMobileMenu).not.toHaveBeenCalled();
    c._getSelectedPlayer = () => ({ state: "idle" });
    applyStartupLibraryView(c); captureStartupLibraryView(c); applyStartupLibraryView(c);
    expect(c._openMobileMenu).toHaveBeenCalledTimes(1);
  });
  it.each(["pointerdown", "keydown"])("does not override prior %s user interaction", event => {
    const c = card("?view=library", { state: null });
    c.dispatchEvent(new globalThis.Event(event));
    c._getSelectedPlayer = () => ({ state: "idle" }); applyStartupLibraryView(c);
    expect(c._openMobileMenu).not.toHaveBeenCalled();
  });
  it("does not override an already open menu", () => {
    const c = card("?view=library"); c._state.menuOpen = true;
    applyStartupLibraryView(c); c._state.menuOpen = false; applyStartupLibraryView(c);
    expect(c._openMobileMenu).not.toHaveBeenCalled();
  });
  it("does not open after dashboard navigation while the initial snapshot was pending", () => {
    const c = card("?view=library", { state: null });
    globalThis.history.replaceState(null, "", "/other-dashboard");
    c._getSelectedPlayer = () => ({ state: "idle" }); applyStartupLibraryView(c);
    expect(c._openMobileMenu).not.toHaveBeenCalled();
  });
  it("targets only the card with the matching scoped view", () => {
    const query = "?homeii_player_kitchen=kitchen&homeii_view_kitchen=library";
    const kitchen = card(query, { id: "kitchen" }), bedroom = card(query, { id: "bedroom" }), legacy = card(query);
    [kitchen, bedroom, legacy].forEach(applyStartupLibraryView);
    expect(kitchen._openMobileMenu).toHaveBeenCalledTimes(1);
    expect(bedroom._openMobileMenu).not.toHaveBeenCalled(); expect(legacy._openMobileMenu).not.toHaveBeenCalled();
  });
  it("supports the short scoped alias and does not reinterpret later URL navigation", () => {
    const c = card("?view_kitchen=library", { id: "kitchen" }); applyStartupLibraryView(c);
    globalThis.history.replaceState(null, "", "/?view=library"); captureStartupLibraryView(c); applyStartupLibraryView(c);
    expect(c._openMobileMenu).toHaveBeenCalledTimes(1);
    const d = card(""); globalThis.history.replaceState(null, "", "/?view=library");
    captureStartupLibraryView(d); applyStartupLibraryView(d); expect(d._openMobileMenu).not.toHaveBeenCalled();
  });
});
