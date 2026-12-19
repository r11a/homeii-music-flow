import { isPlayerAvailable } from "../state/players.js";

export function observePlayback(card, now=Date.now()) {
  const player=card._getSelectedPlayer?.();
  const queue=card._state.maQueueState;
  const attrs=player?.attributes;
  const elapsed=queue?.elapsed_time ?? attrs?.media_position;
  if(player?.state!=="playing" || !(attrs?.media_duration>0) || !Number.isFinite(elapsed)) {
    card._positionSample=null;
    return;
  }
  const key=[card._state.selectedPlayer,queue?.queue_id,queue?.current_item?.queue_item_id,attrs.media_content_id].join("|");
  const last=card._positionSample;
  if(last?.key!==key || last.elapsed!==elapsed || now-last.seen>6000) card._positionSample={key,elapsed,start:now,seen:now};
  else last.seen=now;
}

export function liveDiagnosticRows(card, context = null, refreshed = false) {
  const rows = [];
  const add = (status, en, he, detail = "") => rows.push({status,title:card._m(en,he),detail});
  const status = value => value === true ? "ok" : value === false ? "fail" : "info";
  const degraded = card._state.engineStatus === "degraded";
  const current = refreshed && context?.available === true && !degraded;
  add(status(card._hass?.connection?.connected),"Home Assistant","Home Assistant");
  add(refreshed ? degraded ? "warn" : status(context?.available === true) : "info","Flow Engine","מנוע Flow", context?.version || "");
  const connections = context?.raw?.required_connections || context?.raw?.connections || card._state.engineRequiredConnections || {};
  for (const [key,en,he] of [["music_assistant","Music Assistant","Music Assistant"],["queue_provider","Queue service","שירות התור"],["library_provider","Music library","ספריית המוזיקה"],["search_provider","Music search","חיפוש מוזיקה"]]) {
    const value = connections[key] || connections.connections?.[key];
    const checkStatus=current ? status(value?.ok) : "info";
    const nextStep=checkStatus!=="fail" ? "" : key==="music_assistant"
      ? card._m("Check the Engine connection: direct MA server URL and a valid token. Ingress is not an API URL.","בדוק את חיבור המנוע: כתובת ישירה של שרת MA וטוקן תקף. Ingress אינו כתובת API.")
      : card._m("Try the same operation in native Music Assistant. If it works there, copy this report with the selected player and card/Engine versions.","נסה את אותה פעולה בממשק Music Assistant. אם שם היא עובדת, העתק את הדוח עם הנגן הנבחר וגרסאות הכרטיס והמנוע.");
    add(checkStatus,en,he,[card._redactDiagnosticText?.(value?.message || "") || "",nextStep].filter(Boolean).join(" · "));
  }
  const performance = card._performanceMetrics;
  if (Number.isFinite(performance?.playbackAckMs)) add("info","Last playback command","פקודת ניגון אחרונה",
    card._m("Time to acknowledgement","זמן עד אישור הפקודה") + " · " + performance.playbackAckMs + " ms");
  const player = card._getSelectedPlayer?.();
  observePlayback(card);
  const sample=card._positionSample;
  if (sample && sample.seen-sample.start>=15000) add("warn","Playback position unchanged","מיקום הניגון לא התעדכן",Math.floor((sample.seen-sample.start)/1000)+" s");
  if(card._liveVisual) add(card._liveVisual.issue?"warn":card._liveVisual.live?"ok":"info","Visuals","תצוגה חיה",card._liveVisual.mode);
  const capabilities = context?.raw?.ma_capabilities || card._state.maCapabilities || {};
  const discovery = capabilities.discovery || {};
  const role = ["admin", "member", "user", "service", "guest"].includes(capabilities.user?.role) ? capabilities.user.role : card._m("Unknown role", "תפקיד לא ידוע");
  const commands = Object.values(capabilities.commands || {});
  const denied = commands.filter(command => command.permitted === false).length;
  const permissionsKnown = current && discovery.permissions === true;
  const restricted = denied > 0;
  add(!permissionsKnown ? "info" : restricted ? "warn" : "ok", "Music Assistant permissions", "הרשאות Music Assistant", permissionsKnown
    ? `${role} · ${denied} ${card._m("restricted commands", "פקודות מוגבלות")}${restricted ? ` · ${card._m("Use an MA role with access to the intended player. HA permissions are separate.", "יש להשתמש בתפקיד MA עם גישה לנגן הרצוי. הרשאות HA נפרדות.")}` : ""}`
    : card._m("Permissions have not been verified by the server.", "ההרשאות טרם אומתו מול השרת."));
  add(current && discovery.commands === true ? "ok" : "info", "Server capabilities", "יכולות השרת", discovery.commands === true
    ? `${commands.length} ${card._m("published commands", "פקודות שפורסמו")} · ${card._m("Availability does not grant permission.", "זמינות אינה מעניקה הרשאה.")}`
    : card._m("Older or unavailable server: unsupported and unknown remain distinct.", "שרת ישן או לא זמין: מצב לא ידוע שונה מאי־תמיכה."));
  const providers = Array.isArray(capabilities.providers) ? capabilities.providers : [];
  const providerReady = providers.filter(provider => provider.available === true).length;
  add(!current || discovery.providers !== true ? "info" : providers.length && providerReady === providers.length ? "ok" : "warn", "Music providers", "מקורות מוזיקה", `${providerReady}/${providers.length} ${card._m("providers available", "מקורות זמינים")}`);
  const unavailable = providers.filter(provider=>provider.available === false)
    .map(provider=>provider.domain).filter(domain=>/^[a-z0-9_-]{1,48}$/i.test(domain || ""));
  if (current && unavailable.length) add("warn","Unavailable providers","ספקים לא זמינים",[...new Set(unavailable)].join(" · "));
  const updates = Object.entries(card._hass?.states || {}).filter(([id,state]) =>
    id.startsWith("update.") && state.state === "on" &&
    /homeii[ _-]+(?:music[ _-]+flow|flow[ _-]+engine)|music[ _-]+assistant/i.test(id+" "+state.attributes?.friendly_name));
  for (const [,update] of updates) {
    const {installed_version:from, latest_version:to, friendly_name:name} = update.attributes || {};
    const version = v => /^v?\d[\w.-]{0,31}$/.test(v || "") ? v : "";
    if (version(to) && from !== to) add("info","Update in Home Assistant","עדכון ב־Home Assistant",
      [card._redactDiagnosticText?.(name || "") || "",[version(from),version(to)].filter(Boolean).join(" → ")].filter(Boolean).join(" · "));
  }
  const method = String(player?.attributes?.playback_method || card._state.maQueueState?.playback_method || "");
  add("info", "Playback method", "שיטת ניגון", /^[a-z][a-z0-9 _-]{0,47}$/i.test(method) ? method : card._m("Not reported by this player", "לא דווחה על ידי הנגן"));
  const version = String(capabilities.server?.version || card._state.maServerVersion || "");
  add("info", "Music Assistant version", "גרסת Music Assistant", /^\d[\w.-]{0,31}$/.test(version) ? version : card._m("Not reported", "לא דווחה"));
  add(player ? isPlayerAvailable(player) ? "ok" : "fail" : "warn", "Selected player", "הנגן הנבחר", player ? card._playerDisplayName?.(player) || "" : card._m("Choose a player","יש לבחור נגן"));
  const queue = card._state.maQueueState;
  add(current && queue?.queue_id ? "ok" : "info", "Queue snapshot", "תמונת מצב התור", queue?.queue_id ? `${Number(queue.items_count ?? queue.items) || 0} ${card._m("items","פריטים")}${queue.crossfade_available === false ? ` · ${card._m("Crossfade unavailable for this queue", "מעבר חלק אינו זמין לתור הזה")}` : ""}` : card._m("No queue information yet","טרם התקבל מידע על התור"));
  const images=[...(card.shadowRoot?.querySelectorAll("#npArt img") || [])].filter(image=>image.getAttribute("src"));
  const loaded=images.filter(image=>image.complete && image.naturalWidth>0).length;
  add(!images.length ? "info" : loaded === images.length ? "ok" : "warn","Artwork","עטיפות",`${loaded}/${images.length} ${card._m("loaded artwork images","תמונות עטיפה נטענו")}`);
  const uri = card._getCurrentMediaUri?.();
  const wave = [...(card._waveformCache || new Map()).entries()].find(([key])=>uri && key.endsWith(`:${uri}`))?.[1];
  add(wave?.bins ? "ok" : "warn","Audio waveform","גל עוצמת השיר",wave?.bins ? card._m("MA analysis available","ניתוח MA זמין") : card._m("MA has not supplied analysis for this item. Seeking remains available when supported.","MA טרם סיפק ניתוח לפריט הזה. מעבר בזמן זמין כשהנגן תומך בו."));
  const renderMs=card._performanceMetrics?.lastMenuRenderMs;
  add(Number.isFinite(renderMs) ? renderMs > 200 ? "warn" : "ok" : "info","Interface performance","ביצועי הממשק",Number.isFinite(renderMs) ? `${renderMs} ms · ${card._performanceProfile?.() || ""}` : "");
  add(card._localSendspinConnected ? "ok" : card._isLocalSendspinDesired?.() ? "warn" : "info","This device","מכשיר זה",card._localSendspinConnected ? card._m("Connected; this does not verify physical audio output.","מחובר; אין בכך אימות לשמע בפועל.") : card._m("Local player is not connected","הנגן המקומי אינו מחובר"));
  return rows;
}

export function mountLiveDiagnostics(card, body) {
  card._stopLiveDiagnostics?.();
  let stopped=false, timer=null, context=null, refreshed=false;
  const active=()=>!stopped && body.isConnected && card._state.menuPage === "diagnostics";
  const render=()=>{
    if (!active()) return;
    const rows=liveDiagnosticRows(card,context,refreshed);
    card._state.diagnosticsItems=rows;
    body.innerHTML=`<section class="diagnostics-shell"><h2>${card._esc(card._m("System health","מצב המערכת"))}</h2><p role="status">${card._esc(refreshed ? card._m("Updates automatically while this screen is open.","מתעדכן אוטומטית כל עוד המסך פתוח.") : card._m("Checking current connection status…","בודק את מצב החיבורים…"))}</p><button class="settings-pill" data-menu-action="copy_diagnostics">${card._esc(card._m("Copy report","העתק דוח"))}</button><div class="diagnostics-list">${rows.map(row=>card._diagnosticRowHtml(row)).join("")}</div><small>${card._esc(card._m("Green: ready · Yellow: limited · Red: failed · Gray: not verified","ירוק: תקין · צהוב: מוגבל · אדום: תקלה · אפור: לא אומת"))}</small><nav class="diagnostics-links"><a href="https://www.music-assistant.io/faq/troubleshooting/" target="_blank" rel="noopener noreferrer">${card._esc(card._m("Music Assistant troubleshooting", "פתרון תקלות Music Assistant"))}</a><a href="https://www.music-assistant.io/player-support/sendspin/" target="_blank" rel="noopener noreferrer">${card._esc(card._m("Sendspin setup and synchronization", "הגדרה וסנכרון Sendspin"))}</a></nav></section>`;
  };
  const update=async()=>{
    if (!active()) return;
    if (globalThis.document?.visibilityState !== "hidden" && card._uiWorkVisible?.() !== false) {
      try { context=await card._refreshHomeiiEngineContext({force:true}); }
      catch { context={available:false}; }
      if (!active()) return;
      refreshed=true;card._state.diagnosticsRunAt=Date.now();render();
    }
    if (active()) timer=setTimeout(update,15000);
  };
  card._stopLiveDiagnostics=()=>{stopped=true;clearTimeout(timer);};
  render();void update();
}
