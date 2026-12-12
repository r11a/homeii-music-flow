import { maCommandAvailable, maCommandSupports, mediaReference } from "./ma-capabilities.js";

export function playlistImportPreview(data) {
  const text=String(data || "").replace(/^\uFEFF/,"");
  if (!text.trim() || text.length>5000000) throw new Error("Choose a non-empty M3U playlist smaller than 5 MB.");
  if (/#EXT-X-(TARGETDURATION|STREAM-INF|MEDIA-SEQUENCE)/i.test(text)) throw new Error("A streaming manifest is not an importable music playlist.");
  const items=[];let name="",title="";
  for (const raw of text.split(/\r?\n/)) {
    const line=raw.trim();if(!line)continue;
    if(line.startsWith("#PLAYLIST:"))title=line.slice(10).trim();
    else if(line.startsWith("#EXTINF:"))name=line.slice(line.indexOf(",")+1).trim();
    else if(!line.startsWith("#")){items.push({name:name || line,uri:line});name="";}
  }
  if(!items.length)throw new Error("No playlist entries were found.");
  return {title,items};
}

function previewHtml(card, preview) {
  return `<p>${card._esc(preview.title || "")} · ${preview.items.length} ${card._esc(card._m("items","פריטים"))}</p><ol>${preview.items.slice(0,20).map(item=>`<li>${card._esc(item.name)}</li>`).join("")}</ol>${preview.items.length>20?`<p>${card._esc(card._m("Preview shows the first 20; the complete playlist will be processed.","מוצגים 20 הפריטים הראשונים; הפלייליסט המלא יעובד."))}</p>`:""}`;
}

export async function mountPlaylistTaskReport(card, host, result) {
  const task=result?.result || result?.response || result;
  if(!task?.task_id)return;
  const panel=document.createElement("div");panel.className="playlist-task-report";
  const status=document.createElement("p");status.setAttribute("role","status");
  const report=document.createElement("pre");report.style.whiteSpace="pre-wrap";
  const refresh=document.createElement("button");refresh.type="button";refresh.className="chip-btn";refresh.textContent=card._m("Refresh task report","רענון דוח המשימה");
  panel.append(status,report,refresh);host.append(panel);
  const page=card._state.menuPage;
  const current=()=>panel.isConnected && card._state.menuPage===page;
  const display=value=>{
    const state=String(value.status || "pending");
    const label=({success:card._m("Completed","הושלם"),partial_success:card._m("Completed with issues","הושלם עם בעיות"),failed:card._m("Failed","נכשל"),cancelled:card._m("Cancelled","בוטל"),running:card._m("Running","בביצוע"),pending:card._m("Accepted; waiting for completion","התקבל; ממתין לסיום"),idle:card._m("Accepted; waiting to start","התקבל; ממתין להתחלה")})[state] || state;
    status.textContent=[label,value.progress_text,value.last_error].filter(Boolean).join(" · ");
    // Provider reports are data, including any markup or instructions they contain.
    report.textContent=String(value.report || (value.failure_count?`${value.failure_count} ${card._m("items reported issues. No detailed report was returned.","פריטים דווחו עם בעיות. לא הוחזר דוח מפורט.")}`:""));
    return ["success","partial_success","failed","cancelled"].includes(state);
  };
  display(task);
  if (!maCommandAvailable(card,"tasks/get")) {refresh.remove();status.textContent+=` · ${card._m("Task reports are unavailable for this Music Assistant role.","דוחות משימות אינם זמינים לתפקיד Music Assistant הזה.")}`;return;}
  let busy=false,remaining=60,timer;
  const read=async(auto=false)=>{
    if(!current()||busy)return;
    clearTimeout(timer);busy=true;refresh.disabled=true;
    try {
      const response=await card._callEngineMaCommand("tasks/get",{task_id:task.task_id});
      if(!current())return;
      const done=display(response?.result || response?.response || response);
      if(!done && remaining-- >0 && document.visibilityState!=="hidden") timer=setTimeout(()=>{if(current())void read(true);},2000);
    }catch(error){if(current())status.textContent=error.message || String(error);}
    finally{busy=false;refresh.disabled=false;}
  };
  refresh.onclick=event=>{event.stopPropagation();remaining=60;void read();};
  await read();
}

export function mountPlaylistImport(card, body) {
  if(!maCommandAvailable(card,"music/playlists/import_playlist"))return;
  const sameRecording=maCommandSupports(card,"music/playlists/import_playlist","match_policy");
  const description=sameRecording
    ? card._m("Matches use the same recording. Unavailable items and substitutions are reported by Music Assistant.","ההתאמה משתמשת באותה הקלטה. Music Assistant מדווח על פריטים חסרים והחלפות.")
    : card._m("Imports the original track links without replacing unavailable tracks.","מייבא את הקישורים המקוריים לשירים, ללא החלפה של שירים לא זמינים.");
  const panel=document.createElement("details");panel.className="playlist-editor playlist-import";
  const t=(en,he)=>card._esc(card._m(en,he));
  panel.innerHTML=`<summary>${t("Import a playlist into Music Assistant","ייבוא פלייליסט אל Music Assistant")}</summary><label>${t("M3U / M3U8 file","קובץ M3U / M3U8")}<input type="file" accept=".m3u,.m3u8,audio/x-mpegurl"></label><label>${t("Or paste M3U content","או הדבק תוכן M3U")}<textarea rows="5"></textarea></label><p>${card._esc(description)}</p><button type="button" class="chip-btn" data-import-preview>${t("Preview import","תצוגה מקדימה לייבוא")}</button><div data-import-preview-body></div><p role="status"></p>`;
  body.append(panel);const input=panel.querySelector("textarea"),file=panel.querySelector('[type="file"]'),preview=panel.querySelector("[data-import-preview-body]"),status=panel.querySelector('[role="status"]');
  const page=card._state.menuPage;const current=()=>panel.isConnected && card._state.menuPage===page;
  let prepared="",pending=false;
  input.oninput=()=>{prepared="";preview.replaceChildren();};
  file.onchange=async()=>{const selected=file.files?.[0];if(!selected)return;if(selected.size>5000000){status.textContent=card._m("Maximum file size is 5 MB.","גודל קובץ מרבי הוא 5 MB.");return;}const value=await selected.text();if(current()){input.value=value;input.oninput();}};
  panel.querySelector("[data-import-preview]").onclick=event=>{
    event.stopPropagation();if(pending)return;
    try {
      const result=playlistImportPreview(input.value);prepared=input.value;status.textContent="";preview.innerHTML=previewHtml(card,result);
      const confirm=document.createElement("button");confirm.type="button";confirm.className="chip-btn";confirm.dataset.importConfirm="";confirm.textContent=card._m("Create playlist in Music Assistant","יצירת הפלייליסט ב־Music Assistant");preview.append(confirm);
      confirm.onclick=async click=>{
        click.stopPropagation();if(pending||!current()||prepared!==input.value)return;
        pending=true;confirm.disabled=true;input.disabled=true;file.disabled=true;
        try {
          const response=await card._callEngineMaCommand("music/playlists/import_playlist",{m3u_data:prepared,...(sameRecording?{match_policy:"same_recording"}:maCommandSupports(card,"music/playlists/import_playlist","library_matching")?{library_matching:false}:{})});if(!current())return;
          const playlist=response?.result || response?.response || response;
          status.textContent=sameRecording?card._m("Playlist created. Matching and availability checks may still be running.","הפלייליסט נוצר. בדיקות התאמה וזמינות עשויות עדיין לפעול."):card._m("Playlist created using the original track links.","הפלייליסט נוצר עם הקישורים המקוריים לשירים.");
          if(sameRecording && maCommandAvailable(card,"tasks/list")) {
            const reports=document.createElement("button");reports.type="button";reports.className="chip-btn";reports.textContent=card._m("View import matching report","הצגת דוח התאמות הייבוא");panel.append(reports);
            reports.onclick=async e=>{e.stopPropagation();reports.disabled=true;try{const raw=await card._callEngineMaCommand("tasks/list",{});const tasks=Array.isArray(raw)?raw:raw?.items || [];const task=tasks.find(item=>item.metadata?.task_domain==="playlist_import_matching" && String(item.metadata?.playlist_id)===String(playlist.item_id));if(!current())return;if(task){panel.querySelector(".playlist-task-report")?.remove();await mountPlaylistTaskReport(card,panel,task);}else status.textContent=card._m("No matching task has been published yet. Retry shortly.","עדיין לא פורסמה משימת התאמות. נסה שוב בקרוב.");}catch(error){status.textContent=error.message || String(error);}finally{reports.disabled=false;}};
            reports.click();
          }
        }catch(error){if(current()){status.textContent=error.message || String(error);pending=false;confirm.disabled=false;input.disabled=false;file.disabled=false;}}
      };
    }catch(error){prepared="";preview.replaceChildren();status.textContent=error.message || String(error);}
  };
}

export function mountPlaylistMigration(card,host,playlist) {
  if(!maCommandAvailable(card,"music/playlists/migrate_playlist") || !maCommandAvailable(card,"music/playlists/export_playlist") || playlist.is_dynamic)return;
  const reference=mediaReference(playlist);if(reference?.provider!=="library")return;
  const providers=(card._state.maCapabilities?.providers || []).filter(provider=>provider.available===true && provider.supported_features?.includes("playlist_tracks_edit") && provider.supported_features.some(feature=>["playlist_create","playlist_create_tracks"].includes(feature)));
  const panel=document.createElement("details");panel.className="playlist-migration";
  const t=(en,he)=>card._esc(card._m(en,he));
  panel.innerHTML=`<summary>${t("Copy to another music service","העתקה לשירות מוזיקה אחר")}</summary><label>${t("Destination","יעד")}<select>${providers.map((provider,index)=>`<option value="${index}">${card._esc(provider.name || provider.instance_id)}</option>`).join("")}</select></label><label>${t("New playlist name","שם הפלייליסט החדש")}<input maxlength="120" value="${card._esc(playlist.name || "")}"></label><p>${t("Creates a new playlist using the same recording when available. Music Assistant reports substitutions, missing tracks and provider limits.","יוצר פלייליסט חדש עם אותה הקלטה כשזמינה. Music Assistant מדווח על החלפות, שירים חסרים ומגבלות ספק.")}</p><button type="button" class="chip-btn" data-migration-preview ${providers.length?"":"disabled"}>${t("Preview complete playlist","תצוגה מקדימה של הפלייליסט המלא")}</button><div data-migration-preview-body></div><p role="status"></p>`;
  host.append(panel);const status=panel.querySelector('[role="status"]'),preview=panel.querySelector("[data-migration-preview-body]"),select=panel.querySelector("select"),name=panel.querySelector("input"),button=panel.querySelector("[data-migration-preview]");
  const page=card._state.menuPage,current=()=>panel.isConnected && card._state.menuPage===page;
  let generation=0;
  select.onchange=name.oninput=()=>{generation++;preview.replaceChildren();};
  button.onclick=async event=>{
    event.stopPropagation();if(button.disabled)return;button.disabled=true;const revision=++generation;
    try {
      const raw=await card._callEngineMaCommand("music/playlists/export_playlist",{db_playlist_id:reference.item_id});if(!current()||revision!==generation)return;
      const data=typeof raw==="string"?raw:raw?.result || raw?.response;
      preview.innerHTML=previewHtml(card,playlistImportPreview(data));
      const provider=providers[Number(select.value)],newName=name.value.trim();
      if(!provider||!newName)throw new Error(card._m("Enter a playlist name and choose a destination.","הזן שם פלייליסט ובחר יעד."));
      const destination=document.createElement("p");destination.textContent=`${playlist.name} → ${newName} · ${provider.name}`;preview.append(destination);
      const confirm=document.createElement("button");confirm.type="button";confirm.className="chip-btn";confirm.dataset.migrationConfirm="";confirm.textContent=card._m("Create copy at destination","יצירת עותק ביעד");preview.append(confirm);
      confirm.onclick=async click=>{
        click.stopPropagation();if(confirm.disabled||revision!==generation||!current())return;confirm.disabled=true;button.disabled=true;select.disabled=true;name.disabled=true;
        try{const task=await card._callEngineMaCommand("music/playlists/migrate_playlist",{db_playlist_id:reference.item_id,destination_provider:provider.instance_id,name:newName,match_policy:"same_recording"});if(current()){status.textContent=card._m("Migration accepted by Music Assistant.","Music Assistant קיבל את בקשת ההעברה.");await mountPlaylistTaskReport(card,panel,task);}}
        catch(error){if(current()){status.textContent=error.message || String(error);confirm.disabled=false;select.disabled=false;name.disabled=false;button.disabled=false;}}
      };
    }catch(error){if(current())status.textContent=error.message || String(error);}
    finally{if(current())button.disabled=false;}
  };
}
