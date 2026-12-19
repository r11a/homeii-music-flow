import {maCommandAvailable} from "./ma-capabilities.js";

// Player runtime and account play history measure different things; never add them together.
export async function renderListeningStatistics(card,body) {
  const session=card._engineSessionGeneration;
  const current=()=>session===card._engineSessionGeneration && body.isConnected && card._state.menuPage==="playback_stats";
  const t=(en,he)=>card._esc(card._m(en,he));
  const number=value=>card._esc(Number.isFinite(Number(value))?Math.max(0,Number(value)).toLocaleString(undefined,{maximumFractionDigits:1}):"—");
  const native=maCommandAvailable(card,"statistics/top_items");
  body.innerHTML=`<section class="listening-stats ma-feature-page"><div data-engine-totals role="status">${t("Loading player activity…","טוען פעילות נגנים…")}</div>${native?`<section><h3>Music Assistant</h3><p class="ma-feature-note">${t("Your MA account history. Separate from Engine player runtime; simultaneous players are not added to these results.","היסטוריית חשבון MA שלך. נפרדת מזמן הפעילות של הנגנים במנוע; נגנים שמנוגנים במקביל אינם מתווספים לתוצאות אלה.")}</p><label>${t("Period","תקופה")}<select data-stats-period class="settings-select">${[["today","Today","היום"],["week","This week","השבוע"],["month","This month","החודש"],["year","This year","השנה"],["all_time","All time","כל הזמנים"]].map(([value,en,he])=>`<option value="${value}" ${value==="week"?"selected":""}>${t(en,he)}</option>`).join("")}</select></label><div data-ma-stats></div></section>`:""}</section>`;
  const engine=async()=>{
    const area=body.querySelector('[data-engine-totals]');
    try {
      const stats=await card._homeiiEngineGetPlaybackStats();if(!current())return;
      if(!stats||!Number.isFinite(Number(stats.today_minutes)))throw new Error(card._m("Listening statistics are unavailable.","סטטיסטיקות האזנה אינן זמינות."));
      const playerName=player=>{
        const known=card._playerByEntityId?.(player?.entity_id);
        return (known&&card._playerDisplayName?.(known))||player?.friendly_name||player?.entity_id||"";
      };
      area.removeAttribute("role");area.innerHTML=`<h3>${t("Player activity today","פעילות הנגנים היום")}</h3><div class="listening-stats-summary"><div><strong>${number(stats.today_minutes)}</strong><span>${t("Minutes","דקות")}</span></div><div><strong>${number(stats.today_sessions)}</strong><span>${t("Sessions","הפעלות")}</span></div></div>${(Array.isArray(stats.players_today)?stats.players_today:[]).map(player=>`<div class="listening-stats-row"><span>${card._esc(playerName(player))}</span><strong>${number(player.minutes)} ${t("min","דק׳")}</strong></div>`).join("")}<p class="ma-feature-note">${t("Engine measurements across players may include simultaneous playback.","מדידות המנוע על פני הנגנים עשויות לכלול ניגון מקביל.")}</p>`;
    }catch(error){if(current()){area.setAttribute("role","alert");area.textContent=card._mediaControlFailureMessage(error);}}
  };
  // Per-view only. Share pending requests and briefly reuse successful results.
  const reports=new Map();
  const report=(command,args)=>{
    const key=JSON.stringify([command,args]);
    const hit=reports.get(key);
    if(hit && hit.until>Date.now())return hit.promise;
    const entry={until:Infinity};
    entry.promise=Promise.resolve(card._callEngineMaCommand(command,args)).then(rows=>{
      if(Array.isArray(rows))entry.until=Date.now()+30000;
      else reports.delete(key);
      return rows;
    },error=>{reports.delete(key);throw error;});
    reports.set(key,entry);
    return entry.promise;
  };
  let generation=0;
  const loadNative=async()=>{
    if(!native||!current())return;const token=++generation;
    const area=body.querySelector('[data-ma-stats]');area.innerHTML=`<p role="status">${t("Loading account history…","טוען היסטוריית חשבון…")}</p>`;
    const base={period:body.querySelector('select').value,limit:8,timezone:card._hass?.config?.time_zone || "UTC"};
    const sections=[
      ...(maCommandAvailable(card,"statistics/listening_activity")?[["activity","statistics/listening_activity",{period:base.period,timezone:base.timezone},"Plays by time of day","השמעות לפי שעות היום","heatmap"]]:[]),
      ["artists","statistics/top_items",{...base,media_type:"artist"},"Top artists","אמנים מובילים","play_count"],
      ...(card._state.engineCapabilities?.my_flow?[["albums","statistics/top_items",{...base,media_type:"album"},"Albums","אלבומים","play_count"]]:[]),
      ["tracks","statistics/top_items",{...base,media_type:"track"},"Top tracks","שירים מובילים","play_count"],
      ...(maCommandAvailable(card,"statistics/listening_time")?[["time","statistics/listening_time",{...base,group_by:"artist"},"Listening time","זמן האזנה","minutes"]]:[]),
      ...(maCommandAvailable(card,"statistics/genre_distribution")?[["genres","statistics/genre_distribution",base,"Genres","סגנונות","value"]]:[]),
    ];
    area.innerHTML=sections.map(([id,,,en,he])=>`<section data-stat-section="${id}"><h3>${t(en,he)}</h3><div role="status">${t("Loading…","טוען…")}</div></section>`).join("");
    await Promise.allSettled(sections.map(async([id,command,args,,,metric])=>{
      const target=area.querySelector(`[data-stat-section="${id}"] div`);
      try {
        const response=await report(command,args);
        if(!current()||token!==generation)return;
        const rows=Array.isArray(response)?response:[];target.removeAttribute("role");
        if(metric==="heatmap"){target.innerHTML=listeningHeatmap(card,rows) || `<p>${t("No history in this period.","אין היסטוריה בתקופה הזאת.")}</p>`;return;}
        const max=Math.max(1,...rows.map(r=>Number(r[metric])||0));
        target.innerHTML=rows.map(row=>`<div class="listening-stats-row" style="--mf-rank:${Math.min(100,Math.max(0,(Number(row[metric])||0)*100/max))}%"><span dir="auto">${card._esc(row.item?.name||row.name||"")}</span><strong>${number(row[metric])} ${metric==="minutes"?t("min","דק׳"):metric==="play_count"?t("plays","השמעות"):""}</strong></div>`).join("")||`<p>${t("No history in this period.","אין היסטוריה בתקופה הזאת.")}</p>`;
      }catch(error){if(current()&&token===generation){target.setAttribute("role","alert");target.textContent=card._mediaControlFailureMessage(error);}}
    }));
    if(current()&&token===generation&&maCommandAvailable(card,"statistics/listening_time"))area.insertAdjacentHTML("beforeend",`<p class="ma-feature-note">${t("MA listening time covers completed plays with known durations and library mappings. It is not a live stopwatch.","זמן ההאזנה ב־MA מבוסס על השמעות שהושלמו עם משך ושיוך לספרייה. זה אינו שעון זמן אמת.")}</p>`);
  };
  body.querySelector('[data-stats-period]')?.addEventListener("change",()=>void loadNative());
  await Promise.allSettled([engine(),loadNative()]);
}

// MA indexes weekdays from Monday. Display six four-hour blocks per day so
// the chart remains usable on a phone, with the user's HA time zone.
export function listeningHeatmap(card, rows) {
  const buckets = Array(42).fill(0);
  for (const {weekday, hour, value} of rows) {
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6 ||
        !Number.isInteger(hour) || hour < 0 || hour > 23 ||
        !Number.isFinite(value) || value <= 0) continue;
    buckets[weekday * 6 + Math.floor(hour / 4)] += value;
  }
  const max = Math.max(...buckets);
  if (!max) return "";
  const fmt = new Intl.DateTimeFormat(card._isHebrew?.() ? "he" : card._hass?.language || "en",{weekday:"short",timeZone:"UTC"});
  const hours = ["00","04","08","12","16","20"];
  const days = Array.from({length:7},(_,i) => card._esc(fmt.format(Date.UTC(2026,0,5+i))));
  return `<div class="activity-map" dir="ltr"><span></span>${hours.map(h=>`<span>${h}</span>`).join("")}${days.map((day,di) =>
    `<span dir="auto">${day}</span>`+hours.map((h,hi)=>{
      const count = buckets[di*6+hi];
      const interval = h+":00–"+(hours[hi+1] || "24")+":00";
      return `<span class="activity-cell" style="--activity:${Math.round(5+Math.sqrt(count/max)*65)}%" aria-label="${day} ${interval} · ${count}" title="${day} ${interval} · ${count}">${count || ""}</span>`;
    }).join("")).join("")}</div>`;
}
