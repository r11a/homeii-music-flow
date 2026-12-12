import {maCommandAvailable, maCommandSupports, mediaReference} from "./ma-capabilities.js";
import {playbackSpeedHtml} from "./queue-options.js";

export async function renderListeningProgress(card,body,view) {
  const {t,current,player}=view;
  const queueItem=card._state.maQueueState?.current_item;
  const item=queueItem?.media_item || queueItem || {};
  const uri=item.uri || card._getCurrentMediaUri?.();
  const ref=mediaReference({uri});
  if(!ref || !["audiobook","podcast_episode"].includes(ref.media_type)) {
    body.innerHTML=`<section class="ma-feature-page"><p>${t("Play a podcast episode or audiobook to see chapters, bookmarks and listening speed.","הפעל פרק פודקאסט או ספר שמע להצגת פרקים, סימניות ומהירות האזנה.")}</p></section>`;return;
  }
  const bookmarks=await card._callEngineMaCommand("music/bookmarks",{media_type:ref.media_type,item_id:ref.item_id,provider_instance_id_or_domain:ref.provider});
  if(!current())return;
  const list=Array.isArray(bookmarks)?bookmarks:[];
  const chapters=Array.isArray(item.metadata?.chapters)?item.metadata.chapters:[];
  const providers=card._state.maCapabilities?.providers || [];
  const copies=(item.provider_mappings || []).filter(copy=>copy.available!==false && copy.provider_instance && copy.item_id);
  if(!copies.length && providers.some(provider=>provider.instance_id===ref.provider))copies.push({provider_instance:ref.provider,item_id:ref.item_id});
  const edit=maCommandAvailable(card,"music/set_bookmark") && copies.length>0;
  const time=value=>card._fmtDur?.(Math.max(0,Number(value)||0)) || `${Math.floor(Number(value)||0)}s`;
  body.innerHTML=`<section class="ma-feature-page"><h3 dir="auto">${card._esc(item.name||"")}</h3>${playbackSpeedHtml(card)}${chapters.length?`<h3>${t("Chapters","פרקים")}</h3><div class="ma-feature-grid">${chapters.map((chapter,i)=>`<button class="ma-feature-row" data-chapter="${i}"><strong dir="auto">${card._esc(chapter.name||chapter.title||`${i+1}`)}</strong><span>${card._esc(time(chapter.start))}</span></button>`).join("")}</div>`:""}<h3>${t("Bookmarks","סימניות")}</h3><div class="ma-feature-grid">${list.map((bookmark,i)=>`<div class="ma-feature-row"><button class="chip-btn" data-bookmark-play="${i}">${card._esc(bookmark.name || time(bookmark.start))}</button><span>${card._esc(time(bookmark.start))}</span>${maCommandAvailable(card,"music/remove_bookmark")?`<button class="chip-btn" data-bookmark-remove="${i}">${t("Remove","הסרה")}</button>`:""}</div>`).join("")}</div>${!list.length?`<p>${t("No saved bookmarks for this item.","אין סימניות שמורות לפריט הזה.")}</p>`:""}${edit?`<form class="smart-settings"><label>${t("Bookmark name","שם הסימנייה")}<input name="name" maxlength="120" required></label><button type="submit">${t("Save current position","שמירת המיקום הנוכחי")}</button></form>`:""}<p role="status"></p></section>`;
  const status=body.querySelector('[role="status"]');let busy=false;
  const matches=()=>current() && (card._getCurrentMediaUri?.()||uri)===uri;
  const run=async(button,action)=>{
    if(busy||!matches())return;busy=true;button.disabled=true;
    try{await action();}catch(error){if(current())status.textContent=card._mediaControlFailureMessage(error);}finally{button.disabled=false;busy=false;}
  };
  const playAt=async (start, targetUri=uri)=>{
    if(!maCommandSupports(card,"player_queues/play_media","start_position"))throw new Error(card._m("This server does not support starting at a saved position.","השרת אינו תומך בהתחלה במיקום שמור."));
    const result=await card._playMediaOnPlayer(player,targetUri,ref.media_type,"play",{startPosition:Math.max(0,Number(start)||0),sourceLabel:item.name});
    if(current())status.textContent=card._m(result===false?"Playback was not confirmed.":"Position request accepted.",result===false?"הניגון לא אושר.":"בקשת המיקום התקבלה.");
  };
  body.querySelectorAll('[data-chapter]').forEach(button=>button.onclick=()=>run(button,()=>playAt(chapters[Number(button.dataset.chapter)].start)));
  body.querySelectorAll('[data-bookmark-play]').forEach(button=>button.onclick=()=>run(button,()=>{const bookmark=list[Number(button.dataset.bookmarkPlay)];return playAt(bookmark.start,bookmark.provider_instance&&bookmark.item_id?`${bookmark.provider_instance}://${ref.media_type}/${bookmark.item_id}`:uri);}));
  body.querySelectorAll('[data-bookmark-remove]').forEach(button=>button.onclick=()=>run(button,async()=>{
    const bookmark=list[Number(button.dataset.bookmarkRemove)];
    if(!bookmark.provider_instance || !bookmark.item_id)throw new Error(card._m("The bookmark source is missing.","מקור הסימנייה חסר."));
    await card._callEngineMaCommand("music/remove_bookmark",{media_type:ref.media_type,provider_instance_id:bookmark.provider_instance,provider_item_id:bookmark.item_id,start:bookmark.start});if(matches())await renderListeningProgress(card,body,view);
  }));
  const form=body.querySelector("form");
  if(form && copies.length>1)form.insertAdjacentHTML("afterbegin",`<label>${t("Book copy","עותק הספר")}<select name="copy" required><option value="">${t("Choose a source","בחר מקור")}</option>${copies.map((copy,i)=>`<option value="${i}">${card._esc(providers.find(provider=>provider.instance_id===copy.provider_instance)?.name || copy.provider_instance)}</option>`).join("")}</select></label>`);
  if(form)form.onsubmit=event=>{event.preventDefault();event.stopPropagation();void run(form.querySelector("button"),async()=>{
    if(form.elements.copy?.value==="")return;
    const copy=copies[Number(form.elements.copy?.value || 0)];
    const start=Number(card._getCurrentPosition());if(!Number.isFinite(start))throw new Error(card._m("Playback position is not available yet.","מיקום הניגון עדיין לא זמין."));
    await card._callEngineMaCommand("music/set_bookmark",{media_type:ref.media_type,provider_instance_id:copy.provider_instance,provider_item_id:copy.item_id,start:Math.max(0,start),name:form.elements.name.value.trim()});if(matches())await renderListeningProgress(card,body,view);
  });};
}
