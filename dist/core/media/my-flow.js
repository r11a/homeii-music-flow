import {renderListeningStatistics} from "./listening-statistics.js";
import {myFlowStyles} from "../theme/sheets/my-flow.js";

const tones={repeat:346,forgotten:31,recent:204,rediscover:262,favorites:325,fresh:166,surprise:236,room:177,morning:25,night:264};
const home=["repeat","fresh","forgotten","recent","rediscover","favorites","surprise"];
const byRoom=["room","morning","night"];

export async function renderMyFlow(card,body){
  const root=globalThis.document.createElement("section");
  root.className="mf";
  const t=id=>card._esc(card._i18n("ui.my_flow_"+id));
  const esc=value=>card._esc(String(value??""));
  const player=card._state.selectedPlayer;
  const gen=card._engineSessionGeneration;
  const current=()=>root.isConnected && card._state.menuPage==="playback_stats" && gen===card._engineSessionGeneration;
  const icon=name=>card._iconSvg(name);
  root.innerHTML=`<style>${myFlowStyles}</style>
    <nav><button type="button" aria-pressed="true" data-mf-tab="home">${t("mix")}</button><button type="button" aria-pressed="false" data-mf-tab="stats">${t("stats")}</button></nav>
    <div data-mf-content><p role="status">${t("loading")}</p></div><div data-mf-detail hidden></div><div data-mf-stats hidden></div>`;
  body.replaceChildren(root);
  const content=root.querySelector("[data-mf-content]"),detail=root.querySelector("[data-mf-detail]"),stats=root.querySelector("[data-mf-stats]");
  const tabs=[...root.querySelectorAll("[data-mf-tab]")];
  let data,tracks=[],busy=false,renderRank;
  const retry=()=>renderMyFlow(card,body);
  const show=tab=>{
    body.scrollTop=0;
    content.hidden=tab!=="home";detail.hidden=tab!=="detail";stats.hidden=tab!=="stats";
    for(const b of tabs)b.setAttribute("aria-pressed",String((tab==="stats")===(b.dataset.mfTab==="stats")));
    if(tab==="stats")renderRank?.();
    if(tab==="home" && content.dataset.pending){delete content.dataset.pending;hydrate(content);}
    if(tab==="stats" && !stats.querySelector("[data-mf-report]")){
      const legacy=globalThis.document.createElement("div");
      legacy.dataset.mfReport="";stats.append(legacy);
      void renderListeningStatistics(card,legacy);
    }
  };
  for(const b of tabs)b.onclick=()=>show(b.dataset.mfTab);
  const artwork=new Map();
  function art(entry){
    if(artwork.has(entry))return artwork.get(entry);
    const image=card._artUrl(entry,{size:200}) || (typeof entry.image==="string" && card._imageUrl(entry.image,200));
    const html=image?card._imgHtml(image,"",{fallbackIcon:"music_note"}):icon("music_note");
    artwork.set(entry,html);
    return html;
  }
  const hydrate=area=>{if(area.querySelector("[data-img]"))card._hydrateImages(area);};
  const grid=keys=>`<div class="mf-grid">${keys.filter(k=>data.mixes[k]?.length).map(k=>{
    const ids=data.mixes[k];
    return `<button class="mf-tile" type="button" data-mf-mix="${k}" style="--tone:${tones[k]}"><span class="mf-stack" aria-hidden="true">${ids.slice(0,3).map(i=>`<span>${art(tracks[i])}</span>`).join("")}</span><span class="mf-caption">${t(k)}<small>${ids.length}</small></span></button>`;
  }).join("")}</div>`;
  function open(key){
    const list=data.mixes[key].map(i=>tracks[i]);
    const before=body.scrollTop;
    detail.innerHTML=`<div class="mf-bar"><button type="button" data-mf-back aria-label="${esc(card._m("Back","חזרה"))}">${card._isHebrew()?"→":"←"}</button><strong>${t(key)}</strong><button type="button" class="mf-start">${icon("play")}${esc(card._i18n("ui.play_all"))}</button></div>
      <small>${esc(card._selectedPlayerName())} · ${list.length} ${esc(card._m("Tracks","שירים"))}</small>
      ${list.map((item,i)=>`<button type="button" class="mf-song" data-mf-track="${i}"><span>${art(item)}</span><bdi>${esc(item.name)}<small>${esc(item.artist)}</small></bdi>${icon("play")}</button>`).join("")}`;
    show("detail");body.scrollTop=0;hydrate(detail);
    detail.querySelector("[data-mf-back]").onclick=()=>{show("home");body.scrollTop=before;};
    async function play(target,items){
      if(!current()||busy)return;
      if(player!==card._state.selectedPlayer){retry();return;}
      busy=true;target.disabled=true;
      try{await card._playAll(items);}
      catch(error){if(current())card._toastError(card._mediaControlFailureMessage(error));}
      finally{busy=false;target.disabled=false;}
    }
    const start=detail.querySelector(".mf-start");
    start.onclick=()=>play(start,list);
    for(const row of detail.querySelectorAll("[data-mf-track]"))row.onclick=()=>play(row,[list[Number(row.dataset.mfTrack)]]);
  }
  const number=n=>Math.round(n).toLocaleString();
  try{
    data=await card._homeiiEngineCommand("my_flow/get",{selected_player:player||""},{required:true,timeoutMs:15000,isCurrent:current});
    if(!current())return;
    if(!data)throw new Error();
    tracks=data.tracks.map(item=>{
      const normalized=card._normalizeSearchItem(item,"track");
      return {...normalized,uri:item.uri,media_type:"track",name:item.name,artist:item.artist||normalized.artist||""};
    });
    const peak=Math.max(1,...data.days.map(d=>d.minutes));
    const weekday=new Intl.DateTimeFormat(card._isHebrew()?"he":card._hass?.language||"en",{weekday:"narrow",timeZone:"UTC"});
    const mins=esc(card._m("min","דק׳"));
    const roomName=esc(card._selectedPlayerName());
    const total=number(data.days.reduce((sum,d)=>sum+d.minutes,0));
    content.innerHTML=`<div class="mf-hero"><div><small>${t("week")}</small><strong class="mf-number">${total}</strong><small>${t("prev")} · ${number(data.previous)}</small></div>
      <div class="mf-chart" dir="ltr">${data.days.map(d=>`<span aria-label="${esc(d.date)} · ${number(d.minutes)} ${mins}" title="${esc(d.date)} · ${number(d.minutes)} ${mins}"><i style="height:${Math.round(66*d.minutes/peak)}px"></i>${esc(weekday.format(new Date(d.date)))}</span>`).join("")}</div></div>
      <h3>${esc(card._m("Playlists","פלייליסטים"))}</h3>
      ${data.partial?`<button type="button" data-mf-retry>${t("missing")} · ${esc(card._m("Retry","נסה שוב"))}</button>`:""}
      ${!tracks.length&&!data.partial?`<p>${t("empty")}</p>`:""}${grid(home)}
      ${byRoom.some(k=>data.mixes[k])?`<h3>${t("local")} · ${roomName}</h3>${grid(byRoom)}`:""}
      <div class="mf-foot"><small>${t("auto")}</small>
      ${typeof data.tracking==="boolean" ? `<button type="button" data-mf-room>${t("record")} · ${roomName}<span>${data.tracking?"✓":"＋"}</span></button><small>${t("privacy")}</small>`:""}</div>`;
    renderRank=()=>{
      const rank=globalThis.document.createElement("div");
      const colors=["#63ead4","#71c9ff","#aaa1ff","#ed99fb","#ff92ac","#ffbb73","#f8e37d"];
      const highlights=data.mixes.repeat?.length?"repeat":"recent";
      const covers=(data.mixes[highlights]||[]).slice(0,3);
      rank.innerHTML=`<div class="mf-week"><small>${t("week")}</small>
        <strong class="mf-number">${total}</strong>
        <small>${t("prev")} · ${number(data.previous)}</small>
        <div class="mf-spectrum" dir="ltr">${data.days.map((d,i)=>`<div style="--ink:${colors[i]};--delay:${i*45}ms" title="${esc(d.date)} · ${number(d.minutes)} ${mins}">
          <b>${number(d.minutes)}</b><i style="height:${d.minutes?Math.max(3,Math.round(84*d.minutes/peak)):0}px"></i>
          <span>${esc(weekday.format(new Date(d.date)))}</span></div>`).join("")}</div></div>
        ${covers.length?`<h3>${t(highlights)}</h3><div class="mf-covers">${covers.map((id,i)=>`<div style="--tone:${165+i*78};--delay:${100+i*80}ms"><span>${art(tracks[id])}</span>
          <bdi>${esc(tracks[id].name)}</bdi><small dir="auto">${esc(tracks[id].artist)}</small></div>`).join("")}</div>`:""}
        ${data.rooms.length?`<h3>${t("week")}</h3>`:""}`+data.rooms.map((r,i)=>{
        const known=card._playerByEntityId(r.entity_id);
        return `<div class="mf-room" style="--ink:${colors[i%7]}"><span>${esc(known?card._playerDisplayName(known):r.entity_id)} <b>${number(r.minutes)} ${mins}</b></span><div><i style="width:${100*r.minutes/Math.max(.1,data.rooms[0].minutes)}%"></i></div></div>`;
      }).join("");
      stats.prepend(rank);
      hydrate(rank);
      renderRank=null;
    };
    if(!stats.hidden)renderRank();
    if(content.hidden)content.dataset.pending="1";else hydrate(content);
    for(const b of content.querySelectorAll("[data-mf-mix]"))b.onclick=()=>open(b.dataset.mfMix);
    const refresh=content.querySelector("[data-mf-retry]");
    if(refresh)refresh.onclick=retry;
    const toggle=content.querySelector("[data-mf-room]");
    if(toggle)toggle.onclick=async()=>{
      if(!current()||player!==card._state.selectedPlayer){if(current())retry();return;}
      if(data.tracking&&!toggle.dataset.confirm){toggle.dataset.confirm="1";toggle.innerHTML=t("erase");return;}
      toggle.disabled=true;
      try{
        await card._homeiiEngineCommand("my_flow/room",{selected_player:player,enabled:!data.tracking},{required:true});
        if(current())retry();
      }catch(error){toggle.disabled=false;if(current())card._toastError(card._mediaControlFailureMessage(error));}
    };
  }catch(error){
    if(!current())return;
    content.innerHTML=`<p role="alert">${esc(card._mediaControlFailureMessage(error))}</p><button type="button">${esc(card._m("Retry","נסה שוב"))}</button>`;
    content.querySelector("button").onclick=retry;
  }
}
