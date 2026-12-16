import { saveShortcuts, syncedItems, shortcutScope, scopeLabel } from "./shortcut-sync.js";
const key=card=>card._lsKey("homeii_radio_shortcuts");
export function pinnedRadios(card) {
  const shared=syncedItems(card,"radio");
  if (shared) return shared;
  try { return JSON.parse(globalThis.localStorage.getItem(key(card)) || "[]").filter(item=>item && typeof item.uri==="string" && item.uri && typeof item.name==="string").slice(0,5); }
  catch (_) { return []; }
}
export function radioShortcutsHtml(card) {
  if (card._config?.radio_shortcuts_enabled===false || card._isCompactTileMode?.()) return "";
  const items=pinnedRadios(card);
  return items.length?`<nav class="radio-shortcuts" aria-label="${card._esc(card._m("Pinned radio stations","תחנות רדיו מוצמדות"))}">${items.map((item,index)=>`<button type="button" data-radio-shortcut="${index}" title="${card._esc(item.name)}">${card._iconSvg("radio")}<span>${card._esc(item.name)}</span></button>`).join("")}</nav>`:"";
}
export function compactRadioShortcutsHtml(card) {
  if (card._config?.radio_shortcuts_enabled===false || !card._isCompactTileMode?.()) return "";
  const items=pinnedRadios(card);
  if (!items.length) return "";
  const label=card._esc(card._m("Pinned radio stations","תחנות רדיו מוצמדות"));
  return `<details class="compact-radio-shortcuts"><summary aria-label="${label}" title="${label}">${card._iconSvg("radio")}</summary><nav aria-label="${label}">${items.map((item,index)=>`<button type="button" data-radio-shortcut="${index}">${card._esc(item.name)}</button>`).join("")}<small>${card._esc(scopeLabel(card))}</small><button type="button" data-radio-edit>${card._esc(card._m("Edit pinned stations","עריכת תחנות מוצמדות"))}</button></nav></details>`;
}
export function bindRadioShortcuts(card) {
  const items=pinnedRadios(card);
  card.shadowRoot.querySelectorAll('[data-radio-shortcut]').forEach(button=>button.onclick=async event=>{
    event.preventDefault();event.stopPropagation();const item=items[Number(button.dataset.radioShortcut)];if(!item)return;
    if(button.disabled)return;button.disabled=true;button.setAttribute('aria-busy','true');
    try { const played=await card._playMedia(item.uri,"radio","play",{label:item.name,sourceEl:button});if(played!==false)button.closest('details')?.removeAttribute('open'); }
    catch(error){card._toastError(card._mediaControlFailureMessage(error));}
    finally{button.disabled=false;button.removeAttribute('aria-busy');}
  });
  card.shadowRoot.querySelectorAll('[data-radio-edit]').forEach(button=>button.onclick=event=>{event.preventDefault();event.stopPropagation();button.closest('details')?.removeAttribute('open');card._openMobileMenu('radio');});
}
export function mountRadioPinEditor(card,body,stations) {
  const section=globalThis.document.createElement('details');section.className='radio-pin-editor';
  section.open=true;
  const items=stations.filter(item=>item.uri && item.name);
  const selected=pinnedRadios(card);
  section.innerHTML=`<summary>${card._esc(card._m("Pin up to 5 stations on the player","הצמד עד 5 תחנות לנגן"))}</summary><p>${card._esc(scopeLabel(card))}</p><div>${items.map((item,index)=>`<label><input type="checkbox" data-radio-pin="${index}" data-station-uri="${card._esc(item.uri)}" ${selected.some(s=>s.uri===item.uri)?"checked":""}><span>${card._esc(item.name)}</span></label>`).join("")}</div><p role="status"></p>`;
  if (shortcutScope(card)==="global" && !card._hass?.user?.is_admin) section.querySelectorAll("input").forEach(input=>input.disabled=true);
  section.onchange=async event=>{
    const input=event.target.closest('[data-radio-pin]');if(!input)return;event.stopPropagation();
    const item=items[Number(input.dataset.radioPin)];let next=pinnedRadios(card).filter(s=>s.uri!==item.uri);
    if(input.checked){if(next.length>=5){input.checked=false;section.querySelector('[role="status"]').textContent=card._m("Choose up to 5 stations","אפשר לבחור עד 5 תחנות");return;}next.push({uri:item.uri,name:item.name});}
    try {
      if (shortcutScope(card)==="device") globalThis.localStorage.setItem(key(card),JSON.stringify(next));
      else if (!await saveShortcuts(card,"radio",next)) { input.checked=!input.checked;return; }
      section.querySelector('[role="status"]').textContent=card._m("Saved — shown when you return to the player","נשמר — יופיע בחזרה לנגן");
      if (shortcutScope(card)==="device") refreshShortcutDock(card);
    }catch(_){input.checked=!input.checked;section.querySelector('[role="status"]').textContent=card._m("Could not save","לא ניתן לשמור במכשיר הזה");}
  };
  body.prepend(section);
}

export function refreshShortcutDock(card) {
  const dock=card.$("immersiveActionsToggle")?.closest('.immersive-dock');
  if (dock) {
    dock.parentElement.querySelector(':scope > .radio-shortcuts')?.remove();
    dock.querySelector('.compact-radio-shortcuts')?.remove();
    dock.insertAdjacentHTML('beforeend',compactRadioShortcutsHtml(card));
    const anchor=dock.parentElement.querySelector(':scope > #panoramaPreview') || dock;
    anchor.insertAdjacentHTML('beforebegin',radioShortcutsHtml(card));
    bindRadioShortcuts(card);
  }
  const selected=pinnedRadios(card);
  card.shadowRoot?.querySelectorAll('[data-radio-pin]').forEach(input=>{
    input.checked=selected.some(s=>s.uri===input.dataset.stationUri);
  });
}
