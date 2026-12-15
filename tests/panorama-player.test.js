// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";
import { validateMobileCardEditorConfig } from "../src/config/validators.js";
import { normalizeVisualMobileState } from "../src/core/state/mobile-settings.js";
import { syncPanorama } from "../src/core/media/panorama-player.js";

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
