// A short tap continues to use the normal library handler. The fan only
// consumes the click following a hold, never the next independent gesture.
import { saveShortcuts, syncedItems, shortcutScope } from "./shortcut-sync.js";
import { pinnedRadios } from "./radio-shortcuts.js";

const supported = new Set(["playlist", "album", "artist", "radio", "track"]);
const capacity = 5;
const key = card => card._lsKey("homeii_quick_picks") + "::" + JSON.stringify([
  card._hass?.user?.id || "", card._state.engineInstanceId || card._config?.homeii_engine_instance_id || "",
  card._state.engineProfileId || card._config?.homeii_engine_profile_id || "",
]);

export function canPin(card, entry) {
  return !!entry?.uri && supported.has(entry.media_type) && !card._isHotelMode?.();
}
export function readPins(card) {
  const shared = syncedItems(card,"picks");
  if (shared) return shared.filter(item=>canPin(card,item));
  try {
    return JSON.parse(globalThis.localStorage.getItem(key(card)) || "[]")
      .filter(item => canPin(card, item) && typeof item.uri === "string" && typeof item.name === "string").slice(0, capacity);
  } catch { return []; }
}
export function togglePick(card, entry, replaceUri) {
  if (!canPin(card, entry)) return false;
  const previous = readPins(card);
  const adding = !previous.some(p => p.uri === entry.uri);
  if (replaceUri && (!adding || !previous.some(p=>p.uri===replaceUri))) return false;
  const next = previous.filter(p => p.uri !== (replaceUri || entry.uri));
  if (adding && next.length >= capacity) {
    card._toastError(card._m("Five pins saved. Hold Library to remove one.", "יש חמש נעיצות. לחיצה ארוכה על הספרייה מאפשרת להסיר נעיצה."));
    return false;
  }
  if (adding) {
    const { uri, media_type, name, image } = entry;
    next.unshift({ uri, media_type, name: name || uri, image: typeof image === "string" && !/[?&](?:authSig|token|access_token)=/i.test(image) ? image : "" });
  }
  const saved = () => {
    card._toastSuccess(card._m(adding ? "Pinned · hold Library to play" : "Unpinned", adding ? "ננעץ · לחיצה ארוכה על הספרייה לניגון" : "הנעיצה הוסרה"));
    return true;
  };
  if (shortcutScope(card)!=="device") return saveShortcuts(card,"picks",next).then(ok=>ok && saved());
  try { globalThis.localStorage.setItem(key(card), JSON.stringify(next)); }
  catch { card._toastError(card._m("Unable to save on this device", "השמירה במכשיר הזה נכשלה")); return false; }
  return saved();
}

export function quickPicks(card) {
  const pins = readPins(card);
  const radios = card._config?.radio_shortcuts_enabled === false ? [] : pinnedRadios(card).map(p => ({ ...p, media_type:"radio" }));
  const recent = card._visibleRecentHistoryItems?.() || card._state.mobileRecentHistory || [];
  const items = [], seen = new Set();
  for (const entry of [...pins, ...radios, ...recent]) {
    const item = { ...entry, name:entry?.name || entry?.title, media_type:entry?.media_type || entry?.type || "track" };
    if (!item.name || !canPin(card,item) || seen.has(item.uri)) continue;
    seen.add(item.uri);
    items.push({ ...item, pinned:pins.some(p => p.uri === item.uri) });
    if (items.length === capacity) break;
  }
  return items;
}

function libraryPicker(card, root, replace, back) {
  const panel=root.querySelector(".pick-fan");
  const t=(en,he)=>card._esc(card._m(en,he));
  const types=[["playlist",t("Playlists","פלייליסטים")],["album",t("Albums","אלבומים")],["artist",t("Artists","אמנים")],["track",t("Tracks","שירים")],["radio",t("Radio","רדיו")]];
  panel.classList.add("picking");
  panel.innerHTML=`<header><button type="button" data-back aria-label="${t("Back","חזרה")}">${card._isHebrew()?"→":"←"}</button>
    <strong>${t("Pin to Quick play","נעץ לניגון מהיר")}</strong><bdi>${card._esc(replace?.name || "")}</bdi>
    <button type="button" data-close aria-label="${t("Close","סגירה")}">×</button></header>
    <div class="pick-types">${types.map(([key,name])=>`<button type="button" data-type="${key}">${name}</button>`).join("")}</div>
    <input type="search" aria-label="${t("Search","חיפוש")}" placeholder="${t("Search","חיפוש")}">
    <div class="pick-results" aria-live="polite"></div>`;
  const search=panel.querySelector("input"),list=panel.querySelector(".pick-results");
  const tabs=[...panel.querySelectorAll("[data-type]")];
  let type="playlist", request=0,timer,saving=false;
  const pageSize=48;
  async function load(offset=0){
    const id=++request;
    if(!offset){ list.replaceChildren();list.scrollTop=0; }
    const status=globalThis.document.createElement("button");
    status.type="button";status.disabled=true;status.textContent="…";list.append(status);
    try{
      const rows=await card._fetchLibrary(type,"sort_name",pageSize,false,search.value.trim(),{offset,strict:true});
      if(!root.isConnected || request!==id)return;
      const pins=readPins(card);
      for(const entry of rows){
        if(!canPin(card,entry))continue;
        const pinned=pins.some(p=>p.uri===entry.uri);
        const b=globalThis.document.createElement("button");
        b.type="button";b.disabled=pinned;b.className="pick-result";
        const art=card._imageUrl(entry.image || "",120)||card._artUrl(entry,{size:120});
        b.innerHTML=`<span>${art?card._imgHtml(art,"",{fallbackIcon:type}):card._iconSvg(type==="track"?"music_note":type)}</span>
          <bdi>${card._esc(entry.name||entry.uri)}<small>${card._esc(entry.artist||"")}</small></bdi>
          <span>${pinned?"✓":"+"}</span>`;
        b.onclick=async()=>{
          if(saving || request!==id || !root.isConnected || readPins(card).some(p=>p.uri===entry.uri))return;
          saving=true;
          try{if(await togglePick(card,entry,replace?.uri) && root.isConnected)back();}
          finally{saving=false;}
        };
        list.insertBefore(b,status);
      }
      if(list.querySelector("[data-img]"))card._hydrateImages(list);
      if(rows.length===pageSize && card._state.engineCapabilities?.library_pagination){
        status.disabled=false;status.textContent=card._m("Load more from Music Assistant","טען עוד מ־Music Assistant");
        status.onclick=()=>{status.remove();load(offset+pageSize);};
      }else if(list.children.length===1)status.textContent=card._m("No results","אין תוצאות");
      else status.remove();
    }catch{
      if(request!==id || !root.isConnected)return;
      status.textContent=card._m("Retry","נסה שוב");status.disabled=false;
      status.onclick=()=>{status.remove();load(offset);};
    }
  }
  const select=tab=>{
    clearTimeout(timer);
    type=tab.dataset.type;
    for(const b of tabs)b.setAttribute("aria-pressed",String(b===tab));
    load();
  };
  for(const tab of tabs)tab.onclick=()=>select(tab);
  search.oninput=()=>{clearTimeout(timer);request++;list.replaceChildren();timer=setTimeout(()=>{if(root.isConnected)load();},280);};
  panel.querySelector("[data-back]").onclick=back;
  select(tabs[0]);
  tabs[0].focus({preventScroll:true});
}

function showFan(card, trigger, keyboard) {
  const shell = card.shadowRoot.querySelector(".card");
  if (!shell || card._isHotelMode?.()) return null;
  card._closePickFan?.();
  shell.querySelectorAll(".immersive-fan:not([hidden])").forEach(fan => fan._closeFan?.());
  const items = quickPicks(card);
  const writable=shortcutScope(card)!=="global" || card._hass?.user?.is_admin;
  const full=readPins(card).length>=capacity;
  const root = globalThis.document.createElement("div");
  const t = (en, he) => card._esc(card._m(en, he));
  const label = t("Quick play","ניגון מהיר");
  const room = card._state.selectedPlayer;
  const constrained = shell.clientHeight < 320;
  root.className = "pick-overlay" + (constrained ? " short" : "");
  const bounds = shell.getBoundingClientRect(), anchor = trigger.getBoundingClientRect();
  const width = Math.max(0, Math.min(bounds.width - 16, (constrained ? 78 : 112) * Math.max(3,items.length) + 38));
  const x = Math.max(8,Math.min(bounds.width-width-8, anchor.left + anchor.width/2 - bounds.left - width/2));
  root.style.setProperty("--pick-width", width+"px");
  root.style.setProperty("--pick-left", x+"px");
  root.style.setProperty("--pick-bottom", Math.max(5, Math.min(bounds.height - (constrained ? 162 : 226), bounds.bottom - anchor.top + 6))+"px");
  root.innerHTML = `<section role="dialog" aria-label="${label}" class="pick-fan" dir="${card._isHebrew()?"rtl":"ltr"}">
    <header><strong>${label}</strong><bdi>${card._esc(card._selectedPlayerName())}</bdi>
    ${items.some(i=>i.pinned) && writable ? `<button type="button" data-edit aria-pressed="false">${t("Edit","עריכה")}</button>` : ""}
    ${writable ? `<button type="button" data-add aria-label="${t("Pin to Quick play","נעץ לניגון מהיר")}">+</button>` : ""}
    <button type="button" data-close aria-label="${t("Close","סגירה")}">×</button></header>
    ${items.length ? `<div class="pick-arc">${items.map((item,i)=>{
      const art = card._imageUrl(item.image || "",180) || card._artUrl(item,{size:180});
      const pos = i - (items.length-1)/2;
      return `<button type="button" data-pick="${i}" style="--rise:${(4-pos*pos)*(constrained?2:5)}px;--tilt:${pos*(card._isHebrew()?-3:3)}deg" aria-label="${card._esc(item.name)}">
        <span>${art ? card._imgHtml(art,"",{fallbackIcon:item.media_type,loading:"eager"}) : card._iconSvg(item.media_type === "track" ? "music_note" : item.media_type)}${item.pinned ? `<i>${card._iconSvg("pin")}</i>` : ""}</span>
        <bdi>${card._esc(item.name)}</bdi></button>`;
    }).join("")}</div><output aria-live="polite">${t("Release on a cover or tap it to play","שחרור על עטיפה או נגיעה לניגון")}</output>` :
    `<button type="button" data-browse>${writable?t("Pin to Quick play","נעץ לניגון מהיר"):t("Library","ספרייה")}</button>`}
  </section>`;
  root.addEventListener("dragstart",event=>event.preventDefault());
  shell.append(root);
  if (root.querySelector("[data-img]")) card._hydrateImages(root);
  trigger.setAttribute("aria-expanded","true");
  const buttons = [...root.querySelectorAll("[data-pick]")], output = root.querySelector("output");
  let editing = false, replacing = false, selected = -1;
  const back=()=>showFan(card,trigger,true);
  const browse=item=>libraryPicker(card,root,item,back);
  const close = () => {
    root.remove();
    trigger.setAttribute("aria-expanded","false");
    globalThis.document.removeEventListener("keydown", escape, true);
    globalThis.removeEventListener?.("blur",close);
    if (keyboard && trigger.isConnected) trigger.focus({preventScroll:true});
    if (card._closePickFan === close) card._closePickFan = null;
  };
  const escape = event => { if (event.key === "Escape") { event.stopPropagation(); close(); } };
  globalThis.document.addEventListener("keydown",escape,true);
  globalThis.addEventListener?.("blur",close);
  card._closePickFan = close;
  async function choose(index) {
    const item = items[index];
    if (!item || !root.isConnected || room !== card._state.selectedPlayer) { close(); return; }
    if (replacing) return browse(item);
    if (editing) {
      if (item.pinned && await togglePick(card,item) && root.isConnected) showFan(card,trigger,true);
      return;
    }
    close();
    card._hapticTap?.([8]);
    void card._playMedia(item.uri, item.media_type, "play", { label:item.name, quickPick:true });
  }
  function highlight(index) {
    if (index === selected || !output) return;
    buttons[selected]?.classList.remove("aim");
    selected = index;
    buttons[index]?.classList.add("aim");
    if (index >= 0) card._hapticTap?.([4]);
    output.textContent = items[index]?.name || card._m("Tap a cover to play","נגיעה בעטיפה לניגון");
  }
  root.onclick = event => {
    event.stopPropagation();
    if (event.target === root || event.target.closest("[data-close]")) return close();
    if (event.target.closest("[data-add],[data-browse]")) {
      if (!writable) { close(); trigger.click(); return; }
      if (!full) return browse();
      if (replacing) return back();
      replacing=true;
      root.classList.remove("editing");
      root.classList.add("replacing");
      root.querySelector("[data-edit]")?.setAttribute("aria-pressed","false");
      root.querySelector("[data-add]").textContent="↩";
      root.querySelector("[data-add]").setAttribute("aria-label",card._m("Back","חזרה"));
      root.querySelector("[data-edit]")?.remove();
      output.textContent=card._m("Choose a pin to replace","בחר נעיצה להחלפה");
      return;
    }
    const edit = event.target.closest("[data-edit]");
    if (edit) {
      if(replacing) return back();
      editing = !editing;
      edit.setAttribute("aria-pressed",String(editing));
      edit.textContent = editing ? card._m("Done","סיום") : card._m("Edit","עריכה");
      root.classList.toggle("editing",editing);
      output.textContent = editing ? card._m("Select a pin to remove it","בחירת נעיצה להסרה") : card._m("Tap a cover to play","נגיעה בעטיפה לניגון");
      buttons.forEach((b,i) => { b.disabled = editing && !items[i].pinned; });
      return;
    }
    const button = event.target.closest("[data-pick]");
    if (button) choose(Number(button.dataset.pick));
  };
  root.onkeydown = event => {
    if (event.key === "Tab") {
      const focusable = [...root.querySelectorAll("button:not(:disabled),input")];
      const i = focusable.indexOf(card.shadowRoot.activeElement);
      event.preventDefault();
      focusable[(i+(event.shiftKey?-1:1)+focusable.length)%focusable.length].focus();
    }
  };
  if (keyboard) (buttons[0] || root.querySelector("[data-browse]")).focus();
  function hit(event) {
    return buttons.findIndex(b => {
      const r=b.getBoundingClientRect();
      return event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top-8 && event.clientY <= r.bottom+6;
    });
  }
  return { close, move:event=>highlight(hit(event)), release:event=>{
    const index = hit(event);
    if (index >= 0) choose(index);
    else if (selected >= 0) close();
  }};
}

export function bindQuickPicks(card) {
  card._closePickFan?.();
  if (card._isHotelMode?.()) return;
  card.shadowRoot.querySelectorAll('[data-mainbar-action="library"],[data-panorama-page="library"]').forEach(trigger=>{
    if (trigger.dataset.pickTrigger) return;
    trigger.dataset.pickTrigger = "1";
    trigger.setAttribute("aria-expanded","false");
    trigger.setAttribute("aria-haspopup","dialog");
    trigger.title = card._m("Library · hold for Quick play","ספרייה · לחיצה ארוכה לניגון מהיר");
    let pointer = null, timer, start, fan, swallow = false;
    trigger.addEventListener("pointerdown", event=>{
      if (event.button !== 0 || pointer !== null || event.isPrimary === false) return;
      pointer=event.pointerId; start=event; swallow=false;
      trigger.setPointerCapture?.(pointer);
      timer=setTimeout(()=>{
        if (!trigger.isConnected || pointer === null) return;
        fan=showFan(card,trigger,false);
        swallow=!!fan;
        if (fan) card._hapticTap?.([10]);
      },300);
    });
    trigger.addEventListener("pointermove",event=>{
      if (pointer !== event.pointerId) return;
      if (fan) fan.move(event);
      else if (Math.hypot(event.clientX-start.clientX,event.clientY-start.clientY)>14) clearTimeout(timer);
    });
    const end=event=>{
      if (pointer !== event.pointerId) return;
      clearTimeout(timer); pointer=null;
      if (event.type === "pointerup") {
        if (Math.hypot(event.clientX-start.clientX,event.clientY-start.clientY)>6) fan?.release(event);
      }
      else fan?.close();
      fan=null;
    };
    for (const name of ["pointerup","pointercancel","lostpointercapture"]) trigger.addEventListener(name,end);
    trigger.addEventListener("click",event=>{
      if (swallow && event.detail !== 0) { event.stopImmediatePropagation();event.preventDefault(); }
      swallow=false;
    },true);
    trigger.addEventListener("contextmenu",event=>event.preventDefault());
    trigger.addEventListener("keydown",event=>{
      if (event.key === "ArrowUp" || event.key === "ContextMenu") { event.preventDefault();showFan(card,trigger,true); }
    });
  });
}
