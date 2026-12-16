import { readPins, togglePick } from "./quick-picks.js";
import {maCommandAvailable, maCommandSupports, mediaReference} from "./ma-capabilities.js";
import {interfaceIconSvg as icon} from "../ui-icons.js";

export function smartMixRules({seed="",favorites=false,limit=50,unplayedDays=0,yearFrom,yearTo}={}) {
  const rules={logic:"AND",favorites_only:!!favorites,limit:Math.max(1,Math.min(2000,Math.floor(Number(limit)||50))),is_dynamic:true};
  const ref=mediaReference({uri:seed});
  if(ref && ["track","album","artist","playlist"].includes(ref.media_type))rules[`seed_${ref.media_type}_uris`]=[seed];
  if(Number(yearFrom)>0)rules.year_from=Math.trunc(Number(yearFrom));
  if(Number(yearTo)>0)rules.year_to=Math.trunc(Number(yearTo));
  if(rules.year_from && rules.year_to && rules.year_from>rules.year_to)throw new Error("The start year must precede the end year.");
  if(Number(unplayedDays)>0){rules.last_played_before_value=Math.min(3650,Math.ceil(Number(unplayedDays)));rules.last_played_before_unit="days";}
  return rules;
}

export async function renderSmartMixes(card,body,view) {
  const {t,player}=view;
  const mixes=await card._callEngineMaCommand("smart_playlists/list",{});
  if(!view.current())return;
  const provider=card._state.maCapabilities?.providers?.find(p=>p.domain==="smart_playlist" && p.available!==false);
  const lists=Array.isArray(mixes)?[...mixes]:[];
  let mixNumber=1;
  while(lists.some(mix=>mix.name===card._m(`Live Mix ${mixNumber}`,`מיקס חי ${mixNumber}`)))mixNumber++;
  const defaultName=card._m(`Live Mix ${mixNumber}`,`מיקס חי ${mixNumber}`);
  const canCreate=maCommandAvailable(card,"smart_playlists/create") && maCommandAvailable(card,"smart_playlists/preview_tracks");
  const seed=card._getCurrentMediaUri?.()||"";
  const targetName=player ? card._selectedPlayerName() : card._m("Choose a player to listen","בחר נגן להאזנה");
  const playerAvailable=()=>!!player && !!card._getSelectedPlayer?.() && !["unavailable","unknown"].includes(card._getSelectedPlayer()?.state);
  body.innerHTML=`<section class="ma-feature-page live-mix-page">
    ${canCreate?`<form class="live-mix-form" novalidate>
      <section class="live-mix-surface" aria-label="${t("Live mix preview","תצוגה מקדימה של המיקס")}">
        <div class="live-mix-ambience" aria-hidden="true"></div>
        <header class="live-mix-heading"><div><h3>${t("Your next mix","המיקס הבא שלך")}</h3><p class="live-mix-intro">${t("Pick a direction. Discover something good.","בחר כיוון. גלה משהו טוב.")}</p></div><button type="button" class="live-mix-refresh" data-mix-preview aria-label="${t("Refresh preview","רענון התצוגה")}" title="${t("Refresh preview","רענון התצוגה")}">${icon("shuffle")}</button></header>
        <div class="live-mix-strip" data-mix-result aria-busy="true" tabindex="0" role="group" aria-label="${t("Preview tracks","שירים לדוגמה")}">${Array.from({length:6},()=>`<div class="live-mix-tile is-placeholder" aria-hidden="true"><div class="live-mix-art">${icon("music_note")}</div><span></span></div>`).join("")}</div>
        <div class="live-mix-filters" role="group" aria-label="${t("Quick filters","מסננים מהירים")}">
          <button type="button" data-mix-filter="favorites" aria-pressed="false">${icon("heart")}${t("Favorites","מועדפים")}</button>
          <button type="button" data-mix-filter="unplayed" aria-pressed="false" title="${t("Not played in 7 days","לא נוגנו ב־7 ימים")}">${icon("history")}${t("Rediscover","לגלות מחדש")}</button>
          <button type="button" data-mix-filter="nineties" aria-pressed="false">${t("90s","שנות ה־90")}</button>
        </div>
        <p class="live-mix-preview-status" data-mix-preview-status role="status" aria-live="polite">${t("Finding a sample from your library…","מחפש טעימה מהספרייה שלך…")}</p>
        <div class="live-mix-listen"><button type="submit" class="live-mix-start" data-mix-start disabled>${icon("play")}<span>${t("Save & play","שמירה וניגון")}</span></button><span class="live-mix-target" data-mix-target>${icon("speaker")}<span dir="auto">${card._esc(targetName)}</span></span></div>
      </section>
      <details class="live-mix-tuning" data-mix-tuning><summary>${icon("settings")}${t("Make it yours","התאמה אישית")}</summary><div class="smart-settings live-mix-fields">
        <label>${t("Mix name","שם המיקס")}<input name="name" required maxlength="120" value="${card._esc(defaultName)}" dir="auto"></label>
        <label>${t("Music to build on","מוזיקת בסיס")}<select name="seed"><option value="">${t("My library","הספרייה שלי")}</option>${seed?`<option value="${card._esc(seed)}">${t("The current track","השיר הנוכחי")}</option>`:""}</select></label>
        <label><span>${t("Favorites only","מועדפים בלבד")}</span><input type="checkbox" name="favorites"></label>
        <div class="ma-feature-toolbar"><label>${t("From year","משנת")}<input type="number" name="yearFrom" min="1900" max="2100"></label><label>${t("To year","עד שנת")}<input type="number" name="yearTo" min="1900" max="2100"></label><label>${t("Tracks","שירים")}<input type="number" name="limit" min="1" max="2000" value="50"></label><label>${t("Unplayed for (days)","לא נוגן (ימים)")}<input type="number" name="unplayedDays" min="0" max="3650" value="0"></label></div>
        <p class="ma-feature-note">${t("The covers are a preview. MA refreshes this dynamic mix when you play it.","העטיפות הן טעימה. MA מרענן את המיקס הדינמי בכל ניגון.")}</p>
        <div class="ma-feature-actions"><button type="submit" data-mix-save>${t("Save without playing","שמירה ללא ניגון")}</button><button type="button" data-menu-nav="queue_settings">${t("Playback settings","הגדרות ניגון")}</button></div>
      </div></details>
    </form>`:""}
    <p role="status" aria-live="polite" class="ma-feature-status" data-mix-status></p>
    <section class="live-mix-saved"><h3>${t("Your mixes","המיקסים שלך")}</h3><div class="ma-feature-grid" data-mix-saved></div></section>
  </section>`;
  const page=body.firstElementChild;
  const current=()=>view.current() && page.isConnected && body.firstElementChild===page;
  const status=body.querySelector("[data-mix-status]");
  const saved=body.querySelector("[data-mix-saved]");
  const form=body.querySelector("form");
  let busy=false, previewReady=false, savedDraft=null, resumePreview=null;
  const updateButtons=()=>{
    page.querySelectorAll("button").forEach(button=>{button.disabled=busy;});
    page.querySelectorAll("[data-mix-play]").forEach(button=>{button.disabled=busy || !provider || !playerAvailable();});
    const start=page.querySelector("[data-mix-start]");if(start)start.disabled=busy || !provider || !playerAvailable() || !previewReady;
    form?.querySelectorAll("input,select").forEach(input=>{input.disabled=busy;});
  };
  const mixUri=mix=>mix.uri || (provider?.instance_id && mix.playlist_id ? `${provider.instance_id}://playlist/${mix.playlist_id}` : "");
  const renderSaved=()=>{
    saved.innerHTML=lists.length?lists.map((mix,i)=>`<button type="button" class="ma-feature-row live-mix-saved-item" data-mix-play="${i}" aria-label="${card._esc(card._m(`Play ${mix.name} on ${targetName}`,`נגן ${mix.name} ב־${targetName}`))}"><span class="live-mix-saved-symbol" aria-hidden="true">${icon("shuffle")}</span><strong dir="auto">${card._esc(mix.name)}</strong><span class="live-mix-saved-play" aria-hidden="true">${icon("play")}</span></button>`).join(""):`<p class="ma-feature-note">${t("Your saved mixes will appear here.","המיקסים ששמרת יופיעו כאן.")}</p>`;
    updateButtons();
    const pins=readPins(card);
    saved.querySelectorAll("[data-mix-play]").forEach((row,i)=>{
      const mix=lists[i], uri=mixUri(mix);
      if(!uri || card._isHotelMode?.())return;
      const pair=globalThis.document.createElement("div");
      pair.className="pick-mix-row";
      row.replaceWith(pair);
      pair.append(row);
      const pin=globalThis.document.createElement("button");
      pin.type="button";
      pin.setAttribute("aria-pressed",String(pins.some(p=>p.uri===uri)));
      pin.title=card._m("Pin to Quick play","נעץ לניגון מהיר");
      pin.setAttribute("aria-label",pin.title+" · "+mix.name);
      pin.innerHTML=icon("pin");
      pin.onclick=async()=>{if(!busy && await togglePick(card,{...mix,uri,media_type:"playlist"}))renderSaved();};
      pair.append(pin);
    });
  };
  renderSaved();
  const play=async mix=>{
    if(!current() || !playerAvailable())return;
    const uri=mixUri(mix);
    if(!uri)throw new Error(card._m("MA did not return a playable mix.","MA לא החזיר מיקס שניתן לנגן."));
    status.textContent=card._m(`Starting on ${targetName}… Waiting for the player.`,`מתחיל לנגן ב־${targetName}… ממתין לאישור מהנגן.`);
    const result=await card._playMediaOnPlayer(player,uri,"playlist","play",{sourceLabel:mix.name,label:mix.name,verifyPlayback:true,isCurrentRequest:current});
    if(!current())return;
    if(result===true){status.textContent=card._m("Playback confirmed.","הניגון אושר.");card._closeMobileMenu?.();}
    else status.textContent=card._m("Playback was not confirmed. Your saved mix is available below.","הניגון לא אושר. המיקס השמור שלך זמין למטה.");
  };
  const run=async(button,fn)=>{
    if(busy||!current())return;
    busy=true;updateButtons();button.setAttribute("aria-busy","true");
    try{await fn();}catch(error){if(current())status.textContent=card._mediaControlFailureMessage(error);}
    finally{busy=false;if(current()){updateButtons();resumePreview?.();}button.removeAttribute("aria-busy");}
  };
  saved.onclick=event=>{const button=event.target.closest("[data-mix-play]");if(button && !button.disabled)void run(button,()=>play(lists[Number(button.dataset.mixPlay)]));};
  if(!form)return;
  const rules=()=>smartMixRules(Object.fromEntries(new FormData(form).entries()));
  const strip=form.querySelector("[data-mix-result]"), ambience=form.querySelector(".live-mix-ambience"), previewStatus=form.querySelector("[data-mix-preview-status]");
  let generation=0,timer=null,inFlight=false,queued=false;
  const artworkCache=new Map();
  let artworkActive=0,artworkQueue=[];
  const artworkImage=url=>{
    const img=document.createElement("img");img.src=url;img.alt="";img.width=240;img.height=240;img.loading="lazy";img.decoding="async";img.onerror=()=>{img.hidden=true;};return img;
  };
  const applyArtwork=(job,url)=>{
    if(!url || !current() || job.generation!==generation)return;
    const art=strip.children[job.index]?.querySelector(".live-mix-art");
    if(art && !art.querySelector("img"))art.append(artworkImage(url));
    if(!ambience.firstElementChild)ambience.append(artworkImage(url));
  };
  const pumpArtwork=()=>{
    while(artworkActive<2 && artworkQueue.length && current()){
      const job=artworkQueue.shift();if(job.generation!==generation)continue;
      let read=artworkCache.get(job.uri);
      if(!read){
        artworkActive++;
        read=card._callEngineMaCommand("music/tracks/get",{item_id:job.itemId,provider_instance_id_or_domain:"library",allow_update_metadata:false})
          .then(track=>card._artUrl?.(track,{size:240})||"").catch(()=>"")
          .then(url=>{if(!url && artworkCache.get(job.uri)===read)artworkCache.delete(job.uri);return url;})
          .finally(()=>{artworkActive--;pumpArtwork();});
        artworkCache.set(job.uri,read);
        if(artworkCache.size>36)artworkCache.delete(artworkCache.keys().next().value);
      }
      void read.then(url=>applyArtwork(job,url));
    }
  };
  const loadArtwork=(tracks,request)=>{
    artworkQueue=[];
    if(!maCommandAvailable(card,"music/tracks/get"))return;
    tracks.slice(0,6).forEach((track,index)=>{
      const ref=mediaReference(track);
      // Native previews omit art. Read only local library records; never fan out to providers.
      if(card._artUrl?.(track,{size:240}) || ref?.provider!=="library" || ref.media_type!=="track")return;
      const job={uri:track.uri,itemId:ref.item_id,index,generation:request}, cached=artworkCache.get(track.uri);
      if(cached)void cached.then(url=>applyArtwork(job,url));else artworkQueue.push(job);
    });
    pumpArtwork();
  };
  const syncFilters=()=>{
    const fields=form.elements;
    form.querySelector('[data-mix-filter="favorites"]').setAttribute("aria-pressed",String(fields.favorites.checked));
    form.querySelector('[data-mix-filter="unplayed"]').setAttribute("aria-pressed",String(Number(fields.unplayedDays.value)===7));
    form.querySelector('[data-mix-filter="nineties"]').setAttribute("aria-pressed",String(Number(fields.yearFrom.value)===1990 && Number(fields.yearTo.value)===1999));
  };
  const renderTracks=tracks=>{
    const sample=tracks.slice(0,6);
    const artwork=sample.map(track=>card._artUrl?.(track,{size:240})||"");
    strip.innerHTML=sample.map((track,index)=>{
      const artists=(track.artists||[]).map(artist=>typeof artist==="string"?artist:artist?.name||"").filter(Boolean).join(" · ");
      return `<div class="live-mix-tile" data-mix-cover><div class="live-mix-art">${icon("music_note")}${artwork[index]?`<img src="${card._esc(artwork[index])}" alt="" width="240" height="240" loading="lazy" decoding="async">`:""}</div><strong dir="auto" title="${card._esc(track.name)}">${card._esc(track.name)}</strong><span dir="auto" title="${card._esc(artists)}">${card._esc(artists)}</span></div>`;
    }).join("");
    const firstArt=artwork.find(Boolean);
    ambience.innerHTML=firstArt?`<img src="${card._esc(firstArt)}" alt="" decoding="async">`:"";
    page.querySelectorAll(".live-mix-art img,.live-mix-ambience img").forEach(img=>{img.onerror=()=>{img.hidden=true;};});
  };
  const readPreview=async()=>{
    if(!current())return;
    if(inFlight || busy){queued=true;return;}
    const request=generation;
    let nextRules;
    try{nextRules=rules();}catch(error){queued=false;renderTracks([]);previewStatus.textContent=card._mediaControlFailureMessage(error);strip.setAttribute("aria-busy","false");return;}
    inFlight=true;queued=false;
    try{
      const response=await card._callEngineMaCommand("smart_playlists/preview_tracks",{rules:nextRules,limit:12});
      if(!current() || request!==generation)return;
      const tracks=Array.isArray(response)?response.filter(track=>track && typeof track==="object"):[];
      renderTracks(tracks);previewReady=tracks.length>0;
      previewStatus.textContent=tracks.length?card._m("A preview · refreshed at playback","טעימה מהמיקס · מתחדש בניגון"):card._m("No tracks matched these filters.","אין שירים התואמים למסננים האלה.");
      loadArtwork(tracks,request);
    }catch(error){if(current() && request===generation){renderTracks([]);previewStatus.textContent=card._mediaControlFailureMessage(error);}}
    finally{
      inFlight=false;
      if(current() && request===generation){strip.setAttribute("aria-busy","false");updateButtons();}
      if(queued && current())void readPreview();
    }
  };
  resumePreview=()=>{if(queued)void readPreview();};
  const schedulePreview=(immediate=false)=>{
    if(!current() || busy)return;
    generation++;clearTimeout(timer);artworkQueue=[];queued=false;previewReady=false;syncFilters();updateButtons();strip.setAttribute("aria-busy","true");
    previewStatus.textContent=card._m("Updating your sample…","מעדכן את הטעימה שלך…");
    if(immediate)void readPreview();else timer=setTimeout(()=>void readPreview(),350);
  };
  form.oninput=event=>{if(event.target.name!=="name")schedulePreview();};
  form.onchange=event=>{if(event.target.name!=="name")schedulePreview();};
  form.querySelectorAll("[data-mix-filter]").forEach(button=>button.onclick=()=>{
    if(busy||!current())return;
    const fields=form.elements,active=button.getAttribute("aria-pressed")==="true";
    if(button.dataset.mixFilter==="favorites")fields.favorites.checked=!active;
    if(button.dataset.mixFilter==="unplayed")fields.unplayedDays.value=active?"0":"7";
    if(button.dataset.mixFilter==="nineties"){fields.yearFrom.value=active?"":"1990";fields.yearTo.value=active?"":"1999";}
    schedulePreview();
  });
  form.querySelector("[data-mix-preview]").onclick=()=>schedulePreview(true);
  form.onsubmit=event=>{
    event.preventDefault();event.stopPropagation();
    const shouldPlay=event.submitter?.hasAttribute("data-mix-start")===true;
    if(busy||!current() || shouldPlay && (!previewReady || !provider || !playerAvailable()))return;
    if(!form.checkValidity()) { form.querySelector("[data-mix-tuning]").open=true; form.reportValidity(); return; }
    const name=form.elements.name.value.trim();if(!name)return;
    let nextRules;try{nextRules=rules();}catch(error){status.textContent=card._mediaControlFailureMessage(error);return;}
    const signature=JSON.stringify({name,rules:nextRules});
    const button=event.submitter || form.querySelector("[data-mix-save]");
    void run(button,async()=>{
      status.textContent=card._m("Saving your mix in Music Assistant…","שומר את המיקס ב־Music Assistant…");
      const result=savedDraft?.signature===signature?savedDraft.mix:await card._callEngineMaCommand("smart_playlists/create",{name,rules:nextRules,...(maCommandSupports(card,"smart_playlists/create","is_dynamic")?{is_dynamic:true}:{})});
      if(!result?.uri)throw new Error(card._m("MA did not return a saved mix.","MA לא החזיר מיקס שמור."));
      if(!current())return;
      const mix={...result,name:result.name||name};savedDraft={signature,mix};
      if(!lists.some(item=>item.uri===mix.uri))lists.unshift(mix);
      renderSaved();
      if(shouldPlay)await play(mix);else status.textContent=card._m("Mix saved in Music Assistant.","המיקס נשמר ב־Music Assistant.");
    });
  };
  schedulePreview(true);
}
