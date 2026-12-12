export async function renderRecommendationShelves(card, body) {
  const token = Symbol("recommendations");body._recommendationRenderToken=token;
  const current=()=>body.isConnected && card._state.menuPage==="recommendations" && body._recommendationRenderToken===token;
  const t=(en,he)=>card._esc(card._m(en,he));
  body.innerHTML=`<section class="recommendation-home"><h2>${t("Made for your listening","המוזיקה שלך, מחדש")}</h2><div data-recommendation-shelves><p role="status">${t("Loading recommendations…","טוען המלצות…")}</p></div></section>`;
  const host=body.querySelector("[data-recommendation-shelves]");
  let shelves=[];
  const expanded=new Set(), fullRows=new Map();
  const key=(folder,index)=>`${folder.provider || ""}:${folder.item_id || folder.uri || index}`;
  const render=()=>{
    if (!current()) return;
    host.replaceChildren();
    if (!shelves.length) {host.textContent=card._m("No recommendations returned by Music Assistant yet.","Music Assistant עדיין לא החזיר המלצות.");return;}
    shelves.forEach((initial,index)=>{
      const id=key(initial,index), folder=fullRows.get(id) || initial;
      const section=document.createElement("section");section.className="recommendation-shelf-section";
      const isExpanded=expanded.has(id);
      const rawItems=Array.isArray(folder.items)?folder.items:(folder.uri && !["folder","recommendation_folder"].includes(folder.media_type)?[folder]:[]);
      const items=rawItems.map(item=>card._normalizeRecommendationEntry(item,item.media_type || "track",folder)).filter(Boolean);
      const visible=isExpanded?items:items.slice(0,8);
      section.innerHTML=`<header><div><h3>${card._esc(folder.name || folder.title || card._m("For you","בשבילך"))}</h3><small>${card._esc(folder.provider_label || folder.provider || "")}</small></div></header><div class="recommendation-shelf">${visible.map(item=>`<button data-media-uri="${card._esc(item.uri)}" data-media-type="${card._esc(item.media_type || "track")}" data-media-name="${card._esc(item.name || "")}" data-media-image="${card._esc(item.image || "")}"><span class="recommendation-art">${item.image ? card._imgHtml(item.image,"",{loading:"lazy",fallbackIcon:"album"}):card._iconSvg("album")}</span><strong>${card._esc(item.name || "")}</strong><span>${card._esc(item.artist || item.provider_label || "")}</span></button>`).join("")}</div>`;
      if (folder.loading || folder.error || folder.deferred || !items.length) {
        const status=document.createElement("p");status.setAttribute("role",folder.error?"alert":"status");
        status.textContent=folder.error || (folder.loading?card._m("Loading this shelf…","טוען את המדף…"):folder.deferred?card._m("Load this provider shelf when ready.","טען את המדף כשנוח לך."):card._m("No items returned for this shelf.","הספק לא החזיר פריטים למדף הזה."));section.append(status);
      }
      if ((folder.provider && folder.item_id) || items.length>8) {
        const button=document.createElement("button");button.type="button";button.className="chip-btn";button.dataset.shelfShowAll=String(index);button.disabled=!!folder.loading;
        button.textContent=card._m(isExpanded?"Show less":folder.error?"Retry":folder.deferred?"Load shelf":"Show all",isExpanded?"הצג פחות":folder.error?"נסה שוב":folder.deferred?"טען מדף":"הצג הכול");
        button.onclick=async event=>{
          event.preventDefault();event.stopPropagation();if (!current() || button.disabled) return;
          if (isExpanded) {expanded.delete(id);render();return;}
          if (folder.provider && folder.item_id && !folder.fullLoaded) {
            fullRows.set(id,{...folder,loading:true,error:"",deferred:false});render();
            try {
              const raw=await card._callEngineMaCommand("music/recommendations/items",{provider:folder.provider,item_id:folder.item_id});
              if (!current()) return;
              fullRows.set(id,{...folder,items:card._recommendationFolderItems(raw?.response ?? raw?.result ?? raw),loading:false,error:"",deferred:false,fullLoaded:true});
            } catch(error) {
              if (!current()) return;fullRows.set(id,{...folder,loading:false,error:error.message || String(error)});render();return;
            }
          }
          expanded.add(id);render();
        };
        section.querySelector("header").append(button);
      }
      host.append(section);
    });
    card._observeImages?.();
  };
  try {
    const result=await card._loadRecommendationFolders({lazy:true,isCurrent:current,onUpdate:value=>{if(current()){shelves=[...value];render();}}});
    if (current()) {shelves=result;card._state.mobileRecommendationShelves=result;render();}
  } catch(error) {if(current()) host.innerHTML=`<p role="alert">${card._esc(card._mediaControlFailureMessage(error))}</p>`;}
}
