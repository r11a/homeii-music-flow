// URL views are a one-shot startup hint, never an ongoing router.
export function captureStartupLibraryView(card) {
  if (card._startupLibraryView) return;
  const params = card._urlPlayerOverrideParams();
  const id = String(card._config?.card_id || "").trim();
  const keys = id ? [`homeii_view_${id}`, `view_${id}`, "homeii_view", "view"] : ["homeii_view", "view"];
  const value = keys.map(key => params.get(key)).find(value => value !== null);
  const request = card._startupLibraryView = { pending: value === "library", url: globalThis.location?.href };
  if (!request.pending) return;
  request.cancel = () => cancelStartupLibraryView(card);
  card.addEventListener?.("pointerdown", request.cancel, true);
  card.addEventListener?.("keydown", request.cancel, true);
}

export function cancelStartupLibraryView(card) {
  const request = card._startupLibraryView;
  if (!request) return;
  request.pending = false;
  card.removeEventListener?.("pointerdown", request.cancel, true);
  card.removeEventListener?.("keydown", request.cancel, true);
}

export function applyStartupLibraryView(card) {
  if (!card._startupLibraryView?.pending) return;
  if (card._state.menuOpen || card._startupLibraryView.url !== globalThis.location?.href) return cancelStartupLibraryView(card);
  const player = card._getSelectedPlayer();
  if (!player || ["unknown", "unavailable"].includes(player.state)) return;
  cancelStartupLibraryView(card);
  if (!["idle", "paused", "off", "standby"].includes(player.state)) return;
  const tabs = card._mobileLibraryTabs();
  const page = tabs.includes("library_playlists") ? "library_playlists" : tabs[0];
  if (page) card._openMobileMenu(page);
}
