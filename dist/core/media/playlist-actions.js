import { maCommandAvailable, maCommandSupports, maTargetId, mediaReference } from "./ma-capabilities.js";
import { invalidateDetailPages, loadDetailPage } from "./library-detail.js";
import { mountPlaylistImport, mountPlaylistMigration, mountPlaylistTaskReport } from "./playlist-transfers.js";
export { mountPlaylistImport, mountPlaylistMigration, mountPlaylistTaskReport, playlistImportPreview } from "./playlist-transfers.js";

function libraryPlaylistId(playlist) {
  const reference=mediaReference(playlist);
  return reference?.provider==="library" ? reference.item_id : playlist.provider==="library" ? String(playlist.item_id || "") : "";
}

export function playlistCapabilities(card, playlist) {
  const id=libraryPlaylistId(playlist);
  const mappings=playlist.provider_mappings || [];
  const providers=card._state.maCapabilities?.providers || [];
  const provider=providers.find(candidate=>mappings.some(mapping=>mapping.provider_instance===candidate.instance_id || (!mapping.provider_instance && mapping.provider_domain===candidate.domain)));
  const features=provider?.supported_features || [];
  const editable=!!id && playlist.is_editable===true && !playlist.is_dynamic;
  const providerEditable=provider ? provider.available!==false && features.includes("playlist_tracks_edit") : card._state.maCapabilities?.discovery?.providers!==true;
  return {id,provider,add:editable && providerEditable && maCommandAvailable(card,"music/playlists/add_playlist_tracks",{allowUnknown:true}),
    remove:editable && provider?.available!==false && features.includes("playlist_tracks_edit") && maCommandSupports(card,"music/playlists/remove_playlist_tracks","uris"),
    move:editable && providerEditable && features.includes("playlist_tracks_move") && maCommandSupports(card,"music/playlists/move_playlist_tracks","uris")};
}

export async function mutatePlaylist(card, playlist, {action, tracks, toPosition}) {
  const capabilities=playlistCapabilities(card,playlist);
  if (!capabilities[action]) throw new Error(card._m("This playlist action is not supported or permitted.","פעולת הפלייליסט אינה נתמכת או אינה מותרת."));
  if (playlist.mutationPending) throw new Error(card._m("A playlist update is already pending.","עדכון פלייליסט כבר ממתין."));
  if (!tracks?.length || tracks.some(track=>!track.uri || !Number.isInteger(track.position) || track.position<1)) throw new Error(card._m("Reload the playlist: authoritative track positions are missing.","טען מחדש את הפלייליסט: חסרים מיקומים מאומתים."));
  const positions=tracks.map(track=>track.position),uris=tracks.map(track=>track.uri);
  if (new Set(positions).size!==positions.length) throw new Error("Duplicate playlist positions are not valid.");
  if (action==="move" && toPosition!=null && (!Number.isInteger(toPosition) || toPosition<1)) throw new Error("Playlist positions start at 1.");
  playlist.mutationPending=true;
  try {
    const result=await card._callEngineMaCommand(action==="move"?"music/playlists/move_playlist_tracks":"music/playlists/remove_playlist_tracks",{
      db_playlist_id:capabilities.id,...(action==="move"?{positions,...(toPosition!=null?{to_position:toPosition}:{})}:{positions_to_remove:positions}),uris,
    });
    invalidateDetailPages(card,playlist);
    return result;
  } finally {playlist.mutationPending=false;}
}

export async function saveQueueToPlaylist(card, playlist) {
  const capabilities=playlistCapabilities(card,playlist);
  if (!capabilities.add || !maCommandAvailable(card,"player_queues/add_to_playlist")) throw new Error(card._m("Saving this queue to the playlist is unavailable.","שמירת התור לפלייליסט אינה זמינה."));
  const queue_id=card._state.maQueueState?.queue_id || maTargetId(card);
  if (!queue_id) throw new Error(card._m("Select a Music Assistant player first.","בחר תחילה נגן Music Assistant."));
  return card._callEngineMaCommand("player_queues/add_to_playlist",{queue_id,db_playlist_id:capabilities.id});
}

async function editableProviderPlaylists(card) {
  const playlists=[];
  for (let offset=0;;offset+=500) {
    const result=await card._callEngineMaCommand("music/playlists/library_items",{limit:500,offset,summary:false});
    const batch=Array.isArray(result)?result:result?.items || [];
    playlists.push(...batch.filter(item=>playlistCapabilities(card,item).add));
    if (batch.length<500) return playlists;
  }
}

export function mountQueuePlaylistSave(card,body) {
  const create = maCommandAvailable(card,"player_queues/save_as_playlist");
  const append = maCommandAvailable(card,"player_queues/add_to_playlist");
  if (!create && !append) return;
  const panel=document.createElement("details");panel.className="playlist-editor";
  const summary=document.createElement("summary");summary.textContent=card._m("Save queue to a playlist","שמירת התור לפלייליסט");panel.append(summary);
  const content=document.createElement("div");panel.append(content);
  const header=body.querySelector(".queue-page-head");
  if (header) {
    // Keep the save action in the toolbar. The form expands below the whole row.
    const trigger=document.createElement("button");
    trigger.type="button";
    trigger.className="queue-head-transfer-btn queue-save-toggle";
    trigger.setAttribute("aria-label", summary.textContent);
    trigger.title=summary.textContent;
    trigger.innerHTML=card._iconSvg("playlist_add");
    const sync=()=>{
      trigger.setAttribute("aria-expanded", String(panel.open));
      panel.hidden=!panel.open;
    };
    trigger.onclick=()=>{panel.open=!panel.open;sync();};
    panel.addEventListener("toggle",sync);
    summary.hidden=true;
    header.querySelector(".queue-page-head-actions").prepend(trigger);
    header.after(panel);
    sync();
  } else body.prepend(panel);
  let loaded=false;
  if (create) {
    const form=document.createElement("form");
    const name=document.createElement("input");
    name.type="text"; name.required=true; name.maxLength=120;
    name.placeholder=card._m("New MA playlist","פלייליסט חדש ב־MA");
    name.setAttribute("aria-label",name.placeholder);
    const button=document.createElement("button");
    button.type="submit"; button.className="chip-btn";
    button.textContent=card._m("Save entire queue","שמירת כל התור");
    const state=document.createElement("p"); state.setAttribute("role","status");
    form.append(name,button,state);panel.insertBefore(form,content);
    const player=card._state.selectedPlayer;
    const queueId=card._state.maQueueState?.queue_id || maTargetId(card);
    button.disabled=!queueId;
    form.onsubmit=async event=>{
      event.preventDefault(); event.stopPropagation();
      if(button.disabled || !name.value.trim()) return;
      if(player!==card._state.selectedPlayer || queueId!==(card._state.maQueueState?.queue_id || maTargetId(card))) {
        state.textContent=card._m("Player changed. Reopen the queue.","הנגן התחלף. פתחו את התור מחדש."); return;
      }
      button.disabled=name.disabled=true;
      state.textContent=card._m("Saving…","שומר…");
      try {
        const result=await card._callEngineMaCommand("player_queues/save_as_playlist",{queue_id:queueId,name:name.value.trim()});
        state.textContent=card._m("Music Assistant accepted the playlist update.","Music Assistant קיבל את עדכון הפלייליסט.");
        if(form.isConnected) mountPlaylistTaskReport(card,form,result);
      } catch(error) { state.textContent=card._mediaControlFailureMessage(error);button.disabled=name.disabled=false; }
    };
  }
  if (!append) return;
  panel.ontoggle=async()=>{
    if (!panel.open || loaded) return;loaded=true;content.textContent=card._m("Loading editable playlists…","טוען פלייליסטים שניתן לערוך…");
    try {
      const playlists=await editableProviderPlaylists(card);if (!panel.isConnected) return;
      const select=document.createElement("select");select.setAttribute("aria-label",card._m("Destination playlist","פלייליסט יעד"));
      playlists.forEach((playlist,index)=>{const option=document.createElement("option");option.value=String(index);option.textContent=playlist.name;select.append(option);});
      const save=document.createElement("button");save.type="button";save.className="chip-btn";save.textContent=card._m("Add the entire queue","הוספת התור המלא");save.disabled=!playlists.length;
      const status=document.createElement("p");status.setAttribute("role","status");status.textContent=playlists.length?card._m("Uses the complete queue held by Music Assistant.","משתמש בתור המלא שנמצא ב־Music Assistant."):card._m("No editable provider playlists are available.","אין פלייליסטים זמינים לעריכה אצל הספקים.");
      content.replaceChildren(select,save,status);
      save.onclick=async event=>{event.stopPropagation();if(save.disabled)return;save.disabled=true;select.disabled=true;
        try {const result=await saveQueueToPlaylist(card,playlists[Number(select.value)]);status.textContent=card._m("Music Assistant accepted the playlist update.","Music Assistant קיבל את עדכון הפלייליסט.");mountPlaylistTaskReport(card,content,result);}
        catch(error){status.textContent=error.message || String(error);save.disabled=false;select.disabled=false;}
      };
    } catch(error){content.textContent=error.message || String(error);loaded=false;}
  };
}

export async function mountPlaylistEditor(card, host, detail) {
  host.querySelector(".playlist-editor")?.remove();
  const panel=document.createElement("section");panel.className="playlist-editor";host.append(panel);
  const current=()=>panel.isConnected && card._state.mobileLibraryDetail===detail;
  panel.textContent=card._m("Checking playlist permissions…","בודק הרשאות לפלייליסט…");
  const raw=await card._callEngineMaCommand("music/item_by_uri",{uri:detail.uri});if(!current())return;
  const playlist={...detail,...(raw?.result || raw?.response || raw),tracks:detail.tracks};
  const capabilities=playlistCapabilities(card,playlist);
  const t=(en,he)=>card._esc(card._m(en,he));
  panel.innerHTML=`<h3>${t("Edit at the provider","עריכה אצל הספק")}</h3><p>${card._esc(capabilities.provider?.name || "")}</p><p role="status"></p>`;
  const status=panel.querySelector('[role="status"]');
  if (!capabilities.remove && !capabilities.move) status.textContent=card._m("This provider or your Music Assistant role does not permit playlist editing.","הספק או התפקיד שלך ב־Music Assistant אינם מאפשרים עריכת פלייליסט.");
  else {
    const form=document.createElement("form");form.innerHTML=`<fieldset><legend>${t("Select tracks from the loaded pages","בחירת שירים מהעמודים שנטענו")}</legend>${(detail.tracks || []).map((track,index)=>`<label><input type="checkbox" name="track" value="${index}" ${Number.isInteger(track.position)&&track.position>0?"":"disabled"}><span>${card._esc(`${track.position || "—"}. ${track.name || ""}`)}</span></label>`).join("")}</fieldset><div class="library-detail-controls">${capabilities.remove?`<button type="submit" name="action" value="remove" class="chip-btn">${t("Remove selected","הסרת הנבחרים")}</button>`:""}${capabilities.move?`<label>${t("Move block to position","העברת בלוק למיקום")}<input type="number" name="position" min="1" placeholder="${t("End","סוף")}"></label><button type="submit" name="action" value="move" class="chip-btn">${t("Move selected","העברת הנבחרים")}</button>`:""}</div>`;
    panel.append(form);let pending=false;
    form.onsubmit=async event=>{
      event.preventDefault();event.stopPropagation();if(pending||!current())return;
      const tracks=[...form.querySelectorAll('[name="track"]:checked')].map(input=>detail.tracks[Number(input.value)]);
      if(!tracks.length){status.textContent=card._m("Select at least one track.","בחר לפחות שיר אחד.");return;}
      const action=event.submitter?.value || "remove", position=form.elements.position?.value;
      pending=true;form.querySelectorAll("button,input").forEach(control=>control.disabled=true);status.textContent=card._m("Sending playlist update…","שולח עדכון לפלייליסט…");
      try {
        const result=await mutatePlaylist(card,playlist,{action,tracks,toPosition:position?Number(position):null});
        if(!current())return;
        status.textContent=card._m("Music Assistant accepted the update. Refresh after it finishes.","Music Assistant קיבל את העדכון. רענן לאחר שיסתיים.");mountPlaylistTaskReport(card,panel,result);
      } catch(error){status.textContent=error.message || String(error);pending=false;form.querySelectorAll("button,input").forEach(control=>control.disabled=false);}
    };
  }
  const refresh=document.createElement("button");refresh.type="button";refresh.className="chip-btn";refresh.textContent=card._m("Refresh playlist","רענון הפלייליסט");panel.append(refresh);
  refresh.onclick=async event=>{event.stopPropagation();refresh.disabled=true;try {invalidateDetailPages(card,detail);const page=await loadDetailPage(card,{...detail,trackPage:null},0,{force:true});if(current()){detail.tracks=page.items;detail.trackPage={...page,items:undefined};await card._renderMobileMenu();}}catch(error){status.textContent=error.message || String(error);refresh.disabled=false;}};
  mountPlaylistMigration(card,panel,playlist);
}

export async function renderSavedPlaylists(card, body, entry = null) {
  const page = card._state.menuPage;
  const current = () => body.isConnected && card._state.menuPage === page && (!entry || card._state.mobileQueueActionEntry === entry);
  const t = (en, he) => card._esc(card._m(en,he));
  body.innerHTML = `<p role="status">${t("Loading saved playlists…","טוען רשימות שמורות…")}</p>`;
  const lists = await card._homeiiEngineCommand("playlists", {action:"list"});
  if (!current()) return;
  if (!entry) await card._ensureQueueSnapshot(true, {full:true});
  if (!current()) return;
  const items = entry ? [] : card._getNowPlayingQueueItems();
  const uris = entry ? [entry.uri] : items.map(item => card._getQueueItemUri(item)).filter(Boolean);
  const curated = items.filter(item => item.added_by_autoplay !== true).map(item => card._getQueueItemUri(item)).filter(Boolean);
  body.innerHTML = `<section class="smart-settings"><h2>${t("Engine playlists","רשימות במנוע")}</h2><p>${t("Saved in Home Assistant and available across your devices.","נשמרות ב־Home Assistant וזמינות בכל המכשירים שלך.")}</p><form data-saved-playlist-form>${!entry && curated.length < uris.length && curated.length ? `<label><input type="checkbox" name="curated"> ${t("Exclude autoplay picks","ללא שירים שנוספו אוטומטית")}</label>` : ""}<label>${t("Playlist name","שם הרשימה")}<input name="name" maxlength="120" required></label><button type="submit" ${uris.length ? "" : "disabled"}>${t(entry ? "Save this item as a playlist" : "Save current queue",entry ? "שמירת הפריט כרשימה" : "שמירת התור הנוכחי")}</button></form><p role="status"></p><div class="smart-hub-grid">${lists.map((list,index)=>`<button data-saved-playlist="${index}"><span>${card._esc(list.name)}</span><small>${list.uris.length} ${t("items","פריטים")}</small></button>`).join("")}</div></section>`;
  const status = body.querySelector('[role="status"]');
  let pending = false;
  const run = async action => {
    if (pending || !current()) return;
    pending = true; const controls = [...body.querySelectorAll("button")];
    const previous = controls.map(button=>button.disabled); controls.forEach(button=>button.disabled=true);
    status.textContent=card._m("Saving…","שומר…");
    try { await action(); }
    catch(error) { status.textContent=card._mediaControlFailureMessage(error); }
    finally { pending=false;controls.forEach((button,index)=>button.disabled=previous[index]); }
  };
  body.querySelector("form").onsubmit = event => {
    event.preventDefault(); event.stopPropagation();
    const name = event.target.elements.name.value.trim(); if (!name || !uris.length) return;
    const selected = event.target.elements.curated?.checked ? curated : uris;
    void run(async()=>{await card._homeiiEngineCommand("playlists",{action:"save",name,uris:selected});if (current()) await renderSavedPlaylists(card,body,entry);});
  };
  body.querySelectorAll("[data-saved-playlist]").forEach(button=>button.onclick=()=>run(async()=>{
    const list=lists[Number(button.dataset.savedPlaylist)];
    if (entry) {
      await card._homeiiEngineCommand("playlists",{action:"save",playlist_id:list.id,name:list.name,uris:[...list.uris,entry.uri]});
      status.textContent=card._m("Added to playlist","נוסף לרשימה");
    } else {
      status.textContent=card._m("Starting playback…","מתחיל ניגון…");
      await card._homeiiEngineCommand("playlists",{action:"play",playlist_id:list.id});
      status.textContent=card._m("Playback request accepted","בקשת הניגון התקבלה");
    }
  }));
  if (!entry) body.querySelectorAll("[data-saved-playlist]").forEach(button=>{
    const list=lists[Number(button.dataset.savedPlaylist)];
    const row=document.createElement("div"); row.className="saved-playlist-row";
    button.replaceWith(row);row.append(button);
    const remove=document.createElement("button");remove.type="button";
    remove.textContent=card._m("Delete","מחיקה");remove.setAttribute("aria-label",`${card._m("Delete","מחיקה")} ${list.name}`);
    remove.onclick=()=>{
      if (remove.dataset.confirm !== "yes") { remove.dataset.confirm="yes";remove.textContent=card._m("Confirm delete","אישור מחיקה");return; }
      return run(async()=>{await card._homeiiEngineCommand("playlists",{action:"delete",playlist_id:list.id});if (current()) await renderSavedPlaylists(card,body);});
    };
    row.append(remove);
  });
  if (!entry) mountPlaylistImport(card,body);
}

export async function openPlaylistDestination(card, entry) {
  const layout = card.$("mobileQueueActionSheet")?.querySelector(".media-action-layout");
  if (!layout) return;
  layout.innerHTML = `<p role="status">${card._esc(card._m("Loading editable playlists…","טוען פלייליסטים שניתן לערוך…"))}</p>`;
  const playlists = [];
  for (let offset = 0; ; offset += 500) {
    const result = await card._callEngineMaCommand("music/playlists/library_items", { limit:500, offset, summary:false });
    if (!layout.isConnected || card._state.mobileQueueActionEntry !== entry) return;
    const batch = Array.isArray(result) ? result : result?.items || [];
    // This existing action also works with older Engine snapshots. MA's library
    // metadata remains authoritative when provider discovery was unavailable.
    playlists.push(...batch.filter(item=>playlistCapabilities(card,{provider:"library",...item}).add));
    if (batch.length < 500) break;
  }
  layout.innerHTML = `<h3>${card._esc(card._m("Add to playlist","הוספה לפלייליסט"))}</h3><p>${card._esc(entry.name || "")}</p>
    <select aria-label="${card._esc(card._m("Playlist","פלייליסט"))}" class="playlist-destination">${playlists.map((item,index)=>`<option value="${index}">${card._esc(item.name)}</option>`).join("")}</select>
    <p role="status">${playlists.length ? "" : card._esc(card._m("No editable playlists found in the MA library.","לא נמצאו בספריית MA פלייליסטים שניתן לערוך."))}</p>
    <button type="button" class="queue-action-item" data-playlist-save ${playlists.length ? "" : "disabled"}>${card._esc(card._m("Add","הוסף"))}</button>
    <button type="button" class="queue-action-item" data-playlist-back>${card._esc(card._m("Back","חזרה"))}</button>`;
  layout.querySelector("[data-playlist-back]").onclick = ()=>card._openMobileMediaActionMenu(entry);
  if (card._state.engineCapabilities?.saved_playlists) {
    const button=document.createElement("button");button.className="queue-action-item";
    button.textContent=card._m("Save in Engine","שמירה במנוע");
    button.onclick=()=>renderSavedPlaylists(card,layout,entry).catch(error=>card._toastError(card._mediaControlFailureMessage(error)));
    layout.append(button);
  }
  let saving = false;
  layout.querySelector("[data-playlist-save]").onclick = async () => {
    const playlist = playlists[Number(layout.querySelector("select").value)];
    if (saving || !layout.isConnected || !playlist || card._state.mobileQueueActionEntry !== entry) return;
    saving = true;
    const controls = layout.querySelectorAll("button,select"); controls.forEach(button=>{button.disabled=true;});
    try {
      await card._callEngineMaCommand("music/playlists/add_playlist_tracks", { db_playlist_id:playlist.item_id, uris:[entry.uri] });
      layout.querySelector('[role="status"]').textContent = card._m("Music Assistant accepted the playlist update.","Music Assistant קיבל את הבקשה לעדכון הפלייליסט.");
      layout.querySelector("[data-playlist-back]").disabled=false;
    } catch (error) { saving = false; controls.forEach(button=>{button.disabled=false;}); card._toastError(card._mediaControlFailureMessage(error)); }
  };
}
