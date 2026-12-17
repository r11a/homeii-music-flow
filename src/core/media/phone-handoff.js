import {isPlayerAvailable} from "../state/players.js";
import {maCommandAvailable, mediaReference} from "./ma-capabilities.js";

// The app resolves 'local' on the handset. The MA transfer API needs real player IDs.
export function phoneLink(uri = "") {
  if (!uri) return "musicassistant://app/players?player=local";
  const ref = mediaReference({uri});
  if (!ref || !/^[a-z0-9_-]+$/i.test(ref.provider)
      || !["track","radio","podcast_episode","audiobook"].includes(ref.media_type)
      || !/^[\p{L}\p{N}._~-]+$/u.test(ref.item_id)) return "";
  return `musicassistant://app/play?uri=${encodeURIComponent(uri)}&player=local&option=replace`;
}

export function phoneAllowed(card) {
  return !card._isHotelMode?.() && !card._pinnedPlayersExclusive?.()
    && maCommandAvailable(card,"player_queues/play_media",{allowUnknown:true});
}

function deviceKey(card) {
  const user = card._hass?.user?.id;
  return user && JSON.stringify(["homeii.phone",user,card._state.engineInstanceId,card._state.engineProfileId]);
}

export function phonePair(card, phone, room) {
  const players = card._state.players || [];
  const allowed = id => players.some(p => p.entity_id === id && isPlayerAvailable(p)
    && !card._isLocalSendspinPlayer?.(p));
  if (!phoneAllowed(card) || !phone || !room || phone === room || !allowed(phone) || !allowed(room)) return false;
  const members = id => card._currentSpeakerGroupMemberIds?.(id) || [id];
  return members(phone).length === 1 && !members(room).includes(phone)
    && maCommandAvailable(card,"player_queues/transfer",{allowUnknown:true});
}

export function renderPhone(card, body) {
  if (!phoneAllowed(card)) { body.textContent = card._i18n("ui.unavailable",{},"Unavailable"); return; }
  const text = (en,he) => card._esc(card._m(en,he));
  const key = deviceKey(card);
  const players = () => (card._state.players || []).filter(p => isPlayerAvailable(p) && !card._isLocalSendspinPlayer?.(p));
  const known = id => players().some(p => p.entity_id === id);
  let phone = "";
  try { const saved = key && localStorage.getItem(key); if (known(saved)) phone = saved; } catch { /* private browsing */ }
  let room = card._state.selectedPlayer;
  if (!known(room) || phone === room) room = "";
  const name = id => card._esc(card._playerDisplayName(players().find(p => p.entity_id === id)));
  const options = value => `<option value="">${text("Choose a player","בחירת נגן")}</option>` +
    players().map(p => `<option ${p.entity_id === value ? "selected" : ""} value="${card._esc(p.entity_id)}">${name(p.entity_id)}</option>`).join("");
  const uri = card._state.nowPlayingUri;
  const play = uri && phoneLink(uri);
  const available = maCommandAvailable(card,"player_queues/transfer",{allowUnknown:true});
  body.innerHTML = `<section class="ma-feature-page phone-handoff">
    <h3>Music Assistant · CarPlay</h3>
    <p class="ma-feature-note">${text("Enable Local Player in the Music Assistant app before connecting to CarPlay. Use the same server and account. Away from home, the app needs a remote connection.","לפני החיבור ל־CarPlay יש להפעיל את Local Player באפליקציית Music Assistant עם אותו שרת וחשבון. מחוץ לבית האפליקציה צריכה חיבור מרחוק.")}</p>
    <div class="phone-actions"><a class="chip-btn" href="${phoneLink()}">${text("Open phone player","פתיחת הנגן בטלפון")}</a>
    ${play ? `<a class="chip-btn" data-phone-play href="${card._esc(play)}">${text("Restart item on phone","ניגון הפריט מהתחלה בטלפון")}</a>` : ""}</div>
    ${available ? `<h3>${text("Move queue","העברת תור")}</h3>
    <label>${text("Phone in Music Assistant","הטלפון ב־Music Assistant")}<select class="settings-select" data-phone>${options(phone)}</select></label>
    <label>${text("Home speaker","רמקול בבית")}<select class="settings-select" data-room>${options(room)}</select></label>
    <div class="phone-actions"><button type="button" class="chip-btn" data-move="out">${text("Take my queue","לקחת את התור לטלפון")}</button>
    <button type="button" class="chip-btn" data-move="in">${text("Continue at home","להמשיך בבית")}</button></div>
    <p class="ma-feature-note" role="status"></p>` : ""}
  </section>`;
  body.querySelector("[data-phone-play]")?.addEventListener("click", e => {
    if (card._state.nowPlayingUri !== uri || !phoneAllowed(card)) {
      e.preventDefault();
      renderPhone(card, body);
    }
  });
  if (!available) return;
  const section = body.querySelector(".phone-handoff");
  const buttons = section.querySelectorAll("[data-move]");
  const selects = section.querySelectorAll("select");
  let busy = false;
  function refresh() {
    const valid = key === deviceKey(card) && phonePair(card,phone,room);
    buttons.forEach(b => { b.disabled = busy || !valid; });
    selects.forEach(s => { s.disabled = busy; });
    section.querySelector("[role=status]").textContent = valid
      ? card._m("This replaces the destination queue.","הפעולה מחליפה את התור ביעד.")
      : card._m("Select two available players. The phone must be outside a group.","בחרו שני נגנים זמינים. הטלפון צריך להיות מחוץ לקבוצה.");
  }
  section.querySelector("[data-phone]").onchange = e => {
    phone = e.target.value;
    try { if (key && key === deviceKey(card)) localStorage.setItem(key,phone); } catch { /* optional */ }
    refresh();
  };
  section.querySelector("[data-room]").onchange = e => { room = e.target.value; refresh(); };
  buttons.forEach(b => b.onclick = async () => {
    refresh();
    if (b.disabled) return;
    busy = true;
    refresh();
    const out = b.dataset.move === "out";
    try {
      const ok = await card._transferQueueBetween(out ? room : phone, out ? phone : room);
      if (ok && section.isConnected && card._state.menuPage === "phone_handoff") card._closeMobileMenu();
    } finally { busy = false; refresh(); }
  });
  refresh();
}
