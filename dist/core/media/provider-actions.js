import {maCommandAvailable,maTargetId,safeWebUrl} from "./ma-capabilities.js";
import {interfaceIconSvg} from "../ui-icons.js";

export function providerActionEntries(card,entry) {
  const caps=card._state.maCapabilities;
  if(!entry.uri || !maCommandAvailable(card,"providers/invoke_menu_action") || !caps.discovery?.permissions)return [];
  const scopes=caps.user?.scopes || [], type=entry.media_type || entry.type;
  return (caps.providers || []).filter(provider=>provider.available!==false).flatMap(provider=>(provider.menu_actions || [])
    .filter(action=>/^[a-z0-9_]{1,32}$/.test(action.id) && typeof action.label==="string" && action.label.length<=120
      && action.media_types?.includes(type) && (scopes.includes("*") || scopes.includes(action.scope))
      && (!action.requires_player || maTargetId(card)))
    .map(action=>({...action,instance_id:provider.instance_id,provider_name:provider.name})));
}

export function providerActionsHtml(card,entry) {
  if(!entry.uri)return "";
  const esc=value=>card._esc(value),t=(en,he)=>esc(card._m(en,he));
  const share=maCommandAvailable(card,"share/generate") && ["track","album","artist","playlist"].includes(entry.media_type||entry.type);
  const dislike=maCommandAvailable(card,"music/favorites/set_item") && ["track","album","artist"].includes(entry.media_type||entry.type);
  const entries=providerActionEntries(card,entry);
  if(!share&&!dislike&&!entries.length)return "";
  const icon=name=>interfaceIconSvg(name)||card._iconSvg(name);
  return `<section class="provider-media-actions"><div class="media-action-grid">${share?`<button type="button" class="queue-action-item" data-provider-share>${icon("share")}<span>${t("Share","שיתוף")}</span></button>`:""}${dislike?`<button type="button" class="queue-action-item" data-provider-dislike>${icon("dislike")}<span>${t("Dislike","לא אהבתי")}</span></button>`:""}${entries.map(action=>`<button type="button" class="queue-action-item" data-provider-action="${esc(action.id)}" data-provider-instance="${esc(action.instance_id)}" title="${esc(action.provider_name)}">${icon("more")}<span dir="auto">${esc(action.label)}</span></button>`).join("")}</div><div data-provider-result role="status" aria-live="polite"></div></section>`;
}

export async function handleProviderAction(card,event) {
  const button=event.target.closest('[data-provider-action],[data-provider-share],[data-provider-dislike]');
  if(!button)return false;
  const entry=card._state.mobileQueueActionEntry,section=button.closest('.provider-media-actions');
  if(!entry||!section||section.dataset.busy)return true;
  const current=()=>section.isConnected && card._state.mobileQueueActionEntry===entry;
  const result=section.querySelector('[data-provider-result]');
  section.dataset.busy="true";button.disabled=true;result.textContent=card._m("Working…","מבצע…");
  try {
    let response,url="";
    if(button.hasAttribute('data-provider-share')) {
      if(!maCommandAvailable(card,"share/generate"))return true;
      response=await card._callEngineMaCommand("share/generate",{uri:entry.uri});url=safeWebUrl(response);
      if(!url)throw new Error(card._m("The provider did not return a usable share link.","הספק לא החזיר קישור שיתוף תקין."));
    } else if(button.hasAttribute('data-provider-dislike')) {
      if(!maCommandAvailable(card,"music/favorites/set_item"))return true;
      const undo=button.dataset.providerDislike==="undo";
      await card._callEngineMaCommand("music/favorites/set_item",{item:entry.uri,favorite:undo?null:false});
      if(!current())return true;
      button.dataset.providerDislike=undo?"":"undo";
      button.querySelector('span').textContent=card._m(undo?"Dislike":"Undo dislike",undo?"לא אהבתי":"ביטול לא אהבתי");
      result.textContent=card._m("Preference saved in MA for this account.","ההעדפה נשמרה ב־MA לחשבון הזה.");return true;
    } else {
      const action=providerActionEntries(card,entry).find(item=>item.id===button.dataset.providerAction && item.instance_id===button.dataset.providerInstance);
      if(!action)return true;
      response=await card._callEngineMaCommand("providers/invoke_menu_action",{instance_id:action.instance_id,action_id:action.id,uri:entry.uri,...(action.requires_player?{player_id:maTargetId(card)}:{})});
      url=safeWebUrl(response?.open_url);
    }
    if(!current())return true;
    result.textContent=typeof response?.message==="string"?response.message:card._m(url?"Link ready":"Action accepted by MA",url?"הקישור מוכן":"הפעולה התקבלה ב־MA");
    if(url){const link=document.createElement("a");link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.className="chip-btn";link.textContent=card._m("Open link","פתיחת הקישור");result.append(link);
      const input=document.createElement("input");input.readOnly=true;input.value=url;input.setAttribute("aria-label",card._m("Share link","קישור שיתוף"));input.onclick=()=>input.select();result.append(input);}
  }catch(error){if(current())result.textContent=card._mediaControlFailureMessage(error);}
  finally{delete section.dataset.busy;button.disabled=false;}
  return true;
}
