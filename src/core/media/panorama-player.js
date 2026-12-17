import { actionIconSvg } from "./action-menu.js";
import { radioShortcutsHtml } from "./radio-shortcuts.js";

export const panoramaEnabled = card =>
  (card._state?.mobilePlayerDesign ?? card._config?.player_design) === "panorama";

function focusButton(card) {
  if (card._isVisualEditorContext()) return "";
  const label = card._panoramaFocus ? card._m("Exit full screen", "יציאה ממסך מלא") : card._m("Full screen", "מסך מלא");
  return `<button type="button" data-panorama-full aria-label="${card._esc(label)}" title="${card._esc(label)}">${actionIconSvg(card, card._panoramaFocus ? "minimize" : "maximize")}</button>`;
}

export function panoramaStage(card, player, choice, edge, wheel, { homeButton, search }) {
  const icon = name => actionIconSvg(card, name);
  const tab = (id, symbol, title) => `<button type="button" data-panorama-page="${id}">${icon(symbol)}<span>${card._esc(title)}</span></button>`;
  const actions = card._esc(card._m("Actions", "פעולות"));
  const close = card._esc(card._m("Close", "סגירה"));
  return `<div class="immersive-layout" id="panoramaLayout">
    <header class="panorama-head">
      ${choice}${homeButton}${search}
      ${focusButton(card)}
    </header>
    ${player}
    ${!card._panoramaFocus && edge ? `<div hidden data-panorama-edge>${edge}</div>` : ""}
    ${radioShortcutsHtml(card)}
    <aside id="panoramaPreview">
      <button type="button" data-panorama-page="queue">${card._esc(card._i18n("ui.up_next_2"))}${icon("queue")}</button>
      <div class="panorama-next"></div>
      <button type="button" data-panorama-page="listening_scenes" hidden>${icon("music_note")}${card._esc(card._m("Listening scenes", "סצנות האזנה"))}</button>
    </aside>
    <nav class="immersive-dock panorama-dock" aria-label="${card._esc(card._m("Navigation", "ניווט"))}">
      ${wheel}
      ${tab("player", "music_note", card._m("Player", "נגן"))}
      ${tab("library", "library", card._i18n("ui.library"))}
      <button type="button" data-panorama-tools aria-haspopup="dialog" aria-expanded="false">${icon("grid")}<span>${actions}</span></button>
      <button type="button" id="immersiveActionsToggle" aria-expanded="false" aria-controls="immersiveActionFan">
        ${icon("fan")}<span>${card._esc(card._m("Action fan", "מניפה"))}</span>${icon("close")}<span>${close}</span>
      </button>
      ${tab("queue", "queue", card._m("Queue", "תור"))}
      ${tab("players", "speaker", card._i18n("ui.players"))}
    </nav>
  </div>`;
}

// Full screen is transient. Keep the user's dashboard layout and edge preference intact.
function toggleFocus(card) {
  if (card._isVisualEditorContext()) return;
  const entering = !card._panoramaFocus;
  if (entering) {
    card._panoramaReturnPage = card._state.menuOpen ? card._state.menuPage : "";
    if (card._state.menuOpen) card._closeMobileMenu();
  }
  card._panoramaFocus = entering;
  // The inline height calculation reads the host's actual dashboard offset.
  if (!entering && !card._mobileEdgeToEdgeEnabled()) card.classList.remove("mobile-edge-to-edge-open");
  card._rebuildMobileUi({ reopenPage: entering ? "" : card._panoramaReturnPage });
  card.shadowRoot.querySelector(".panorama-head [data-panorama-full]")?.focus({ preventScroll: true });
}

function libraryIdentity(card) {
  const s = card._state;
  return JSON.stringify([card._hass?.user?.id,s.engineInstanceId,s.engineProfileId,s.engineFamilyScope,s.selectedPlayer,s.libraryProviderInstance,s.mobileLibrarySort,card._isHotelMode()]);
}

// Only the Library shortcut resumes a visit. Explicit tab links still go to that tab.
export function rememberPanoramaLibrary(card) {
  const s = card._state;
  if (!panoramaEnabled(card) || !s.menuOpen) return;
  const page = s.menuPage;
  const detail = page === "media_detail" ? s.mobileLibraryDetail : null;
  const tab = detail ? [...(s.menuStack || [])].reverse().find(item => item.startsWith("library_")) : page;
  if (!tab?.startsWith("library_")) return;
  card._rememberMobileMenuScroll(page);
  const resumeDetail = detail && !detail.error;
  card._panoramaVisit = {
    identity:libraryIdentity(card), tab, query:card._libraryTabSearchQuery(tab),
    detail:resumeDetail ? detail : null, parent:s.mobileLibraryDetailParentPage,
    stack:resumeDetail ? [...(s.mobileLibraryDetailStack || [])] : [],
    layout:s.mobileMediaLayout, manual:s.mobileMediaLayoutManual, flow:s.mobileLibraryFlowPage,
    scroll:s.mobileMenuScrollPositions?.[resumeDetail ? page : tab],
  };
}

export function openPanoramaLibrary(card) {
  const tabs = card._mobileLibraryTabs();
  const visit = card._panoramaVisit;
  const s = card._state;
  if (s.menuOpen && s.menuPage?.startsWith("library_")) return;
  if (s.menuOpen && s.menuPage === "media_detail") return card._backMobileMenu();
  if (visit && tabs.includes(visit.tab) && visit.identity === libraryIdentity(card) && visit.query === card._libraryTabSearchQuery(visit.tab)) {
    s.mobileMediaLayout = visit.layout;
    s.mobileMediaLayoutManual = visit.manual;
    s.mobileLibraryFlowPage = visit.flow;
    if (visit.detail && !visit.detail.error) {
      s.mobileLibraryDetail = visit.detail;
      s.mobileLibraryDetailParentPage = visit.parent;
      s.mobileLibraryDetailStack = [...visit.stack];
      s.menuStack = [visit.tab];
      return card._openMobileMenu("media_detail",{panoramaVisit:visit});
    }
    return card._openMobileMenu(visit.tab,{panoramaVisit:visit.detail ? null : visit});
  }
  card._panoramaVisit = null;
  card._openMobileMenu(tabs.includes(card._lastPlaybackTab) ? card._lastPlaybackTab : tabs.includes("library_albums") ? "library_albums" : tabs[0] || "library_playlists");
}

function openPage(card, page) {
  if (page === "player") return card._closeMobileMenu();
  if (page === "players" && !card._isHotelMode() && card._pinnedPlayersExclusive() && card._hasPinnedPlayer() && card._pinnedPlayerCount() <= 1) {
    return card._toast(card._i18n("ui.player_is_pinned_from_settings"));
  }
  if (page === "library") return openPanoramaLibrary(card);
  if (page === "players" && card._state.menuOpen && !card._state.menuPage.startsWith("players")) {
    const picker = card.$("mobileMenu").querySelector("[data-screen-player]");
    if (picker) return picker.click();
  }
  card._openMobileMenu(page);
}

export function bindPanorama(card) {
  const layout = card.$("panoramaLayout");
  if (!layout) return;
  const shell = layout.closest(".card");
  shell.classList.add("player-design-panorama");
  shell.classList.toggle("panorama-focus", !!card._panoramaFocus);
  card.$("mobileShuffleBtn").setAttribute("aria-label", card._m("Shuffle", "ערבוב"));
  card.$("mobileRepeatBtn").setAttribute("aria-label", card._m("Repeat", "חזרה"));
  card.$("btnPlay").setAttribute("aria-label", card._i18n("ui.play_pause"));
  const sheet = card.$("mobileMenu").querySelector(".menu-sheet");
  sheet.insertAdjacentHTML("beforeend", `<div id="panoramaMini">
    <button type="button" data-panorama-page="player"><span class="panorama-thumb"></span><span class="panorama-copy"><strong dir="auto"></strong><small dir="auto"></small></span></button>
    <button type="button" data-panorama-play aria-label="${card._esc(card._i18n("ui.play_pause"))}"></button>${focusButton(card)}
  </div>`);
  card.$("immersiveActionsToggle").addEventListener("click", () => {
    if (card._state.menuOpen && !card.$("panoramaPreview").offsetWidth) card._closeMobileMenu();
  }, true);
  shell.addEventListener("click", event => {
    const track = event.target.closest("[data-panorama-track]");
    if (track) {
      event.stopPropagation();
      if (track.disabled) return;
      const item = card._getNowPlayingQueueItems().find(row => row.queue_item_id === track.dataset.panoramaTrack);
      if (!item || track.dataset.room !== card._state.selectedPlayer) return;
      track.disabled = true;
      track.setAttribute("aria-busy","true");
      Promise.resolve(card._playQueueItem(item.queue_item_id,item.media_item?.uri || item.uri || "",item.media_item?.media_type || "track",item.sort_index))
        .catch(error=>card._toastError(card._mediaControlFailureMessage(error)))
        .finally(()=>{track.disabled=false;track.removeAttribute("aria-busy");});
      return;
    }
    const button = event.target.closest("[data-panorama-page],[data-panorama-full],[data-panorama-play]");
    if (!button) return;
    event.stopPropagation();
    layout.querySelectorAll(".immersive-fan:not([hidden])").forEach(fan => fan._closeFan?.());
    if (button.hasAttribute("data-panorama-full")) return toggleFocus(card);
    if (button.hasAttribute("data-panorama-play")) return card.$("btnPlay").click();
    openPage(card, button.dataset.panoramaPage);
  });
  layout.addEventListener("keydown", event => {
    if (event.key === "Escape" && card._panoramaFocus && !card._state.menuOpen && !layout.querySelector(".immersive-fan:not([hidden])")) toggleFocus(card);
  });
  syncPanoramaPage(card);
}

export function syncPanoramaPage(card) {
  const layout = card.$("panoramaLayout");
  if (!layout) return;
  const page = card._state.menuOpen ? card._state.menuPage || "" : "";
  const current = page.startsWith("library_") || ["quick_search","media_detail","artist_album_flow","favorite_radios","discovery","recommendations","saved_playlists","listening_progress","live_sources"].includes(page) ? "library"
    : ["players_active","group","group_volume","transfer","phone_handoff"].includes(page) ? "players"
    : page === "queue_settings" ? "queue" : page;
  // Utility pages share the same space as browsing. Keep the stage for full-screen artwork.
  const panel = !card._panoramaFocus && !!page && !["media_detail","artist_album_flow"].includes(page);
  card.$("mobileMenu").classList.toggle("panorama-panel", panel);
  const tools = layout.querySelector("[data-panorama-tools]");
  if (page && !["library","queue","players"].includes(current)) tools.setAttribute("aria-current","page");
  else tools.removeAttribute("aria-current");
  layout.querySelectorAll(".panorama-dock > [data-panorama-page]").forEach(tab => {
    if (tab.dataset.panoramaPage === (current || "player")) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  syncPanorama(card);
}

function syncMini(card, mini) {
  const title = card.$("npTitle").textContent;
  const room = card.$("selectedPlayerTitle").textContent;
  const art = card.$("npArt");
  const src = (art.querySelector(".center img") || art.querySelector("img"))?.getAttribute("src") || "";
  const play = card.$("btnPlay").innerHTML;
  const key = JSON.stringify([title, room, src, play]);
  if (key === mini._signature) return;
  mini._signature = key;
  mini.querySelector("strong").textContent = title;
  mini.querySelector("small").textContent = room;
  mini.querySelector(".panorama-thumb").innerHTML = src ? card._imgHtml(src, "") : actionIconSvg(card, "music_note");
  mini.querySelector("[data-panorama-play]").innerHTML = play;
  card._hydrateImages(mini);
}

export function syncPanorama(card) {
  const preview = card.$("panoramaPreview");
  if (!preview || card._panoramaFocus) return;
  if (!preview.offsetWidth) {
    if (card._state.menuOpen) syncMini(card, card.$("panoramaMini"));
    return;
  }
  preview.querySelector('[data-panorama-page="listening_scenes"]').hidden = !card._state.engineCapabilities?.listening_scenes || card._isHotelMode();
  const current = card._state.maQueueState?.current_index ?? -1;
  const upcoming = card._getNowPlayingQueueItems().slice(0, 6).filter(item => item.sort_index !== current).slice(0, 5);
  const list = preview.querySelector(".panorama-next");
  const entries = upcoming.map(item => ({
    id:item.queue_item_id, art:card._queueItemImageUrl(item,160),
    title:card._queueItemPrimaryTitle(item), artist:card._queueItemPrimaryArtist(item),
  }));
  const signature = JSON.stringify([entries,card._state.selectedPlayer,card._i18n("ui.play"),card._m("No upcoming tracks", "אין שירים נוספים בתור")]);
  if (signature === list._signature) return;
  const html = entries.map(({id,art,title,artist}) => {
    const action = id ? `data-panorama-track="${card._esc(id)}" data-room="${card._esc(card._state.selectedPlayer || "")}" title="${card._esc(card._i18n("ui.play"))}"` : 'data-panorama-page="queue"';
    return `<button type="button" ${action}>
      <span class="panorama-thumb">${art ? card._imgHtml(art, "", { loading:"lazy" }) : actionIconSvg(card, "music_note")}</span>
      <span class="panorama-copy"><strong dir="auto">${card._esc(title)}</strong>
      <small dir="auto">${card._esc(artist)}</small></span>
    </button>`;
  }).join("") || `<span>${card._esc(card._m("No upcoming tracks", "אין שירים נוספים בתור"))}</span>`;
  list._signature = signature;
  list.innerHTML = html;
  card._hydrateImages(list);
}
