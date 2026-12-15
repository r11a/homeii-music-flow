import { isPlayerAvailable } from "../state/players.js";
import { quickPicks } from "./quick-picks.js";
import { refreshArtworkLighting } from "./listening-tools.js";

export async function renderListeningScenes(card, body, notice = "") {
  const page = card._state.menuPage;
  const esc = value => card._esc(String(value ?? ""));
  const t = (en, he) => esc(card._m(en, he));
  const icon = name => card._iconSvg(name);
  const admin = card._hass?.user?.is_admin === true;
  const root = globalThis.document.createElement("section");
  root.className = "listening-scenes";
  const active = () => root.isConnected && card._state.menuPage === page;
  body.replaceChildren(root);
  root.innerHTML = `<p role="status">${t("Loading scenes…","טוען סצנות…")}</p>`;
  let scenes;
  try {
    scenes = await card._homeiiEngineCommand("scenes", {action:"list"});
    if (!Array.isArray(scenes)) throw new Error(card._m("Could not load scenes","לא ניתן לטעון סצנות"));
  } catch (error) {
    if (!active()) return;
    root.innerHTML = `<p role="alert">${esc(card._mediaControlFailureMessage(error))}</p>
      <button type="button">${t("Try again","ניסיון נוסף")}</button>`;
    root.querySelector("button").onclick = () => renderListeningScenes(card, body);
    return;
  }
  if (!active()) return;
  const rooms = new Map((card._state.players || []).map(p => [p.entity_id,card._playerDisplayName(p)]));
  const room = id => rooms.get(id) || card._hass?.states?.[id]?.attributes?.friendly_name || id;
  const names = new Map();
  const known = new Set(scenes.map(scene=>scene.media_id));
  if (known.size) {
    for (const entry of card._cache?.library?.values?.() || []) {
      for (const item of entry.items || []) {
        if (known.has(item.uri) && item.name) names.set(item.uri,item.name);
      }
    }
  }
  const create = admin ? `<button type="button" class="scene-primary" data-create-scene>${icon("plus")}${t("New scene","יצירת סצנה")}</button>` : "";
  const tile = scene => {
    const players = [scene.player,...(scene.members || [])].map(id => `<bdi>${esc(room(id))}</bdi>`);
    return `<article class="scene-tile">
      <button type="button" data-run-scene="${esc(scene.id)}" aria-label="${t("Start","הפעלת")} ${esc(scene.name)}">
        <span class="scene-play">${icon("play")}</span>
        <span class="scene-copy"><strong dir="auto">${esc(scene.name)}</strong>
        ${names.has(scene.media_id) ? `<span><bdi>${esc(names.get(scene.media_id))}</bdi></span>` : ""}
        <span>${players.join(" · ")}${scene.volume == null ? "" : ` · <bdi>${esc(scene.volume)}%</bdi>`}${scene.lights?.length ? icon("lightbulb") : ""}</span></span>
      </button>
      ${admin ? `<button type="button" data-edit-scene="${esc(scene.id)}" aria-label="${t("Edit","עריכת")} ${esc(scene.name)}">${t("Edit","עריכה")}</button>` : ""}
      <small role="status"></small>
    </article>`;
  };
  root.innerHTML = scenes.length ? `<div class="scene-toolbar">${create}</div>
    <div class="scene-list">${scenes.map(tile).join("")}</div>` :
    `<div class="scene-empty"><span class="scene-emblem">${icon("music_note")}${icon("speaker")}${icon("lightbulb")}</span>
      <h2>${admin ? t("Your music, one tap away","המוזיקה שלך בלחיצה אחת") : t("No saved scenes yet","אין עדיין סצנות שמורות")}</h2>
      <p>${admin ? t("Choose music and rooms once. Next time, press play.","בוחרים מוזיקה וחדרים פעם אחת. בפעם הבאה פשוט לוחצים על ניגון.") : t("An administrator can create a scene here.","מנהל המערכת יכול ליצור כאן סצנה.")}</p>${create}</div>`;
  if (notice) card._toastSuccess?.(notice);
  let lastRun=0;
  async function checkLighting(scene, status, run) {
    for (const delay of [600,2400,8000]) {
      await new Promise(resolve=>setTimeout(resolve,delay));
      if (!active() || run!==lastRun) return;
      const snapshot=await refreshArtworkLighting(card,true).catch(()=>null);
      if (!active() || run!==lastRun) return;
      if (!snapshot) break;
      const state=snapshot.status?.[scene.player];
      if (state?.state==="active") {
        status.textContent=card._m("Lighting follows the artwork","התאורה עוקבת אחרי צבעי העטיפה");
        return;
      }
      if (state?.state==="partial") {
        const lights=(state.failed_lights || []).map(room).join(", ");
        status.textContent=card._m(`Couldn’t update ${lights}`,`לא ניתן לעדכן את ${lights}`);
        return;
      }
      if (state?.state==="error") {
        status.textContent=card._m("Waiting for artwork colors","ממתין לצבעי העטיפה");
      }
    }
    status.textContent=card._m("Lighting update not confirmed","טרם התקבל אישור לעדכון התאורה");
  }
  root.querySelectorAll("[data-run-scene]").forEach(button => {
    button.onclick = async () => {
      if (button.disabled) return;
      const run=++lastRun;
      const scene=scenes.find(entry=>entry.id===button.dataset.runScene);
      root.querySelectorAll(".scene-tile [role=status]").forEach(el=>el.textContent="");
      const status = button.closest("article").querySelector("[role=status]");
      const actions = root.querySelectorAll("button");
      actions.forEach(action => action.disabled = true);
      button.setAttribute("aria-busy","true");
      status.textContent = card._m("Starting…","מפעיל…");
      try {
        const result = await card._homeiiEngineCommand("scenes",{action:"run",scene_id:button.dataset.runScene},{timeoutMs:20000, required:true});
        if (!active()) return;
        if (result.code==="scene_light_busy") {
          const owner=room(result.lighting_player);
          status.textContent=card._m(`Music started · Lighting is in use by ${owner}`,`הניגון התחיל · התאורה בשימוש של ${owner}`);
          return;
        }
        if (result.code==="scene_light_external") {
          status.textContent=card._m("Music started · Lighting is managed by Music Assistant","הניגון התחיל · התאורה מנוהלת על ידי Music Assistant");
          return;
        }
        if (result.ok && scene?.lights?.length && card._state.engineCapabilities?.artwork_lighting) {
          status.textContent=card._m("Updating lighting…","מעדכן את התאורה…");
          void checkLighting(scene,status,run);
          return;
        }
        if (result.code==="ma_playlist_delayed") {
          status.textContent = card._mediaControlFailureMessage(result);
          return;
        }
        const steps = {group:card._m("group","קבוצה"),volume:card._m("volume","עוצמה"),playback:card._m("playback","ניגון"),lighting:card._m("lighting","תאורה")};
        status.textContent = result.ok ? card._m("Scene commands accepted","בקשת ההפעלה התקבלה") :
          [card._m("Stopped at","נעצר בשלב"),steps[result.failed_step] || result.failed_step,
            result.completed?.length ? ` · ${card._m("Completed","הושלם")} ${result.completed.map(step=>steps[step] || step).join(", ")}` : ""].join(" ");
      } catch(error) {
        if (active()) status.textContent = card._mediaControlFailureMessage(error);
      } finally {
        actions.forEach(action => action.disabled = false);
        button.removeAttribute("aria-busy");
      }
    };
  });
  if (!admin) return;
  function edit(trigger, scene) {
    const list = [...root.children];
    const scroll = body.scrollTop;
    list.forEach(el => el.hidden = true);
    const cancel = () => {
      root.querySelector("form")?.remove();
      list.forEach(el => el.hidden = false);
      body.scrollTop = scroll;
      trigger.focus({preventScroll:true});
    };
    body.scrollTop = 0;
    openEditor({card, root, scene, room, t, icon, esc, active, cancel, names,
      refresh:message => renderListeningScenes(card, body, message)});
  }
  root.querySelector("[data-create-scene]").onclick = event => edit(event.currentTarget);
  root.querySelectorAll("[data-edit-scene]").forEach(button => {
    button.onclick = () => edit(button,scenes.find(scene => scene.id === button.dataset.editScene));
  });
}

function openEditor({card, root, scene, room, t, icon, esc, active, cancel, names, refresh}) {
  const players = (card._state.players || []).filter(isPlayerAvailable);
  const ids = players.map(p => p.entity_id);
  const lead = scene?.player || (ids.includes(card._state.selectedPlayer) ? card._state.selectedPlayer : ids[0]);
  const all = [...new Set([...ids,...(scene?.members || []),lead].filter(Boolean))];
  const lights = Object.values(card._hass?.states || {}).filter(entity => entity.entity_id.startsWith("light.")
    && !["unavailable","unknown"].includes(entity.state)
    && entity.attributes?.supported_color_modes?.some(mode => ["hs","xy","rgb","rgbw","rgbww"].includes(mode)));
  const lightIds = [...new Set([...lights.map(l=>l.entity_id),...(scene?.lights || [])])];
  const source = card._getCurrentMediaUri?.() || "";
  const current = source.includes("://") ? source : "";
  const title = card._getSelectedPlayer?.()?.attributes?.media_title || card._m("Current track","השיר הנוכחי");
  const recent = quickPicks(card);
  for (const item of recent) names.set(item.uri,item.name);
  if (current) names.set(current,title);
  const form = globalThis.document.createElement("form");
  form.className = "scene-editor";
  const valid = () => active() && form.isConnected;
  const checks = (items,key,selected) => items.map(id=>`<label><input type="checkbox" name="${key}" value="${esc(id)}" ${selected?.includes(id) ? "checked" : ""}><bdi>${esc(room(id))}</bdi></label>`).join("");
  const row = (key,symbol,label,contents) => `<details data-row="${key}"><summary>${icon(symbol)}<span>${label}</span><bdi data-value></bdi>${icon("forward")}</summary><div class="scene-options">${contents}</div></details>`;
  form.innerHTML = `<div class="scene-toolbar"><button type="button" data-scene-cancel>${t("Cancel","ביטול")}</button>
      <strong>${scene ? t("Edit scene","עריכת סצנה") : t("New scene","סצנה חדשה")}</strong>
      <button class="scene-primary" type="submit">${t("Save","שמירה")}</button></div>
    <input name="scene_name" placeholder="${t("Scene name, e.g. Sunday morning","שם הסצנה, למשל בוקר במטבח")}" aria-label="${t("Scene name","שם הסצנה")}" maxlength="120" required value="${esc(scene?.name)}">
    <div class="scene-settings">
      ${row("music","music_note",t("Music","מוזיקה"),`
        <div class="scene-sources">
          <button type="button" data-source="recent">${t("Recent","אחרונים")}</button>
          <button type="button" data-source="playlist">${t("Playlists","פלייליסטים")}</button>
          <button type="button" data-source="radio">${t("Radio","רדיו")}</button>
        </div>
        <input type="search" data-source-filter hidden placeholder="${t("Filter by name","סינון לפי שם")}" aria-label="${t("Filter by name","סינון לפי שם")}">
        <div class="scene-tracks"></div>
        <details class="scene-uri"><summary>${t("Media address","כתובת מדיה")}</summary>
          <input name="media" dir="ltr" maxlength="4096" aria-label="${t("Media address","כתובת מדיה")}" value="${esc(scene?.media_id ?? current)}" placeholder="library://playlist/…"></details>`)}
      ${row("rooms","speaker",t("Players","נגנים"),`
        <span id="scene-lead-label">${t("Lead player","נגן מוביל")}</span>
        <div class="scene-checks" role="radiogroup" aria-labelledby="scene-lead-label">
          ${all.map(id=>`<label><input type="radio" name="player" value="${esc(id)}" ${id===lead?"checked":""} ${ids.includes(id) || id===lead ? "" : "disabled"}>
            <bdi>${esc(room(id))}${ids.includes(id)?"":t(" (offline)"," (לא זמין)")}</bdi></label>`).join("") || t("No available player","אין נגן זמין")}
        </div>
        ${all.length>1 ? `<details class="scene-members" ${scene?.members?.length ? "open" : ""}><summary>${t("Additional players","נגנים נוספים")}${icon("forward")}</summary>
          <div class="scene-checks">${checks(all,"member",scene?.members)}</div></details>` : ""}`)}
      ${row("volume","volume",t("Volume","עוצמה"),`
        <input type="hidden" name="volume" value="${esc(scene?.volume)}">
        <input type="range" class="volume-slider" min="0" max="100" aria-label="${t("Starting volume","עוצמה בהפעלה")}">
        <button type="button" data-keep-volume>${t("Keep current volume","השארת העוצמה הנוכחית")}</button>`)}
      ${lightIds.length ? row("lights","lightbulb",t("Artwork lighting","תאורת עטיפה"),`<div class="scene-checks">${checks(lightIds,"light",scene?.lights)}</div>`) : ""}
    </div>
    <p role="status"></p>
    ${scene ? `<details class="scene-extra"><summary>${t("More options","אפשרויות נוספות")}</summary>
      <small>${t("Automation ID","מזהה לאוטומציה")} <code>${esc(scene.id)}</code></small>
      <button type="button" data-delete-scene>${icon("trash")}${t("Delete scene","מחיקת הסצנה")}</button></details>` : ""}`;
  root.append(form);
  const fields = form.elements;
  const status = form.querySelector("[role=status]");
  const value = (key,text) => {
    const label = form.querySelector(`[data-row="${key}"] [data-value]`);
    if (label) label.textContent = label.title = text;
  };
  const checked = key => [...form.querySelectorAll(`input[name="${key}"]:checked`)].map(input => input.value);
  const slider = form.querySelector("[type=range]");
  const update = () => {
    const leadId = fields.player?.value;
    form.querySelectorAll("[name=member]").forEach(input => {
      input.parentElement.hidden = input.value === leadId;
      if (input.parentElement.hidden) input.checked = false;
    });
    const uri = fields.media.value.trim();
    value("music",names.get(uri) || (uri ? card._m("Saved selection","בחירה שמורה") : card._m("Choose music","בחירת מוזיקה")));
    value("rooms",leadId ? [leadId,...checked("member")].map(room).join(" · ") : card._m("No available player","אין נגן זמין"));
    const level = fields.volume.value;
    value("volume",level === "" ? card._m("Keep current","ללא שינוי") : level+"%");
    slider.value = level || String(Math.round(100*(players.find(p=>p.entity_id===leadId)?.attributes?.volume_level ?? .25)));
    slider.style.setProperty("--vol-pct",slider.value+"%");
    value("lights",checked("light").map(room).join(" · ") || card._m("None selected","ללא תאורה"));
  };
  form.querySelector("[data-scene-cancel]").onclick = cancel;
  slider.oninput = () => { fields.volume.value = slider.value; update(); };
  form.querySelector("[data-keep-volume]").onclick = () => { fields.volume.value = ""; update(); };
  fields.media.oninput = update;
  form.onchange = update;
  update();

  const music = form.querySelector('[data-row="music"]');
  const tracks = form.querySelector(".scene-tracks");
  const filter = form.querySelector("[data-source-filter]");
  const tabs = form.querySelectorAll("[data-source]");
  let request = 0;
  async function chooseSource(type) {
    const version = ++request;
    tabs.forEach(tab=>tab.setAttribute("aria-pressed",String(tab.dataset.source===type)));
    filter.value = "";
    filter.hidden = true;
    tracks.textContent = card._m("Loading…","טוען…");
    try {
      const items = type==="recent" ? [...(current ? [{name:title,uri:current}] : []), ...recent.filter(item=>item.uri!==current)]
        : await card._getLibrary(type,"sort_name",500);
      if (!valid() || request!==version) return;
      const choices = items.filter(item=>item.uri && item.name);
      for (const item of choices) names.set(item.uri,item.name);
      update();
      filter.hidden = choices.length < 8;
      const show = () => {
        const query = filter.value.trim().toLowerCase();
        const found = choices.filter(item=>item.name.toLowerCase().includes(query));
        tracks.innerHTML = found.map(item=>`<button type="button" data-track="${esc(item.uri)}" aria-pressed="${item.uri===fields.media.value}">${icon(item.uri===fields.media.value ? "check" : type==="recent" ? "music_note" : type)}<bdi>${esc(item.name)}</bdi></button>`).join("")
          || `<small>${type==="recent" ? t("Choose a playlist or a station","אפשר לבחור פלייליסט או תחנת רדיו") : t("No matches","לא נמצאו תוצאות")}</small>`;
      };
      filter.oninput = show;
      show();
    } catch(error) {
      if (valid() && request===version) tracks.textContent = card._mediaControlFailureMessage(error);
    }
  }
  tabs.forEach(tab=>tab.onclick=()=>chooseSource(tab.dataset.source));
  tracks.onclick = event => {
    const button = event.target.closest("[data-track]");
    if (!button) return;
    fields.media.value = button.dataset.track;
    status.textContent = "";
    update();
    music.open = false;
    music.querySelector("summary").focus({preventScroll:true});
  };
  form.querySelectorAll("[data-row]").forEach(row => {
    row.ontoggle = () => {
      if (!row.open) return;
      form.querySelectorAll("[data-row][open]").forEach(other=>{ if (other!==row) other.open=false; });
      if (row===music) chooseSource(fields.media.value.includes("://playlist/") ? "playlist" :
        fields.media.value.includes("://radio/") ? "radio" : "recent");
    };
  });
  if (!current && !scene) music.open=true;
  if (!lead) status.textContent = card._m("Connect a player to save a scene","כדי לשמור סצנה יש לחבר נגן");
  filter.onkeydown = event => { if (event.key==="Enter") event.preventDefault(); };
  const remove = form.querySelector("[data-delete-scene]");
  const save = form.querySelector("[type=submit]");
  async function commit(payload, message) {
    if (save.disabled) return;
    save.disabled = true;
    form.querySelector("[data-scene-cancel]").disabled = true;
    if (remove) remove.disabled = true;
    status.textContent = card._m("Saving…","שומר…");
    try {
      await card._homeiiEngineCommand("scenes",payload);
      if (valid()) await refresh(message);
    } catch (error) {
      if (valid()) status.textContent = card._mediaControlFailureMessage(error);
    } finally {
      save.disabled = false;
      form.querySelector("[data-scene-cancel]").disabled = false;
      if (remove) remove.disabled = false;
    }
  }
  if (remove) {
    const original = remove.innerHTML;
    const reset = () => { delete remove.dataset.confirm; remove.innerHTML=original; };
    remove.onclick = () => {
      if (remove.dataset.confirm==="yes") return commit({action:"delete",scene_id:scene.id},card._m("Scene deleted","הסצנה נמחקה"));
      remove.dataset.confirm="yes";
      remove.textContent=card._m("Confirm delete","אישור מחיקה");
      remove.onblur=reset;
      setTimeout(reset,5000);
    };
  }
  form.onsubmit = event => {
    event.preventDefault();
    event.stopPropagation();
    const uri=fields.media.value.trim();
    const leadId = fields.player?.value;
    if (!uri.includes("://") || !leadId || !fields.scene_name.value.trim()) {
      status.textContent = !uri.includes("://") ? card._m("Choose music first","יש לבחור מוזיקה") :
        !leadId ? card._m("Choose a player","יש לבחור נגן") : card._m("Name your scene","יש להזין שם לסצנה");
      if (!uri.includes("://")) music.open=true;
      status.scrollIntoView?.({block:"nearest"});
      return;
    }
    return commit({
      action:"save", ...(scene ? {scene_id:scene.id} : {}),
      name:fields.scene_name.value.trim(), player:leadId, media_id:uri,
      volume:fields.volume.value==="" ? null : Number(fields.volume.value),
      members:checked("member").filter(id=>id!==leadId), lights:checked("light"),
    },card._m("Scene saved","הסצנה נשמרה"));
  };
}
