import { actionIconSvg } from "./action-menu.js";

const sectionIcons = {playback:"queue",players:"speaker_group",library:"library",smart:"wand",settings:"settings"};

const keywords = {
  players:"speakers rooms רמקולים חדרים hoparlör odalar lautsprecher",
  group:"רמקולים חיבור קבוצה סנכרון צירוף speakers sync join rooms hoparlör eşitle grup",
  group_volume:"רמקולים עוצמה משותפת speakers volume sound hoparlör ses",
  transfer:"רמקולים מעבר העברה העבר חדר speakers move room hoparlör aktar",
  this_device:"רמקולים מקומי דפדפן speakers local browser phone hoparlör cihaz",
  phone_handoff:"טלפון רכב car phone araç",
  track_radio:"רדיו דומה שירים similar station radyo",
  timer:"שינה כיבוי sleep zamanlayıcı", preferences:"מעבר חלק crossfade fade",
  listening_scenes:"סצנה אווירה scene sahne", shuffle:"אקראי mix random karışık",
  lyrics:"מילות השיר words sözler", like:"מועדפים אהבתי favorite beğen",
};
const normalize = value => value.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/[ı]/g,"i").replace(/[_:־-]/g," ").trim();

export function panoramaSection(card) {
  const page = card._state.menuOpen && card._state.menuPage || "";
  if (/^(players|group|transfer|phone_handoff)/.test(page)) return "players";
  if (/^(library_|media_detail|artist_album_flow|discovery|recommendations|quick_search|saved_playlists|favorite_radios)/.test(page)) return "library";
  if (/^(smart|listening_|sleep_timer|announcements|lighting|playback_stats)/.test(page)) return "smart";
  if (/^(settings|queue_settings|diagnostics)/.test(page)) return "settings";
  return "playback";
}

// Rank only the default catalogue. Keep custom orders and wheel positions intact.
export function prioritizePanoramaActions(card, actions) {
  const playlist = card._state.menuPage === "library_playlists" || (card._state.menuPage === "media_detail" && card._state.mobileLibraryDetail?.media_type === "playlist");
  const first = playlist ? ["queue","shuffle","repeat"] : ["lyrics","track_radio","like","queue"];
  first.push("group_volume","group","transfer","quick_search");
  const priority = id => first.includes(id) ? first.indexOf(id) : first.length;
  actions.sort((a,b) => priority(a.id) - priority(b.id));
}

// Keep one set of live actions for the wheel, the player and the current screen.
export function bindPanoramaActions(card, panel, launcher, previous) {
  const esc = value => card._esc(value);
  const icon = key => actionIconSvg(card,key);
  const header = panel.querySelector("header");
  const title = header.querySelector("h2");
  const list = panel.querySelector(".fan-catalogue-list");
  const queueMenu = panel.classList.contains("panorama-queue-actions");
  const search = esc(card._i18n("ui.search") + (queueMenu ? " · " + card._i18n("ui.tracks") : ""));
  if (queueMenu) title.textContent = card._i18n("ui.queue_actions");
  const main = !!launcher.wheel;
  const back = header.querySelector("[data-catalogue-back]");
  if (main) {
    title.textContent = card._i18n("ui.actions_2");
    title.insertAdjacentHTML("afterbegin", '<i class="panorama-record" aria-hidden="true"></i>');
  }
  header.querySelector("[data-catalogue-edit]").outerHTML =
    `${main ? `<button type="button" data-edit-pins title="${esc(card._i18n("ui.pin"))}" aria-label="${esc(card._i18n("ui.pin"))}">${icon("pin")}</button>` : ""}
     <button type="button" data-toggle-find aria-expanded="false" aria-label="${search}">${icon("search")}</button>
     ${main ? `<button type="button" data-show-wheel>${icon("fan")}${esc(card._m("Action fan","מניפה"))}</button>` : ""}`;
  header.insertAdjacentHTML("afterend",
    `<label class="panorama-find" hidden>${icon("search")}<input type="search" data-find-action aria-label="${search}" placeholder="${search}" autocomplete="off"></label>
     <p role="status" data-empty-actions hidden>${esc(card._i18n("ui.no_results_found"))}</p>`);
  if (launcher.edge) {
    const edge = launcher.edge;
    list.insertAdjacentHTML("beforeend",
      `<article data-section="settings"><button data-show-edge type="button">${edge.innerHTML}<span>${esc(edge.getAttribute("aria-label"))}</span></button></article>`);
  }
  const field = panel.querySelector("[data-find-action]");
  const toggle = header.querySelector("[data-toggle-find]");
  const sections = [...list.querySelectorAll("h3[data-section]")];
  const rows = queueMenu ? [] : [...list.querySelectorAll("article")];
  const labels = new Map(sections.map(node => [node.dataset.section,node.textContent]));
  const index = new Map(rows.map(row => {
    const id = row.dataset.catalogueId || "";
    return [row,normalize([row.textContent,id,labels.get(row.dataset.section),keywords[id]].join(" "))];
  }));
  const nav = document.createElement("nav");
  if (main) {
    nav.className = "panorama-sections";
    nav.setAttribute("aria-label", title.textContent);
    for (const [id,text] of labels) {
      const short = id === "playback" ? card._m("Playback","ניגון") : card._i18n("ui." + id);
      nav.insertAdjacentHTML("beforeend", `<button type="button" data-section="${id}" aria-label="${esc(text)}" title="${esc(text)}">
        ${icon(sectionIcons[id])}<span>${esc(text)}</span><small>${esc(short)}</small>
      </button>`);
    }
    const body = document.createElement("section");
    body.className = "panorama-commands";
    list.before(body);
    body.append(nav,list);
  }
  let active = labels.has(previous.section) ? previous.section : labels.has(panoramaSection(card)) ? panoramaSection(card) : sections[0]?.dataset.section;
  let finding = previous.finding;
  field.value = previous.query;
  const update = () => {
    const term = finding ? normalize(field.value) : "";
    const words = term.split(/\s+/);
    const pinned = !finding && !panel._editingPins && main
      ? new Set([...panel.querySelectorAll("[data-shortcut]")].map(item => item.dataset.shortcut)) : null;
    const visible = new Set();
    for (const row of rows) {
      const section = row.dataset.section;
      row.hidden = term ? !words.every(word => index.get(row).includes(word)) : main && (section !== active || !!pinned?.has(row.dataset.catalogueId));
      if (!row.hidden) visible.add(section);
    }
    for (const heading of sections) heading.hidden = (main && !term) || !visible.has(heading.dataset.section);
    for (const button of nav.children) button.setAttribute("aria-pressed",String(button.dataset.section === active));
    if (!queueMenu) panel.querySelector("[data-empty-actions]").hidden = visible.size > 0 || !!pinned?.size;
    panel.classList.toggle("is-searching", !!term);
    field.parentElement.hidden = !finding;
    toggle.setAttribute("aria-expanded",String(finding));
    const close = (main || queueMenu) && !finding && !panel._editingPins;
    if (back.hasAttribute("data-close-actions") !== close) {
      back.toggleAttribute("data-close-actions",close);
      back.setAttribute("aria-label",close ? card._i18n("ui.close") : card._m("Back","חזרה"));
      back.innerHTML = icon(close ? "close" : "back");
    }
    if (main) panel.querySelector(".panorama-pins").hidden = finding || !!panel._editingPins;
    panel.scrollTop = list.scrollTop = 0;
  };
  const goBack = () => {
    if (!finding && panel._editingPins) { header.querySelector("[data-edit-pins]").click(); return true; }
    if (!finding) return false;
    finding = false;
    field.value = "";
    if (queueMenu) panel._refreshAvailableActions();
    update();
    toggle.focus({preventScroll:true});
    return true;
  };
  back.onclick = event => { if (goBack()) event.stopPropagation(); };
  panel._backSection = goBack;
  nav.onclick = event => {
    const button = event.target.closest("button");
    if (!button || button.dataset.section === active) return;
    active = button.dataset.section;
    update();
  };
  nav.onkeydown = event => {
    const index = [...nav.children].indexOf(event.target);
    if (index < 0) return;
    const rtl = getComputedStyle(nav).direction === "rtl" ? -1 : 1;
    const step = {ArrowLeft:-rtl,ArrowRight:rtl,ArrowDown:1,ArrowUp:-1}[event.key];
    if (!step) return;
    event.preventDefault();
    event.stopPropagation();
    const next = nav.children[(index + step + nav.children.length) % nav.children.length];
    next.focus({preventScroll:true});
    next.click();
  };
  toggle.onclick = () => {
    if (finding) { goBack(); return; }
    finding = true;
    update();
    field.focus({preventScroll:true});
  };
  field.oninput = () => {
    if (queueMenu) panel._refreshAvailableActions();
    update();
  };
  if (main) bindPins(card,panel,rows,header,title,update);
  update();
  if (previous.focus) field.focus({preventScroll:true});
}

function bindPins(card,panel,rows,header,title,update) {
  const key = [card._lsKey?.("homeii_music_flow_action_pins") || "homeii_music_flow_action_pins",card._hass?.user?.id || "",card._state.engineInstanceId || "",card._state.engineProfileId || ""].join(":");
  const edit = header.querySelector("[data-edit-pins]");
  const bar = document.createElement("div");
  bar.className = "panorama-pins";
  header.after(bar);
  const buttons = new Map(rows.filter(row => row.dataset.catalogueId).map(row => [row.dataset.catalogueId,row.querySelector("[data-catalogue-action]")]));
  const originalTitle = title.innerHTML;
  const originalPin = edit.innerHTML;
  const states = new Map([...buttons].map(([id,button]) => [id,button.getAttribute("aria-pressed")]));
  let pins = [];
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(stored)) pins = [...new Set(stored.filter(id => typeof id === "string"))].slice(0,4);
  } catch { /* Storage may be disabled. */ }
  const paint = () => {
    const editing = !!panel._editingPins;
    const visible = pins.filter(id => buttons.has(id));
    panel.classList.toggle("editing-pins",editing);
    edit.setAttribute("aria-pressed",String(editing));
    edit.innerHTML = editing ? actionIconSvg(card,"check") : originalPin;
    edit.title = card._i18n(editing ? "ui.save" : "ui.pin");
    edit.setAttribute("aria-label",edit.title);
    title.innerHTML = originalTitle;
    if (editing) title.textContent = card._i18n("ui.pin") + " · " + visible.length + "/4";
    bar.replaceChildren();
    for (const [id,button] of buttons) {
      if (editing) {
        button.setAttribute("aria-pressed",String(visible.includes(id)));
        button.disabled = visible.length >= 4 && !visible.includes(id);
      } else {
        button.disabled = false;
        if (states.get(id) === null) button.removeAttribute("aria-pressed");
        else button.setAttribute("aria-pressed",states.get(id));
      }
    }
    for (const id of visible) {
      const source = buttons.get(id);
      const shortcut = source.cloneNode(true);
      shortcut.removeAttribute("data-catalogue-action");
      shortcut.dataset.shortcut = id;
      shortcut.title = source.textContent.trim();
      shortcut.onclick = () => source.click();
      bar.append(shortcut);
    }
  };
  edit.onclick = () => {
    panel._editingPins = !panel._editingPins;
    paint();
    update();
  };
  panel._togglePin = id => {
    const next = pins.filter(item => item !== id);
    if (!pins.includes(id)) {
      if (next.length >= 4) {
        const unavailable = next.findIndex(item => !buttons.has(item));
        if (unavailable < 0) return;
        next.splice(unavailable,1);
      }
      next.push(id);
    }
    try { localStorage.setItem(key,JSON.stringify(next)); }
    catch { card._toastError(card._i18n("ui.try_again")); return; }
    pins = next;
    paint();
  };
  paint();
}
