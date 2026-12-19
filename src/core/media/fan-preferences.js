import { bindPanoramaActions, prioritizePanoramaActions } from "./panorama-actions.js";
import { actionSymbolHtml, actionIconSvg } from "./action-menu.js";

const storageKey = card => card._lsKey?.("homeii_music_flow_fan_preferences") || "homeii_music_flow_fan_preferences";
const sharedKey = card => `${card._state?.engineInstanceId || ""}:${card._state?.engineProfileId || ""}:${card._hass?.user?.id || ""}`;
export function fanPreference(card, context) {
  const shared = card._fanSharedPreferences || {};
  let local = {};
  try { local = JSON.parse(localStorage.getItem(storageKey(card)) || "{}" ); } catch { /* Storage may be disabled. */ }
  return local[context] || shared.user?.[context] || shared.global?.[context] || {};
}
export async function loadFanPreferences(card) {
  const identity = sharedKey(card);
  if (card._fanPreferencesIdentity !== identity) {
    card._fanPreferencesIdentity = identity; card._fanSharedPreferences = {}; card._fanPreferencesLoadedAt = 0;
  }
  if (!card._state?.engineCapabilities?.wheel_preferences || card._fanPreferencesLoading || Date.now() - (card._fanPreferencesLoadedAt || 0) < 30000) return;
  card._fanPreferencesLoading = true;
  try {
    const result = await card._homeiiEngineCommand("wheels/get", {});
    if (sharedKey(card) !== identity) return;
    card._fanSharedPreferences = result;
    card._fanPreferencesLoadedAt = Date.now();
    card.shadowRoot?.querySelectorAll(".immersive-fan,.fan-catalogue").forEach(node => node._refreshAvailableActions?.());
  } catch { card._fanPreferencesLoadedAt = Date.now(); }
  finally { card._fanPreferencesLoading = false; }
}
export function fanActionCategory(action) {
  const context = String(action.id || "").startsWith("control:") ? action.id.split(":")[1] : "";
  if (["players","players_active","group","group_volume","transfer"].includes(context)) return "players";
  if (["sleep_timer","announcements","lighting","smart","playback_stats","volume_rules","night_preferences","system_screensaver"].includes(context)) return "smart";
  if (context.startsWith("library_") || ["discovery","recommendations","favorite_radios","saved_playlists"].includes(context)) return "library";
  if (action.player || /^(control:players:|players$|group$|group_volume$|transfer$|this_device$|phone_handoff$|local_device$|player_preferences$)/.test(action.id)) return "players";
  if (/^(timer(?::|$)|sleep_timer$|listening_scenes$|listening_visuals$|announcements$|lighting$|smart$|playback_stats$|volume_rules$|night_preferences$|system_screensaver$)/.test(action.id)) return "smart";
  if (action.genre || /^(genre:|library_|discovery$|favorite_radios$|quick_search$|recommendations$|history$|music_flow$|saved_playlists$)/.test(action.id)) return "library";
  if (/settings|preferences|edit|theme|diagnostics|studio|home/.test(action.id)) return "settings";
  return "playback";
}
const categoryLabels = {
  playback:["Playback & queue","ניגון ותור"], players:["Players & groups","נגנים וקבוצות"],
  library:["Browse music","ספריית מוזיקה"], smart:["Smart listening","האזנה חכמה"], settings:["Settings & display","הגדרות ותצוגה"],
};
const defaultOrder = ["play","pause","queue","lyrics","like","shuffle","repeat","track_radio","ai_radio",
  "players","group","group_volume","transfer","this_device","local_device","player_preferences",
  "quick_search","library_search","recommendations","history","discovery","music_flow","favorite_radios",
  "library_playlists","library_albums","library_artists","library_tracks","library_radio","library_podcasts","library_liked",
  "smart","announcements","timer","sleep_timer","lighting","playback_stats","studio","home","preferences","queue_settings","settings"];
const mainDefaultOrder = ["shuffle", "repeat", "like", "discovery", "recommendations"];
export function defaultFanRank(action, context) {
  if (context === "main") {
    if (action.id.startsWith("auxiliary:")) return -0.5;
    const mainIndex = mainDefaultOrder.indexOf(action.id);
    if (mainIndex >= 0) return mainIndex - mainDefaultOrder.length;
  }
  if (action.player) return defaultOrder.indexOf("players") + 0.5;
  const index = defaultOrder.indexOf(action.id);
  return index < 0 ? 50 : index;
}
export function orderedFanActions(actions, preference = {}, selectedOnly = false, context) {
  const unique = [...new Map(actions.map(action => [action.id, action])).values()];
  const order = Array.isArray(preference.order) ? preference.order : [];
  const rank = new Map(order.map((id, index) => [id, index]));
  const hidden = new Set(Array.isArray(preference.hidden) ? preference.hidden : []);
  return unique.filter(action => !selectedOnly || !hidden.has(action.id)).sort((a,b) =>
    (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length) ||
    (rank.has(a.id) || rank.has(b.id) ? 0 : defaultFanRank(a, context) - defaultFanRank(b, context)));
}
export function preferredFanPages(card, context, pages) {
  void loadFanPreferences(card);
  return [orderedFanActions(pages.flat(), fanPreference(card, context), true, context)];
}

// One catalogue serves both the complete action screen and the configurable wheel.
export function openFanCatalogue(card, host, context, getActions, dispatch, onSave = () => {}, launcher = null) {
  const restoreCompact = card._isCompactTileMode?.() === true;
  if (restoreCompact) {
    card._setCompactExpanded(true);
    host = card.shadowRoot.querySelector(".card");
  }
  const previousPanel = host.querySelector(":scope > .fan-catalogue");
  if (previousPanel?._closeCatalogue) previousPanel._closeCatalogue();
  else previousPanel?.remove();
  const origin = launcher?.button || card.shadowRoot?.activeElement || document.activeElement;
  const panel = document.createElement("section");
  panel.className = "screen-all-actions fan-catalogue";
  const queueMenu = !!launcher && context === "queue";
  const backdrop = launcher?.wheel || queueMenu ? document.createElement("div") : null;
  const availableActions = () => queueMenu
    ? getActions({queueQuery:panel.querySelector("[data-find-action]")?.value.trim().toLocaleLowerCase() || ""})
    : getActions();
  if (launcher) {
    launcher.button.setAttribute("aria-expanded", "true");
    panel.classList.add("panorama-actions");
    if (queueMenu) panel.classList.add("panorama-queue-actions");
    if (backdrop) backdrop.className = "panorama-actions-shade";
  }
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", queueMenu ? card._i18n("ui.queue_actions") : card._m("All actions", "כל האפשרויות"));
  let editing = false, draft = null, dragged = null, rendered = "", scope = "device", saving = false;
  const esc = value => card._esc(value);
  const label = (en,he) => esc(card._m(en,he));
  const feedback = new Map(), timers = new Map();
  const close = () => {
    timers.forEach(timer => clearTimeout(timer));
    for (const [element, wasInert] of background) element.inert = wasInert;
    panel.remove();
    backdrop?.remove();
    launcher?.button.setAttribute("aria-expanded", "false");
    if (restoreCompact) card._setCompactExpanded(false);
    const target = origin?.isConnected && !origin.closest?.("[hidden]") ? origin : host.querySelector("[data-screen-wheel],#immersiveActionsToggle");
    target?.focus?.({preventScroll:true});
  };
  const background = [...host.children].filter(element => !["STYLE","SCRIPT"].includes(element.tagName)).map(element => [element, element.inert]);
  for (const [element] of background) element.inert = true;
  const paintFeedback = () => {
    for (const button of panel.querySelectorAll("[data-catalogue-action],[data-shortcut]")) {
      const phase = feedback.get(button.dataset.shortcut || button.parentElement.dataset.catalogueId);
      if (phase && !panel._editingPins) button.dataset.feedback = phase;
      else delete button.dataset.feedback;
      if (phase === "pending") button.setAttribute("aria-busy","true");
      else button.removeAttribute("aria-busy");
    }
  };
  panel._closeCatalogue = close;
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); if (!panel._backSection?.()) close(); }
    if (event.key !== "Tab") return;
    const controls = [...panel.querySelectorAll("button,input,select,textarea,a[href]")].filter(element => !element.disabled && !element.closest("[hidden],.is-searching .panorama-sections"));
    const first = controls[0], last = controls.at(-1);
    const active = panel.getRootNode().activeElement;
    if (event.shiftKey && active === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && active === last) { event.preventDefault(); first?.focus(); }
  });
  const render = () => {
    const preference = draft || fanPreference(card, context);
    const ordered = queueMenu ? availableActions() : orderedFanActions(getActions(), preference, false, context);
    if (launcher?.wheel && !preference.order?.length) prioritizePanoramaActions(card,ordered);
    const actions = editing || queueMenu ? ordered : Object.keys(categoryLabels).flatMap(category => ordered.filter(action => fanActionCategory(action) === category));
    let lastCategory = null;
    const categoryHeading = action => {
      if (editing || queueMenu) return "";
      const category = fanActionCategory(action);
      if (lastCategory === category) return "";
      lastCategory = category;
      return `<h3 class="fan-catalogue-category" data-section="${category}">${label(...categoryLabels[category])}</h3>`;
    };
    const focused = panel.querySelector("[data-catalogue-action]:focus")?.closest("[data-catalogue-id]")?.dataset.catalogueId;
    const labelHtml = action => queueMenu && action.item
      ? `<span class="panorama-copy"><strong dir="auto">${esc(action.label)}</strong><small dir="auto">${esc(action.artist)}</small></span>`
      : `<span>${esc(action.label)}</span>`;
    const rowsHtml = actions.map(action => `${categoryHeading(action)}<article data-catalogue-id="${esc(action.id)}" data-section="${fanActionCategory(action)}">${editing ? `<input type="checkbox" data-catalogue-check aria-label="${esc(action.label)}" ${preference.hidden?.includes(action.id) ? "" : "checked"}>` : ""}<button data-catalogue-action ${typeof action.selected === "boolean" ? `aria-pressed="${action.selected}"` : ""} ${editing ? "disabled" : ""}>${actionSymbolHtml(card,action)}${labelHtml(action)}</button>${editing ? `<button draggable="true" data-catalogue-drag aria-label="${label("Drag","גרירה")}: ${esc(action.label)}">${actionIconSvg(card,"grip")}</button><button data-catalogue-move="-1" aria-label="${label("Move up","העבר למעלה")}">${actionIconSvg(card,"up")}</button><button data-catalogue-move="1" aria-label="${label("Move down","העבר למטה")}">${actionIconSvg(card,"down")}</button>` : ""}</article>`).join("");
    const html = `<header><button data-catalogue-back aria-label="${label("Back","חזרה")}">${actionIconSvg(card,"back")}</button><h2>${label("All actions","כל האפשרויות")}</h2><button data-catalogue-edit>${editing ? label("Save","אישור") : label("Edit wheel","עריכת המניפה")}</button></header>${editing ? `<p>${label("Choose wheel shortcuts. Drag the handle to reorder, or use the arrow buttons.","בחר מה יופיע במניפה. גרור את הידית לסידור, או השתמש בכפתורי החצים.")}</p>` : ""}<div class="fan-catalogue-list">${rowsHtml}</div>`;
    if (html !== rendered) {
      const field = panel.querySelector("[data-find-action]");
      const previous = launcher && {
        section:panel.querySelector('.panorama-sections [aria-pressed="true"]')?.dataset.section,
        finding:!!field && !field.parentElement.hidden,
        focus:!!field && field === panel.getRootNode().activeElement,
        query:field?.value || "",
      };
      if (queueMenu && rendered) {
        // Keep the focused input and mobile keyboard intact while replacing results.
        panel.querySelector(".fan-catalogue-list").innerHTML = rowsHtml;
      } else {
        panel.innerHTML = html;
        if (previous) bindPanoramaActions(card, panel, launcher, previous);
      }
      rendered = html;
      if (queueMenu) panel.querySelector("[data-empty-actions]").hidden = actions.length > 0;
      if (editing && card._state?.engineCapabilities?.wheel_preferences) {
        const control = document.createElement("label");
        control.className = "fan-preference-scope";
        control.innerHTML = `${label("Save for", "שמירה עבור")} <select data-catalogue-scope><option value="device">${label("This device", "מכשיר זה")}</option><option value="user">${label("My user on all devices", "המשתמש שלי בכל המכשירים")}</option>${card._hass?.user?.is_admin ? `<option value="global">${label("Everyone (default)", "כולם (ברירת מחדל)")}</option>` : ""}</select>`;
        panel.querySelector("header").after(control);
        control.querySelector("select").value = scope;
      }
      if (focused) {
        const target = [...panel.querySelectorAll("[data-catalogue-id]")].find(row => row.dataset.catalogueId === focused)?.querySelector("[data-catalogue-action]");
        (target || panel.querySelector("[data-catalogue-back]"))?.focus({preventScroll:true});
      }
    }
    panel.classList.toggle("is-editing",editing);
    if (launcher?.wheel && feedback.size) paintFeedback();
  };
  const move = (from, to) => {
    const order = orderedFanActions(getActions(), draft, false, context).map(a => a.id);
    const source = order.indexOf(from), target = order.indexOf(to);
    if (source < 0 || target < 0 || source === target) return;
    order.splice(source,1); order.splice(target,0,from); draft.order = [...order,...(draft.order || []).filter(id=>!order.includes(id))]; render();
  };
  panel.onclick = async event => {
    if (launcher && event.target.closest("[data-show-wheel],[data-show-edge]")) {
      event.stopPropagation();
      close();
      const control = event.target.closest("[data-show-wheel]") ? launcher.wheel : launcher.edge;
      control?.click();
      return;
    }
    if (event.target.closest("[data-catalogue-back]")) { close(); return; }
    if (event.target.closest("[data-catalogue-edit]")) {
      if (saving) return;
      if (!editing) { draft = { ...fanPreference(card,context) }; draft.hidden = [...(draft.hidden || [])]; editing = true; render(); return; }
      try {
        saving = true;
        panel.querySelector("[data-catalogue-edit]").disabled = true;
        const stored = JSON.parse(localStorage.getItem(storageKey(card)) || "{}");
        if (scope === "device") stored[context] = draft;
        else {
          card._fanSharedPreferences = await card._homeiiEngineCommand("wheels/set", {scope, context, preference:draft});
          delete stored[context];
        }
        localStorage.setItem(storageKey(card),JSON.stringify(stored));
        editing = false; draft = null; onSave(); render();
      } catch { card._toastError(card._m("Could not save wheel settings.","לא ניתן לשמור את הגדרות המניפה.")); }
      finally { saving = false; const button = panel.querySelector("[data-catalogue-edit]"); if (button) button.disabled = false; }
      return;
    }
    const row = event.target.closest("[data-catalogue-id]"); if (!row) return;
    const id = row.dataset.catalogueId;
    const direction = event.target.closest("[data-catalogue-move]");
    if (direction) { const order = orderedFanActions(getActions(),draft,false,context); move(id,order[order.findIndex(a => a.id === id) + Number(direction.dataset.catalogueMove)]?.id); return; }
    if (!editing && event.target.closest("[data-catalogue-action]")) {
      if (!availableActions().some(a => a.id === id)) { render(); return; }
      if (panel._editingPins) { panel._togglePin(id); return; }
      if (launcher?.wheel && (id === "shuffle" || id === "repeat")) {
        if (feedback.get(id) === "pending") return;
        clearTimeout(timers.get(id));
        const player = card._state.selectedPlayer;
        feedback.set(id,"pending");
        paintFeedback();
        let ok = false;
        try { ok = (await dispatch(id)) === true; }
        catch (error) { card._toastError(card._mediaControlFailureMessage(error)); }
        if (!panel.parentNode) return;
        if (player !== card._state.selectedPlayer) feedback.delete(id);
        else feedback.set(id,ok ? "success" : "error");
        render();
        if (!feedback.size) paintFeedback();
        timers.set(id,setTimeout(() => {
          if (feedback.get(id) !== "pending") feedback.delete(id);
          paintFeedback();
        },1200));
        return;
      }
      close(); try { await dispatch(id); } catch(error) { card._toastError(card._mediaControlFailureMessage(error)); }
    }
  };
  panel.onchange = event => {
    if (event.target.matches("[data-catalogue-scope]")) { scope = event.target.value; return; }
    if (!event.target.matches("[data-catalogue-check]")) return;
    const id = event.target.closest("[data-catalogue-id]").dataset.catalogueId;
    draft.hidden = [...new Set(event.target.checked ? draft.hidden.filter(key => key !== id) : [...draft.hidden,id])];
  };
  panel.ondragstart = event => { dragged = event.target.closest("[data-catalogue-id]")?.dataset.catalogueId; event.dataTransfer?.setData("text/plain",dragged || ""); };
  panel.ondragover = event => { if (editing && dragged) event.preventDefault(); };
  panel.ondrop = event => { event.preventDefault(); if (editing && dragged) move(dragged,event.target.closest("[data-catalogue-id]")?.dataset.catalogueId); dragged = null; };
  panel.ondragend = () => { dragged = null; };
  let touchDrag = null;
  panel.onpointerdown = event => {
    if (event.pointerType === "mouse" || !event.target.closest("[data-catalogue-drag]")) return;
    touchDrag = {id:event.target.closest("[data-catalogue-id]").dataset.catalogueId,pointer:event.pointerId};
    panel.setPointerCapture?.(event.pointerId); event.preventDefault();
  };
  panel.onpointerup = event => {
    if (!touchDrag || touchDrag.pointer !== event.pointerId) return;
    const row = [...panel.querySelectorAll("[data-catalogue-id]")].find(node => {const box=node.getBoundingClientRect(); return event.clientY >= box.top && event.clientY <= box.bottom;});
    if (row) move(touchDrag.id,row.dataset.catalogueId);
    touchDrag = null;
  };
  panel.onpointercancel = () => { touchDrag = null; };

  panel._refreshAvailableActions = () => { if (!editing) render(); };
  if (backdrop) { backdrop.onclick = close; host.append(backdrop); }
  host.append(panel); render();
  panel.querySelector("[data-catalogue-back]")?.focus({preventScroll:true});
  return panel;
}
