// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";
import { validateMobileCardEditorConfig } from "../src/config/validators.js";
import { normalizeVisualMobileState } from "../src/core/state/mobile-settings.js";
import { syncScreenDock } from "../src/core/media/screen-dock.js";
import { openPanoramaLibrary, syncPanorama } from "../src/core/media/panorama-player.js";
import { openFanCatalogue } from "../src/core/media/fan-preferences.js";

function createCard(config = {}) {
  const Card = globalThis.customElements.get("homeii-music-flow");
  const card = new Card();
  card._init = vi.fn();
  card._renderMobileMenu = vi.fn();
  card.setConfig({
    type: "custom:homeii-music-flow", settings_source: "visual",
    mobile_layout_mode: "full", player_design: "panorama", ...config,
  });
  card._build();
  return card;
}

describe("Panorama", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({matches:true}));
  });
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    globalThis.localStorage.clear();
  });

  function catalogue(card, actions, send) {
    const host = card.shadowRoot.querySelector(".card");
    const button = host.querySelector("[data-panorama-tools]");
    return openFanCatalogue(card,host,"main",() => actions,send,undefined,{button,wheel:card.$("immersiveActionsToggle")});
  }

  it("respects context and searches synonyms in multiple languages without exposing unavailable actions", () => {
    const card = createCard();
    Object.assign(card._state,{menuOpen:true,menuPage:"group"});
    const actions = ["queue","group","transfer","shuffle","lyrics","group_volume"].map(id => ({id,label:id}));
    const panel = catalogue(card,actions,vi.fn());
    const visible = () => [...panel.querySelectorAll("article:not([hidden])")].map(row => row.dataset.catalogueId);
    expect(visible()).toEqual(["group_volume","group","transfer"]);
    panel.querySelector("[data-toggle-find]").click();
    const input = panel.querySelector("input");
    for (const term of ["רמקולים סנכרון","HOPARLÖR EŞİTLE","sync speakers"]) {
      input.value = term;
      input.dispatchEvent(new globalThis.Event("input"));
      expect(visible()).toEqual(["group"]);
    }
    actions.splice(1,1);
    panel._refreshAvailableActions();
    expect(visible()).toEqual([]);
    panel._closeCatalogue();
    card._state.menuOpen = false;
    expect(catalogue(card,actions,vi.fn()).querySelector("article").dataset.catalogueId).toBe("lyrics");
  });

  it("pins at most four available actions per user and rechecks shortcuts before dispatch", () => {
    const card = createCard();
    card._hass = {user:{id:"one"}};
    const actions = ["queue","lyrics","track_radio","like","shuffle"].map(id => ({id,label:id}));
    const send = vi.fn();
    const panel = catalogue(card,actions,send);
    panel.querySelector("[data-edit-pins]").click();
    panel.querySelectorAll("[data-catalogue-action]").forEach(button => button.click());
    expect(send).not.toHaveBeenCalled();
    expect(panel.querySelectorAll("[data-catalogue-action]:disabled")).toHaveLength(1);
    panel.querySelector("[data-edit-pins]").click();
    expect(panel.querySelectorAll("[data-shortcut]")).toHaveLength(4);
    expect(panel.querySelectorAll("article:not([hidden])")).toHaveLength(1);
    panel.querySelector("[data-toggle-find]").click();
    expect(panel.querySelectorAll("article:not([hidden])")).toHaveLength(5);
    panel.querySelector("[data-toggle-find]").click();
    panel._closeCatalogue();
    card._hass.user.id = "two";
    expect(catalogue(card,actions,send).querySelector("[data-shortcut]")).toBeNull();
    card._hass.user.id = "one";
    const reopened = catalogue(card,actions,send);
    actions.splice(1,1);
    reopened.querySelector('[data-shortcut="lyrics"]').click();
    expect(send).not.toHaveBeenCalled();
    expect(reopened.querySelectorAll("[data-shortcut]")).toHaveLength(3);
    reopened.querySelector('[data-shortcut="queue"]').click();
    expect(send).toHaveBeenCalledWith("queue");
  });

  it("keeps the catalogue open, prevents repeated commands and only confirms successful toggles", async () => {
    const card = createCard();
    let finish;
    const send = vi.fn(() => new Promise(resolve => { finish = resolve; }));
    const panel = catalogue(card,[{id:"shuffle",label:"Shuffle",selected:false}],send);
    const toggle = panel.querySelector("[data-catalogue-action]");
    for (const result of [false,true]) {
      send.mockClear();
      toggle.click();
      toggle.click();
      expect(send).toHaveBeenCalledTimes(1);
      expect(toggle.getAttribute("aria-busy")).toBe("true");
      finish(result);
      await Promise.resolve();
      expect(toggle.dataset.feedback).toBe(result ? "success" : "error");
      expect(toggle.hasAttribute("aria-busy")).toBe(false);
      vi.advanceTimersByTime(1300);
      expect(toggle.dataset.feedback).toBeUndefined();
      expect(panel.parentNode).toBeTruthy();
    }
  });

  it("restores the album, layout, filter, scroll and back target on the same player only", async () => {
    const card = createCard({mobile_library_tabs:["library_albums","library_playlists"]});
    const s = card._state;
    s.libraryTabSearchQueries = {library_albums:"blue"};
    card._openMobileMenu("library_albums");
    s.mobileMediaLayoutManual = true;
    s.mobileMediaLayout = "list";
    s.mobileLibraryDetail = {media_type:"album",uri:"library://album/1",name:"Blue"};
    card._pushMobileMenu("media_detail");
    card.$("mobileMenuBody").scrollTop = 337;
    card._closeMobileMenu();
    card._restoreMobileMenuScrollSnapshot = vi.fn();
    s.mobileLibraryDetail = null;
    openPanoramaLibrary(card);
    await vi.advanceTimersByTimeAsync(1);
    expect(s.menuPage).toBe("media_detail");
    expect(s.mobileLibraryDetail.name).toBe("Blue");
    expect(s.mobileMediaLayoutManual).toBe(true);
    expect(s.mobileMediaLayout).toBe("list");
    expect(card._restoreMobileMenuScrollSnapshot).toHaveBeenCalledWith(expect.objectContaining({
      positions:expect.objectContaining({body:{top:337,left:0}})
    }),"media_detail");
    card._backMobileMenu();
    expect(s.menuPage).toBe("library_albums");
    expect(card._libraryTabSearchQuery()).toBe("blue");
    card._openMobileMenu("library_playlists");
    card._closeMobileMenu();
    openPanoramaLibrary(card);
    expect(s.menuPage).toBe("library_playlists");
    card._closeMobileMenu();
    s.selectedPlayer = "other";
    openPanoramaLibrary(card);
    expect(s.menuPage).toBe("library_albums");
  });

  it("limits speculative artwork in lighter profiles and keeps common settings outside advanced groups", () => {
    const card = createCard();
    card._scheduleArtworkPrefetchDrain = vi.fn();
    card._state.performanceProfile = "ultra_lite";
    card._enqueueArtworkPrefetch(Array.from({length:100},(_,i) => "cover"+i));
    expect(card._artworkPrefetchLimit()).toBe(1);
    expect(card._artworkPrefetchQueue.length).toBe(8);
    expect(card._artworkPrefetchQueuedUrls.size).toBe(8);
    card._loadPlayers = vi.fn();
    const root = globalThis.document.createElement("div");
    root.innerHTML = card._settingsMenuHtml();
    expect(root.querySelectorAll(".panorama-common [data-setting-theme]")).toHaveLength(3);
    expect(root.querySelectorAll("[data-setting-theme]")).toHaveLength(3);
    expect(root.querySelector(".panorama-common [data-setting-performance-profile]")).toBeNull();
  });

  it("reuses geometry and icon nodes for one update and releases the snapshot even after errors", () => {
    const card = createCard();
    card._uiWorkVisible = () => true;
    const button = card.$("btnPlay");
    card._setButtonIcon(button,"play");
    const node = button.firstElementChild;
    card._setButtonIcon(button,"play");
    expect(button.firstElementChild).toBe(node);
    card._setButtonIcon(button,"pause");
    expect(button.firstElementChild).not.toBe(node);
    card._renderNowPlayingTick = () => {
      expect(card._layoutModeConfig()).toBe(card._nowPlayingLayout.mode);
      throw new Error("fixture");
    };
    expect(() => card._syncNowPlayingUI()).toThrow("fixture");
    expect(card._nowPlayingLayout).toBeUndefined();
  });

  it("accepts the new design without changing default and legacy selections", () => {
    expect(() => validateMobileCardEditorConfig({player_design:"panorama"})).not.toThrow();
    expect(normalizeVisualMobileState().mobilePlayerDesign).toBe("immersive");
    for (const design of ["classic", "immersive", "panorama"]) {
      expect(normalizeVisualMobileState({player_design:design}).mobilePlayerDesign).toBe(design);
    }
  });

  it("uses the same background, playback buttons and fan, and switches back cleanly", () => {
    const card = createCard();
    expect(card.$("panoramaLayout")).toBeTruthy();
    for (const id of ["mobileBg","btnPlay","btnNext","btnPrev","mobileShuffleBtn","mobileRepeatBtn","mobileLikeBtn","volSlider","progressBar","activePlayerChip"]) {
      expect(card.shadowRoot.querySelectorAll(`#${id}`)).toHaveLength(1);
    }
    card.$("immersiveActionsToggle").click();
    expect(card.$("immersiveActionFan").hidden).toBe(false);
    expect(card.$("immersiveActionFan").querySelector("[data-immersive-action]")).toBeTruthy();
    for (const design of ["classic","immersive"]) {
      card._state.mobilePlayerDesign = design;
      card._build();
      expect(card.$("panoramaLayout")).toBeNull();
      expect(card.$("panoramaMini")).toBeNull();
      expect(!!card.$("immersiveActionsToggle")).toBe(design === "immersive");
    }
  });

  it("opens a local action directory and filters the same available commands", () => {
    const card = createCard();
    globalThis.document.body.append(card);
    const tools = card.shadowRoot.querySelector("[data-panorama-tools]");
    expect(card.shadowRoot.querySelectorAll(".panorama-head [data-panorama-full]")).toHaveLength(1);
    expect(card.$("mobileLikeBtn").closest(".panorama-track-name")?.contains(card.$("npTitle"))).toBe(true);
    tools.click();
    const panel = card.shadowRoot.querySelector(".panorama-actions");
    expect(panel).toBeTruthy();
    expect(card.$("immersiveActionFan").hidden).toBe(true);
    expect(tools.getAttribute("aria-expanded")).toBe("true");
    const nav = panel.querySelector(".panorama-sections");
    const players = nav.querySelector('[data-section="players"]');
    // The available sections depend on whether a player is connected.
    const before = players.previousElementSibling || nav.lastElementChild;
    before.click();
    expect(before.getAttribute("aria-pressed")).toBe("true");
    before.dispatchEvent(new globalThis.KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}));
    expect(players.getAttribute("aria-pressed")).toBe("true");
    expect(before.getAttribute("aria-pressed")).toBe("false");
    expect(panel.querySelector('[data-catalogue-id="players"]').hidden).toBe(false);
    panel.querySelector("[data-toggle-find]").click();
    const field = panel.querySelector("[data-find-action]");
    field.value = "settings";
    field.dispatchEvent(new globalThis.Event("input", {bubbles:true}));
    expect(panel.querySelector('[data-catalogue-id="settings"]').hidden).toBe(false);
    expect(panel.querySelector('[data-catalogue-id="players"]').hidden).toBe(true);
    field.dispatchEvent(new globalThis.KeyboardEvent("keydown",{key:"Escape",bubbles:true}));
    expect(field.parentElement.hidden).toBe(true);
    expect(players.getAttribute("aria-pressed")).toBe("true");
    expect(panel.querySelector('[data-catalogue-id="players"]').hidden).toBe(false);
    expect(panel.isConnected).toBe(true);
    panel.querySelector("[data-show-wheel]").click();
    expect(card.shadowRoot.querySelector(".panorama-actions")).toBeNull();
    expect(tools.getAttribute("aria-expanded")).toBe("false");
    expect(card.$("immersiveActionFan").hidden).toBe(false);
    card.remove();
  });

  it("searches the current screen's actions without changing the player or losing the filter on refresh", () => {
    const card = createCard();
    const sheet = card.$("mobileMenu").querySelector(".menu-sheet");
    const button = card.$("mobileMenuCloseBtn");
    const actions = [{id:"control:players:1",label:"Kitchen"},{id:"control:players:2",label:"Bedroom"}];
    const dispatch = vi.fn();
    openFanCatalogue(card,sheet,"player_picker",() => actions,dispatch,undefined,{button});
    const panel = sheet.querySelector(".panorama-actions");
    expect(panel.querySelector(".panorama-sections")).toBeNull();
    panel.querySelector("[data-toggle-find]").click();
    const field = panel.querySelector("[data-find-action]");
    field.value = "kit";
    field.dispatchEvent(new globalThis.Event("input",{bubbles:true}));
    actions.push({id:"control:players:3",label:"Office"});
    panel._refreshAvailableActions();
    expect(panel.querySelector("[data-find-action]").value).toBe("kit");
    expect(panel.querySelectorAll("article:not([hidden])")).toHaveLength(1);
    panel.querySelector("[data-catalogue-back]").click();
    expect(panel.querySelectorAll("article:not([hidden])")).toHaveLength(3);
    expect(dispatch).not.toHaveBeenCalled();
    panel.querySelector("[data-catalogue-back]").click();
    expect(sheet.querySelector(".panorama-actions")).toBeNull();
  });

  it("keeps Panorama queue commands separate from track search and rechecks results before playback", () => {
    const card = createCard();
    globalThis.document.body.append(card);
    const sheet = card.$("mobileMenu").querySelector(".menu-sheet");
    const body = card.$("mobileMenuBody");
    body.innerHTML = `<div class="queue-page-head-actions"><button data-menu-nav="transfer">Transfer</button></div>
      <div class="queue-playback-options"><button data-menu-action="toggle_crossfade" aria-pressed="true">Crossfade</button></div>`;
    const toggle = body.querySelector("[data-menu-action]");
    const toggleAction = vi.fn(event => event.stopPropagation());
    toggle.addEventListener("click", toggleAction);
    card._state.selectedPlayer = "bathroom";
    card._getNowPlayingQueueItems = vi.fn(() => [
      {queue_item_id:"a",media_item:{name:"Glimpse of Us",uri:"test:a"},sort_index:1},
      {queue_item_id:"b",media_item:{name:"זהב",uri:"test:b"},sort_index:2},
    ]);
    card._queueItemImageUrl = vi.fn(() => "");
    card._playQueueItem = vi.fn();
    syncScreenDock(card,sheet,"queue");
    const launcher = sheet.querySelector("[data-screen-wheel]");
    expect(launcher.getAttribute("aria-label")).toBe(card._i18n("ui.queue_actions"));
    expect(sheet.querySelector(".panorama-actions")).toBeNull();
    launcher.click();
    const panel = sheet.querySelector(".panorama-actions");
    const results = () => [...panel.querySelectorAll('article:not([hidden])')];
    expect(panel.querySelector("h2").textContent).toBe(card._i18n("ui.queue_actions"));
    expect(panel.querySelector('[data-catalogue-id^="queue:"]')).toBeNull();
    expect(panel.textContent).not.toContain("Glimpse");
    expect(card._queueItemImageUrl).not.toHaveBeenCalled();
    expect(panel.querySelector("h3")).toBeNull();
    expect(panel.querySelector('[aria-pressed="true"]').textContent).toContain("Crossfade");
    panel.querySelector("[data-toggle-find]").click();
    const field = panel.querySelector("[data-find-action]");
    const type = q => {
      field.value = q;
      field.dispatchEvent(new globalThis.Event("input",{bubbles:true}));
    };
    type("glim");
    expect(results()).toHaveLength(1);
    expect(results()[0].textContent).toContain("Glimpse of Us");
    expect(panel.querySelector("[data-find-action]")).toBe(field);
    type("זהב");
    expect(results()).toHaveLength(1);
    expect(results()[0].textContent).toContain("זהב");
    card._state.selectedPlayer = "kitchen";
    results()[0].querySelector("button").click();
    expect(card._playQueueItem).not.toHaveBeenCalled();
    expect(panel.isConnected).toBe(true);
    panel.querySelector("[data-catalogue-back]").click();
    expect(panel.querySelector('[data-catalogue-id^="queue:"]')).toBeNull();
    panel.querySelector('[aria-pressed="true"]').click();
    expect(toggleAction).toHaveBeenCalledOnce();
    expect(card._playQueueItem).not.toHaveBeenCalled();
    expect(panel.isConnected).toBe(false);
    expect(launcher.getAttribute("aria-expanded")).toBe("false");
    launcher.click();
    sheet.querySelector(".panorama-actions-shade").click();
    expect(sheet.querySelector(".panorama-actions")).toBeNull();
    expect(body.inert).toBeFalsy();
    launcher.click();
    syncScreenDock(card,sheet,"players");
    syncScreenDock(card,sheet,"queue");
    expect(sheet.querySelector(".panorama-actions")).toBeNull();
    expect(card._playQueueItem).not.toHaveBeenCalled();
    card.remove();
  });

  it("plays the chosen search result by queue item ID, not by its filtered row number", () => {
    const card = createCard();
    const sheet = card.$("mobileMenu").querySelector(".menu-sheet");
    card._state.selectedPlayer = "bathroom";
    card._getNowPlayingQueueItems = () => [
      {queue_item_id:"a",media_item:{name:"Other"},sort_index:0},
      {queue_item_id:"b",media_item:{name:"Title",uri:"test:b",media_type:"track"},sort_index:19},
    ];
    card._queueItemPrimaryArtist = item => item.queue_item_id === "b" ? "Test Artist" : "";
    card._queueItemImageUrl = () => "";
    card._playQueueItem = vi.fn();
    syncScreenDock(card,sheet,"queue");
    sheet.querySelector("[data-screen-wheel]").click();
    sheet.querySelector("[data-toggle-find]").click();
    const field = sheet.querySelector("[data-find-action]");
    field.value = "ARTIST";
    field.dispatchEvent(new globalThis.Event("input",{bubbles:true}));
    syncScreenDock(card,sheet,"queue");
    expect(sheet.querySelector("[data-find-action]").value).toBe("ARTIST");
    expect(sheet.querySelectorAll("[data-catalogue-action]")).toHaveLength(1);
    sheet.querySelector("[data-catalogue-action]").click();
    expect(card._playQueueItem).toHaveBeenCalledExactlyOnceWith("b","test:b","track",19);
    expect(sheet.querySelector(".panorama-actions")).toBeNull();
  });

  it("discards the queue popup when returning to Now playing and reopening the same queue", () => {
    const card = createCard();
    const sheet = card.$("mobileMenu").querySelector(".menu-sheet");
    card._openMobileMenu("queue");
    syncScreenDock(card,sheet,"queue");
    sheet.querySelector("[data-screen-wheel]").click();
    expect(sheet.querySelector(".panorama-actions")).toBeTruthy();
    sheet.querySelector("[data-screen-home]").click();
    expect(card._state.menuOpen).toBe(false);
    card._openMobileMenu("queue");
    syncScreenDock(card,sheet,"queue");
    expect(sheet.querySelector(".panorama-actions")).toBeNull();
    expect(sheet.querySelector(".panorama-actions-shade")).toBeNull();
    expect(sheet.querySelector("[data-screen-wheel]").getAttribute("aria-expanded")).toBe("false");
    expect(card.$("mobileMenuBody").inert).toBeFalsy();
  });

  it("routes the room chip to the players pane without opening the remote wheel", () => {
    const card = createCard();
    const open = vi.spyOn(card,"_openMobileMenu");
    card._openPlayerFan = vi.fn();
    card.$("activePlayerChip").click();
    expect(open).toHaveBeenCalledWith("players");
    expect(card._openPlayerFan).not.toHaveBeenCalled();
  });

  it("does not expose restricted commands in the Panorama catalogue", () => {
    const card = createCard({hotel_mode:true});
    card._isHotelMode = () => true;
    card.shadowRoot.querySelector("[data-panorama-tools]").click();
    const panel = card.shadowRoot.querySelector(".panorama-actions");
    expect(panel.querySelector('[data-catalogue-id="settings"],[data-catalogue-id="phone_handoff"],[data-catalogue-id="group"]')).toBeNull();
    panel.querySelector("[data-catalogue-back]").click();
    expect(card.shadowRoot.querySelector(".panorama-actions")).toBeNull();
  });

  it.each(["group","transfer","phone_handoff","queue_settings"])("keeps %s beside the transport", page => {
    const card = createCard();
    card._openMobileMenu(page);
    expect(card.$("mobileMenu").classList.contains("panorama-panel")).toBe(true);
    expect(card.$("panoramaLayout").querySelector(".panorama-dock [aria-current]")?.dataset.panoramaPage)
      .toBe(page === "queue_settings" ? "queue" : "players");
    card._closeMobileMenu();
    expect(card.$("mobileMenu").classList.contains("panorama-panel")).toBe(false);
  });

  it.each(["smart","listening_scenes","night_preferences","settings","diagnostics","announcements","volume_rules","sleep_timer"])("keeps %s in the same pane and marks Actions", page => {
    const card = createCard({settings_source:"device"});
    card._openMobileMenu(page);
    expect(card.$("mobileMenu").classList.contains("panorama-panel")).toBe(true);
    const tools = card.shadowRoot.querySelector("[data-panorama-tools]");
    expect(tools.getAttribute("aria-current")).toBe("page");
    card._closeMobileMenu();
    expect(tools.hasAttribute("aria-current")).toBe(false);
  });

  it("keeps the open library and its scroll snapshot when a narrow Panorama view rebuilds", async () => {
    const card = createCard({mobile_library_tabs:["library_playlists"]});
    delete card._renderMobileMenu;
    card._getLibrary = vi.fn(async () => [{uri:"library://playlist/1",name:"Summer",media_type:"playlist",provider:"library"}]);
    card._hydrateImages = vi.fn();
    card._state.menuPage = "library_playlists";
    card._state.menuOpen = true;
    await card._renderMobileMenu();
    card.$("mobileMenuBody").querySelector(".library-body").scrollTop = 275;
    const restore = vi.spyOn(card, "_restoreMobileMenuScrollSnapshot");
    const render = vi.spyOn(card, "_renderMobileMenu");
    card._build();
    await render.mock.results[0].value;
    expect(card.$("mobileMenu").classList.contains("panorama-panel")).toBe(true);
    expect(card.$("mobileMenuBody").querySelector(".library-body")).toBeTruthy();
    expect(restore).toHaveBeenCalledWith(expect.objectContaining({
      positions:expect.objectContaining({libraryBody:{top:275,left:0}})
    }), "library_playlists");
  });

  it("restores the library and keeps the saved dashboard layout after full screen", () => {
    const card = createCard({mobile_library_tabs:["library_tracks","library_playlists"]});
    card.shadowRoot.querySelector('.panorama-dock [data-panorama-page="library"]').click();
    const page = card._state.menuPage;
    expect(page).toBe("library_tracks");
    expect(card.$("mobileMenu").classList.contains("panorama-panel")).toBe(true);
    const persist = vi.spyOn(card, "_persistMobileAppearance");
    card.$("panoramaMini").querySelector("[data-panorama-full]").click();
    expect(card.classList.contains("mobile-edge-to-edge-open")).toBe(true);
    expect(card._mobileEdgeToEdgeEnabled()).toBe(false);
    expect(card._state.menuOpen).toBe(false);
    card.shadowRoot.querySelector(".panorama-head [data-panorama-full]").click();
    expect(card.classList.contains("mobile-edge-to-edge-open")).toBe(false);
    expect(card._state.menuPage).toBe(page);
    expect(card._state.mobileLayoutMode).toBe("full");
    expect(persist).not.toHaveBeenCalled();
  });

  it("updates the side panel from the queue and avoids duplicate rendering on progress ticks", () => {
    const card = createCard();
    const preview = card.$("panoramaPreview");
    Object.defineProperty(preview, "offsetWidth", {value: 460});
    card._state.maQueueState = {current_index:1};
    card._state.queueItems = ["Past","Now","Next","After"].map((name,sort_index) => ({name, sort_index, media_item:{name}}));
    syncPanorama(card);
    expect(preview.textContent).toContain("Next");
    expect(preview.textContent).not.toContain("Past");
    expect(preview.textContent).not.toContain("Now");
    const first = preview.querySelector(".panorama-next button");
    syncPanorama(card);
    expect(preview.querySelector(".panorama-next button")).toBe(first);
    card._state.maQueueState.current_index = 2;
    syncPanorama(card);
    expect(preview.querySelector(".panorama-next").textContent.trim()).toBe("After");
    preview.querySelector(".panorama-next button").click();
    expect(card._state.menuPage).toBe("queue");
  });

  it("keeps the editor preview inline and respects the pinned player lock", () => {
    const card = createCard();
    card._isVisualEditorContext = () => true;
    card._build();
    expect(card.shadowRoot.querySelector("[data-panorama-full]")).toBeNull();
    card._pinnedPlayersExclusive = card._hasPinnedPlayer = () => true;
    card._pinnedPlayerCount = () => 1;
    card._toast = vi.fn();
    card.shadowRoot.querySelector('.panorama-dock [data-panorama-page="players"]').click();
    expect(card._toast).toHaveBeenCalledOnce();
    expect(card._state.menuOpen).toBeFalsy();
  });
});
