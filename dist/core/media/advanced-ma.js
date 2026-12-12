import {maCommandAvailable, maCommandSupports, maTargetId} from "./ma-capabilities.js";
import {renderMaAssistant} from "./ma-assistant.js";
import {renderListeningProgress} from "./listening-progress.js";
import {renderSmartMixes} from "./smart-mixes.js";
export {smartMixRules} from "./smart-mixes.js";

const pages = {
  smart_mixes:["Live Mix","מיקס חי","shuffle","smart_playlists/list"],
  live_sources:["Live sources","מקורות חיים","radio","music/live_sources"],
  listening_progress:["Continue listening","המשך האזנה","bookmark","music/bookmarks"],
  ma_assistant:["Assist & MCP","Assist ו־MCP","mic",null],
};
export function advancedMaEntries(card) {
  return Object.entries(pages).filter(([,v])=>v[3] ? maCommandAvailable(card,v[3]) : card._state.maCapabilities?.features?.mcp === true)
    .map(([id,[en,he,icon]])=>[id,icon,en,he]);
}
export function advancedMaHeading(card,page) { const v=pages[page];return v ? [card._m(v[0],v[1]),v[2]] : null; }

function viewContext(card,body,page) {
  const player=card._state.selectedPlayer;
  const generation=Symbol(page);body._homeiiMaView=generation;
  return {
    player, t:(en,he)=>card._esc(card._m(en,he)),
    current:()=>body.isConnected && body._homeiiMaView===generation && card._state.menuPage===page && card._state.selectedPlayer===player,
    error:error=>card._esc(card._mediaControlFailureMessage(error)),
  };
}
export async function renderAdvancedMa(card,body,page) {
  const view=viewContext(card,body,page), command=pages[page]?.[3];
  if (command && !maCommandAvailable(card,command) || page === "ma_assistant" && card._state.maCapabilities?.features?.mcp !== true) {
    body.innerHTML=`<p class="state-box" role="status">${view.t("This server or account does not currently provide this feature.","התכונה אינה זמינה כרגע בשרת או בחשבון הזה.")}</p>`;return;
  }
  body.innerHTML=`<p class="state-box" role="status">${view.t("Loading…","טוען…")}</p>`;
  try {
    if(page==="smart_mixes") await renderSmartMixes(card,body,view);
    else if(page==="live_sources") await renderLiveSources(card,body,view);
    else if(page==="ma_assistant") await renderMaAssistant(card,body,view);
    else if(page==="listening_progress") await renderListeningProgress(card,body,view);
  } catch(error) {if(view.current())body.innerHTML=`<p class="state-box" role="alert">${view.error(error)}</p>`;}
}

async function renderLiveSources(card,body,view) {
  const {t,current,player}=view, native=maTargetId(card);
  const raw=await card._callEngineMaCommand("music/live_sources",native?{player_id:native}:{});
  if(!current())return;
  const sources=Array.isArray(raw)?raw:[];
  body.innerHTML=`<section class="ma-feature-page"><p class="ma-feature-note">${t("Live sources reported by Music Assistant. Available inputs and stations depend on your players and providers.","מקורות חיים שמדווחים על ידי Music Assistant. כניסות ותחנות זמינות לפי הנגנים והספקים שלך.")}</p><div class="ma-feature-grid">${sources.map((source,i)=>`<button class="ma-feature-row" data-live-source="${i}" ${!source.uri && (!source.is_input || !maCommandAvailable(card,"players/cmd/select_source"))?"disabled":""}><strong dir="auto">${card._esc(source.name||source.id)}</strong><small>${source.is_input?t("Audio input","כניסת שמע"):t("Live station","תחנה חיה")}</small></button>`).join("")}</div>${!sources.length?`<p>${t("No live sources are currently available.","אין כרגע מקורות חיים זמינים.")}</p>`:""}<p role="status"></p></section>`;
  body.querySelectorAll('[data-live-source]').forEach(button=>button.onclick=async()=>{
    if(button.disabled||!current())return;button.disabled=true;
    const source=sources[Number(button.dataset.liveSource)], status=body.querySelector('[role="status"]');
    status.textContent=card._m("Sending to player…","שולח לנגן…");
    try {
      if(source.uri) {
        const result=await card._playMediaOnPlayer(player,source.uri,source.media_type||"radio","play",{sourceLabel:source.name});
        if(result===false)throw new Error(card._m("Playback was not confirmed.","הניגון לא אושר."));
      }
      else await card._callEngineMaCommand("players/cmd/select_source",{player_id:native,source:source.id});
      if(current())status.textContent=card._m("Source request accepted.","בקשת המקור התקבלה.");
    }catch(error){if(current())status.textContent=card._mediaControlFailureMessage(error);}
    finally{button.disabled=false;}
  });
}

export async function mountNativeTimer(card,body) {
  if(card._state.engineCapabilities?.native_sleep_timers !== true || !maCommandSupports(card,"players/sleep_timer/set","mode"))return;
  const view=viewContext(card,body,"sleep_timer"),{t,current,player}=view;
  const section=document.createElement("section");section.className="ma-feature-page";
  section.innerHTML=`<form class="smart-settings"><h3>${t("Music Assistant sleep timer","טיימר שינה של Music Assistant")}</h3><p>${t("Stops on the server, even when this screen is closed. Replaces the active sleep timer for this player.","נעצר בשרת גם כשהמסך סגור. מחליף את טיימר השינה הפעיל לנגן הזה.")}</p><label>${t("Stop playback","עצירת ניגון")}<select data-native-mode><option value="end_of_item">${t("At the end of this item","בסוף הפריט הנוכחי")}</option><option value="end_of_chapter">${t("At the end of this chapter","בסוף הפרק הנוכחי")}</option><option value="duration">${t("After a duration","לאחר זמן")}</option></select></label><label data-native-minutes-label hidden>${t("Minutes","דקות")}<input data-native-minutes type="number" min="1" max="1440" value="30"></label><div class="ma-feature-actions"><button type="submit">${t("Set timer","הפעלת טיימר")}</button><button type="button" data-native-cancel hidden>${t("Cancel MA timer","ביטול טיימר MA")}</button></div><p role="status"></p></form>`;
  body.prepend(section);
  const select=section.querySelector("select"),status=section.querySelector('[role="status"]'),cancel=section.querySelector('[data-native-cancel]');
  select.onchange=()=>{section.querySelector('[data-native-minutes-label]').hidden=select.value!=="duration";};
  const read=async()=>{
    const snapshot=await card._homeiiEngineCommand("timers/get",{player});if(!current())return;
    if(snapshot?.native_timer_error){
      status.textContent=card._m("The MA timer status could not be read. Its current state is unknown.","לא ניתן לקרוא את מצב טיימר MA. מצבו הנוכחי אינו ידוע.");
      return;
    }
    const timer=snapshot?.timers?.find(item=>item.scope==="music_assistant" && item.enabled!==false);
    cancel.hidden=!timer;status.textContent=timer?card._m("MA timer active","טיימר MA פעיל")+` · ${timer.mode || ""}`:card._m("No active MA timer","אין טיימר MA פעיל");
  };
  section.querySelector("form").onsubmit=async event=>{
    event.preventDefault();event.stopPropagation();const button=section.querySelector('[type="submit"]');if(button.disabled||!current())return;button.disabled=true;
    try {await card._homeiiEngineCommand("timers/set",{player,scope:"music_assistant",mode:select.value,...(select.value==="duration"?{seconds:Math.min(86400,Math.max(60,Math.round(Number(section.querySelector('[data-native-minutes]').value)||30)*60))}:{})});if(current())await read();}
    catch(error){if(current())status.textContent=card._mediaControlFailureMessage(error);}finally{button.disabled=false;}
  };
  cancel.onclick=async()=>{if(cancel.disabled||!current())return;cancel.disabled=true;try{await card._homeiiEngineCommand("timers/delete",{scope:"music_assistant",player});await read();}catch(error){if(current())status.textContent=card._mediaControlFailureMessage(error);}finally{cancel.disabled=false;}};
  try{await read();}catch(error){if(current())status.textContent=card._mediaControlFailureMessage(error);}
}
