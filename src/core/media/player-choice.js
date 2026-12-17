import { bindImmersivePlayer } from "./immersive-player.js";
import { actionIconSvg } from "./action-menu.js";
import { isPlayerAvailable, isStaticGroupPlayer } from "../state/players.js";
import { playerVolumeControlsHtml } from "./player-volume.js";

function joinRestriction(card, ownerId, target) {
  const owner = card._playerByEntityId?.(ownerId);
  const members = card._currentSpeakerGroupMemberIds?.(ownerId) || [ownerId];
  if (!isPlayerAvailable(owner) || !isPlayerAvailable(target)) return card._m("Player unavailable", "הנגן אינו זמין");
  if (members.includes(target.entity_id)) return card._m("Already in this group", "כבר בקבוצה הזאת");
  if ((card._currentSpeakerGroupMemberIds?.(target.entity_id) || []).length > 1) {
    return card._m("Disconnect this player from its group first", "יש לנתק תחילה את הנגן מהקבוצה שלו");
  }
  const compatible = owner.attributes?.can_group_with;
  const targetIds = [target.entity_id, target.mass_player_id, target.raw_player_id, target.attributes?.mass_player_id, target.attributes?.raw_player_id].filter(Boolean);
  if (!Array.isArray(compatible) && !isStaticGroupPlayer(owner)) {
    return card._m("Sync compatibility is unknown", "אין מידע על תאימות הסנכרון");
  }
  if (isStaticGroupPlayer(owner) || !targetIds.some(id => compatible.includes(id))) {
    return card._m("Can't sync with the current player", "אי אפשר לסנכרן עם הנגן הנוכחי");
  }
  return "";
}

function playerActionsHtml(card, player, active, available) {
  const source = card._state.selectedPlayer;
  if (!source || !available || card._isHotelMode?.()) return "";
  const owner = card._currentSpeakerGroupOwnerId?.(source) || source;
  const members = card._currentSpeakerGroupMemberIds?.(owner) || [owner];
  if (members.length > 1 && members.includes(player.entity_id)) {
    if (isStaticGroupPlayer(card._playerByEntityId?.(owner)) || player.entity_id === owner) return "";
    return `<div class="player-choice-actions"><button type="button" data-group-quick="${card._esc(player.entity_id)}">${actionIconSvg(card,"speaker_group")}${card._esc(card._m("Leave group","ניתוק מהקבוצה"))}</button></div>`;
  }
  if (active) return "";
  const reason = joinRestriction(card, owner, player);
  const move = card._m("Move queue here", "העבר תור לכאן");
  const join = card._m("Add to group", "הוסף לקבוצה");
  const id = card._esc(player.entity_id);
  return `<div class="player-choice-actions">
    <button type="button" data-player-move="${id}">${actionIconSvg(card,"queue_transfer")}${card._esc(move)}</button>
    ${isStaticGroupPlayer(player) ? "" : `<button type="button" data-player-join="${id}" ${reason ? `disabled title="${card._esc(reason)}" aria-label="${card._esc(`${join}. ${reason}`)}"` : ""}>${actionIconSvg(card,"speaker_group")}${card._esc(join)}</button>${reason ? `<small>${card._esc(reason)}</small>` : ""}`}
  </div>`;
}

// Selection stays separate from playback controls; use the existing selection handler.
export function playerChoiceHtml(card, player, { attrs, active, available, name, track, art, pinHtml }) {
  const state = card._playerStateLabel(player);
  const hotel = card._isHotelMode?.();
  const canGroup = available && !hotel && card._getAvailableGroupPlayers?.().some(item => item.entity_id === player.entity_id);
  const members = (card._currentSpeakerGroupMemberIds?.(player.entity_id) || [player.entity_id])
    .map(id => card._state.players?.find(item => item.entity_id === id)).filter(isPlayerAvailable);
  const grouped = members.length > 1;
  const owner = grouped && members.find(item => item.entity_id === card._currentSpeakerGroupOwnerId?.(player.entity_id));
  const groupName = owner ? card._playerDisplayName(owner) : card._m("Group", "קבוצה");
  const groupLabel = owner?.entity_id === player.entity_id ? card._m("Group leader", "מוביל קבוצה") : card._m("Connected to", "מחובר אל") + ` ${groupName}`;
  const volume = available && !hotel ? playerVolumeControlsHtml(card, player, { mutedReadout:true }) : "";
  const showActions = available && !hotel;
  return `<div data-group-player="${card._esc(player.entity_id)}" class="player-choice-card ${active ? "selected" : ""} ${player.state === "playing" ? "is-playing" : ""} ${grouped ? "is-grouped" : ""} ${available ? "" : "unavailable"}">
    <button type="button" class="player-choice-button" ${attrs} aria-pressed="${active}" ${available ? "" : "disabled"}>
      <span class="player-choice-symbol" ${canGroup ? `data-group-drag-art draggable="true" title="${card._esc(card._m("Drag onto another player to connect", "גרור לנגן אחר לחיבור"))}"` : ''}>${art ? card._imgHtml(art, "", { fallbackIcon: "speaker" }) : actionIconSvg(card, "speaker")}</span>
      <span class="player-choice-details">
        <span class="player-choice-heading"><span class="player-choice-name" dir="auto" title="${card._esc(name)}">${card._esc(name)}</span>${active ? `<span class="player-choice-selected" aria-hidden="true" title="${card._esc(card._m("Selected", "נבחר"))}">${actionIconSvg(card,"check")}</span>` : ""}</span>
        <span class="player-choice-state">${player.state === "playing" ? '<span class="player-choice-eq" aria-hidden="true"><i></i><i></i><i></i></span>' : '<i aria-hidden="true"></i>'}${card._esc(state)}</span>
        <span class="player-choice-track" dir="auto" title="${card._esc(track || '')}">${available && track ? card._esc(track) : "&nbsp;"}</span>
      </span>
    </button>
    ${showActions ? `<div class="player-choice-tools"><button class="player-group-drag" type="button" data-room-actions ${canGroup ? 'data-group-drag draggable="true"' : ''} aria-expanded="false" title="${card._esc(card._m("Player actions","פעולות נגן"))}" aria-label="${card._esc(name+" · "+card._m("Player actions","פעולות נגן"))}">${actionIconSvg(card,card.$?.("panoramaLayout") ? "more" : "fan")}</button></div>
      <div class="room-action-controls" hidden>${canGroup ? `<button type="button" data-player-group-open="${card._esc(player.entity_id)}">${card._esc(card._m("Group","קבוצה"))}</button>` : ""}${pinHtml || ""}${playerActionsHtml(card,player,active,available)}</div>` : ""}
    ${grouped ? `<div class="player-choice-group" title="${card._esc(members.map(item => card._playerDisplayName(item)).join(' · '))}"><span class="player-choice-members" aria-hidden="true">${members.slice(0,3).map(item => {
      const image = card._playerArtworkUrl?.(item,180);
      return `<span class="player-choice-member">${image ? card._imgHtml(image,"",{fallbackIcon:"speaker"}) : actionIconSvg(card,"speaker")}</span>`;
    }).join('')}${members.length > 3 ? `<span class="player-choice-member">+${members.length - 3}</span>` : ''}</span><span>${card._esc(groupLabel)}</span></div>` : ""}
    ${volume ? `<div class="player-choice-level">${volume}</div>` : ""}
  </div>`;
}

export function bindPlayerGrouping(card, host) {
  if (host._playerGroupingBound) return;
  host._playerGroupingBound = true;
  let source = "", pointer = null, target = null, busy = false, preview = null;
  let suppressClickUntil = 0;
  let origin = null;
  const movePreview = event => {
    if (!preview) return;
    const box = host.getBoundingClientRect();
    preview.style.left = `${event.clientX - box.left + host.scrollLeft}px`;
    preview.style.top = `${event.clientY - box.top + host.scrollTop - 42}px`;
  };
  const startPreview = (row, event) => {
    preview?.remove(); preview = document.createElement("div");
    preview.className = "player-group-preview";
    preview.setAttribute("aria-hidden","true");
    const symbol = row.querySelector(".player-choice-symbol,.player-premium-art")?.cloneNode(true);
    if (symbol) preview.append(symbol);
    const name = document.createElement("span"); name.textContent = row.querySelector(".player-choice-name,.player-premium-name")?.textContent || "";
    preview.append(name); host.append(preview); movePreview(event);
  };
  const clear = () => {
    if (pointer !== null && host.hasPointerCapture?.(pointer)) host.releasePointerCapture(pointer);
    host.querySelectorAll(".group-drop-target,.group-drag-source").forEach(node => node.classList.remove("group-drop-target","group-drag-source"));
    preview?.remove(); preview = null;
    source = ""; pointer = null; target = null; origin = null;
  };
  const mark = row => {
    if (target === row) return;
    target?.classList.remove("group-drop-target");
    target = row?.dataset.groupPlayer !== source ? row : null;
    target?.classList.add("group-drop-target");
  };
  const apply = async () => {
    const from = source, to = target?.dataset.groupPlayer;
    const selectedAtDrop = card._state?.selectedPlayer;
    const targetRow = target;
    clear();
    const allowed = card._getAvailableGroupPlayers().map(player => player.entity_id);
    if (busy || !to || to === from || !allowed.includes(from) || !allowed.includes(to)) return;
    if (card._currentSpeakerGroupMemberIds(from).length > 1) {
      card._toastError(card._m("Disconnect this player from its group first.", "יש לנתק תחילה את הנגן מהקבוצה שלו.")); return;
    }
    busy = true; host.setAttribute("aria-busy","true");
    targetRow?.classList.add("group-connecting");
    const status = document.createElement("div"); status.className = "player-group-status";
    status.setAttribute("role","status"); status.textContent = card._m("Connecting players…", "מחבר נגנים…");
    targetRow?.append(status);
    try {
      const owner = card._currentSpeakerGroupOwnerId?.(to) || to;
      const targetPlayer = card._playerByEntityId?.(from);
      if (targetPlayer && Array.isArray(card._playerByEntityId?.(owner)?.attributes?.can_group_with)) {
        const reason = joinRestriction(card,owner,targetPlayer);
        if (reason) { card._toastError(reason); return; }
      }
      const members = [...new Set([...card._currentSpeakerGroupMemberIds(owner),from])];
      if (card._state) card._state.pendingGroupOwnerRemoval = false;
      const ok = await card._applySpeakerGroupFor(owner, members);
      if (ok) {
        targetRow?.classList.add("group-connected");
        card._toastSuccess(card._m("Players connected", "הנגנים חוברו"));
        setTimeout(() => targetRow?.classList.remove("group-connected"), 700);
        setTimeout(() => {
          if (card._state?.selectedPlayer !== selectedAtDrop || card._state?.menuOpen === false
              || !["players","players_active","group"].includes(card._state?.menuPage)) return;
          card._selectPlayer?.(card._currentSpeakerGroupOwnerId?.(to) || to, true);
          card._openMobileMenu?.("group");
        }, 350);
      }
    } catch(error) { card._toastError(card._mediaControlFailureMessage(error)); }
    finally { busy = false; host.removeAttribute("aria-busy"); status.remove(); targetRow?.classList.remove("group-connecting"); }
  };
  host.addEventListener("dragstart", event => {
    if (pointer !== null) { event.preventDefault(); return; }
    if (busy || !event.target.closest("[data-group-drag],[data-group-drag-art]")) return;
    const row=event.target.closest("[data-group-player]");source = row.dataset.groupPlayer;
    event.dataTransfer.setData("text/plain",source);
    startPreview(row,event);
    event.dataTransfer.setDragImage?.(preview,110,32);
    const image=preview;setTimeout(()=>{if(image)image.hidden=true;},0);
  });
  host.addEventListener("dragover", event => { if (source) { event.preventDefault(); mark(event.target.closest("[data-group-player]")); } });
  host.addEventListener("drop", event => { if (source) { event.preventDefault(); void apply(); } });
  host.addEventListener("dragend", () => {suppressClickUntil=Date.now()+400;clear();});
  host.addEventListener("pointerdown", event => {
    if (busy || pointer !== null || (event.button != null && event.button !== 0) || !event.target.closest("[data-group-drag],[data-group-drag-art]")) return;
    const row = event.target.closest("[data-group-player]"); source = row.dataset.groupPlayer;
    origin = { x:event.clientX, y:event.clientY, row };
    pointer = event.pointerId;
  });
  host.addEventListener("pointermove", event => {
    if (pointer !== event.pointerId) return;
    if (!preview) {
      if (Math.hypot(event.clientX-origin.x,event.clientY-origin.y) < 6) return;
      // Capture only an actual drag. Capturing pointerdown retargets a normal
      // click to the host, swallowing both the group button and artwork tap.
      host.setPointerCapture?.(pointer);
      startPreview(origin.row,event);
      origin.row.classList.add("group-drag-source");
    }
    suppressClickUntil=Date.now()+400;
    movePreview(event);
    mark([...host.querySelectorAll("[data-group-player]")].find(row => { const r=row.getBoundingClientRect(); return event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom; }));
  });
  host.addEventListener("pointerup", event => {
    if (pointer !== event.pointerId) return;
    if (!preview) { clear(); return; }
    suppressClickUntil=Date.now()+400;
    event.preventDefault();
    void apply();
  });
  host.addEventListener("pointercancel", clear);
  host.addEventListener("pointerleave", () => { if (!preview) clear(); });
  host.addEventListener("click", async event => {
    if(Date.now()<suppressClickUntil){event.preventDefault();event.stopPropagation();return;}
    const trigger = event.target.closest("[data-room-actions]");
    if (trigger) {
      event.stopPropagation();
      event.preventDefault();
      if (!busy) {
        if (host.closest(".panorama-panel")) toggleRoomActions(host, trigger);
        else openRoomWheel(card, host, trigger);
      }
      return;
    }
    const openFan = host.parentElement?.querySelector(".room-actions-fan:not([hidden])");
    if (openFan) openFan._closeFan();
    const playerAction = event.target.closest("[data-player-move],[data-player-join]");
    if (playerAction) {
      event.preventDefault();
      event.stopPropagation();
      if (busy || playerAction.disabled || card._isHotelMode?.()) return;
      const source = card._state.selectedPlayer;
      const targetId = playerAction.dataset.playerMove || playerAction.dataset.playerJoin;
      const target = card._playerByEntityId(targetId);
      if (!source || source === targetId || !isPlayerAvailable(target)) return;
      busy = true;
      playerAction.disabled = true;
      playerAction.setAttribute("aria-busy","true");
      try {
        if (playerAction.hasAttribute("data-player-move")) {
          await card._transferQueueBetween(source, targetId);
        } else {
          const owner = card._currentSpeakerGroupOwnerId(source) || source;
          const reason = joinRestriction(card, owner, target);
          if (reason) { card._toastError(reason); return; }
          card._state.pendingGroupOwnerRemoval = false;
          if (await card._applySpeakerGroupFor(owner, [...card._currentSpeakerGroupMemberIds(owner), targetId])) {
            card._toastSuccess(card._m("Players connected", "הנגנים חוברו"));
          }
        }
        if (["players", "players_active"].includes(card._state.menuPage)) await card._renderMobileMenu();
      } catch (error) {
        card._toastError(card._mediaControlFailureMessage(error));
      } finally {
        busy = false;
        playerAction.removeAttribute("aria-busy");
        playerAction.disabled = false;
      }
      return;
    }
    const groupButton = event.target.closest("[data-player-group-open]");
    if (groupButton) {
      event.preventDefault(); event.stopPropagation();
      const id = groupButton.dataset.playerGroupOpen;
      if (busy || !card._getAvailableGroupPlayers().some(player => player.entity_id === id)) return;
      const owner = card._currentSpeakerGroupOwnerId(id) || id;
      if (card._state.selectedPlayer !== owner) card._selectPlayer(owner,true);
      if (card._state.selectedPlayer === owner) card._openMobileMenu("group");
      return;
    }
    const quick = event.target.closest("[data-group-quick]");
    if (quick) {
      event.preventDefault(); event.stopPropagation();
      if (busy) return;
      const id=quick.dataset.groupQuick;
      const selected=card._state.selectedPlayer;
      const owner=card._currentSpeakerGroupOwnerId(selected) || selected;
      const members=card._currentSpeakerGroupMemberIds(owner);
      if (!owner || id===owner) return;
      if (!members.includes(id) && card._currentSpeakerGroupMemberIds(id).length > 1) {
        card._toastError(card._m("Disconnect this player from its group first.", "יש לנתק תחילה את הנגן מהקבוצה שלו.")); return;
      }
      busy=true; quick.disabled=true; quick.setAttribute("aria-busy","true");
      try {
        card._state.pendingGroupOwnerRemoval=false;
        await card._applySpeakerGroupFor(owner, members.includes(id) ? members.filter(member=>member!==id) : [...members,id]);
        if (["players","players_active","group","group_volume"].includes(card._state.menuPage)) card._renderMobileMenu();
      } catch(error) { card._toastError(card._mediaControlFailureMessage(error)); }
      finally {busy=false;quick.disabled=false;quick.removeAttribute("aria-busy");}
      return;
    }
    if (event.target.closest("[data-group-drag]")) { event.preventDefault(); event.stopPropagation(); }
  }, true);
}

// In split view keep the transport and the controls for a room together.
// Reuse the actual controls so capability checks and click handlers stay shared.
function toggleRoomActions(host, trigger) {
  const tile = trigger.closest("[data-group-player]");
  const actions = tile?.querySelector(".room-action-controls");
  if (!actions) return;
  const expanding = actions.hidden;
  host.querySelectorAll(".room-action-controls:not([hidden])").forEach(other => {
    other.hidden = true;
    other.closest("[data-group-player]").querySelector("[data-room-actions]").setAttribute("aria-expanded","false");
  });
  if (!expanding) return;
  actions.hidden = false;
  trigger.setAttribute("aria-expanded","true");
  tile.onkeydown = event => {
    if (event.key !== "Escape" || actions.hidden) return;
    event.stopPropagation();
    event.preventDefault();
    actions.hidden = true;
    trigger.setAttribute("aria-expanded","false");
    trigger.focus({preventScroll:true});
  };
  actions.scrollIntoView?.({block:"nearest",inline:"nearest"});
}

// Reuse the active screen's dock, wheel geometry, touch handling and theme.
// Each shortcut activates the existing room control after checking its identity.
export function openRoomWheel(card, host, trigger) {
  const dock = host.parentElement?.querySelector(":scope > .screen-dock");
  const tile = trigger.closest("[data-group-player]");
  if (!dock || !tile || card._isHotelMode?.()) return;
  const source = card._state.selectedPlayer;
  const target = tile.dataset.groupPlayer;
  const name = tile.querySelector(".player-choice-name").textContent;
  const room = card._selectedPlayerName();
  const label = source === target ? name : [room,name].map(value=>"\u2068"+value+"\u2069").join(card._isHebrew() ? "  ←  " : "  →  ");
  let fan = dock.querySelector(".room-actions-fan");
  if (!fan) {
    fan = globalThis.document.createElement("div");
    fan.hidden = true;
    fan.className = "immersive-fan room-actions-fan";
    fan.setAttribute("role","group");
    fan.innerHTML = `<div class="immersive-fan-actions"></div><div class="immersive-fan-navigation"><button data-fan-step="-1" aria-label="${card._esc(card._m("Previous","הקודם"))}">‹</button><span class="immersive-page-status" aria-live="polite"></span><button type="button" data-room-close>${card._esc(card._m("Close","סגירה"))}</button><button data-fan-step="1" aria-label="${card._esc(card._m("Next","הבא"))}">›</button></div>`;
    dock.append(fan);
    const toggle = globalThis.document.createElement("button");
    fan._toggle = toggle;
    fan.querySelector("[data-room-close]").onclick = () => fan._closeFan();
    bindImmersivePlayer(card,{
      fan,toggle,host:host.parentElement,context:()=>"room_actions",
      pages:()=>[fan._room?.actions || []],
      onClose:()=>{
        const previous = fan._room;
        if (!previous) return;
        previous.trigger.setAttribute("aria-expanded","false");
        previous.trigger.closest("[data-group-player]")?.classList.remove("room-focus");
        if (fan.contains(card.shadowRoot.activeElement)) previous.trigger.focus({preventScroll:true});
        fan._room = null;
      },
      onAction:(id,context)=>{
        if (!context || sourceGone(card,context)) return;
        const action = context.actions.find(item=>item.id===id);
        if (!action?.control?.isConnected) return;
        if (action.control.disabled) { card._toast(action.control.title); return; }
        action.control.click();
      },
      actionContext:()=>fan._room,
    });
  }
  const same = fan._room?.trigger === trigger && !fan.hidden;
  fan._closeFan();
  if (same) return;
  const actions=[];
  const add = (selector,id,icon,en,he) => {
    const control=tile.querySelector(selector);
    if (control) actions.push({id,icon,control,label:card._m(en,he)});
  };
  add("[data-menu-player]","choose","speaker",source===target?"Now playing":"Select",source===target?"לנגן":"בחירה");
  add("[data-player-move]","move","queue_transfer","Move queue","העברת תור");
  add("[data-player-join]","join","group_add","Join","חיבור");
  add("[data-group-quick]","leave","group_remove","Leave","ניתוק");
  add("[data-player-group-open]","manage","speaker_group","Group","קבוצה");
  const pinned=tile.querySelector("[data-front-pin-player]")?.getAttribute("aria-pressed")==="true";
  add("[data-front-pin-player]","pin","pin",pinned?"Unpin":"Pin",pinned?"ביטול נעיצה":"נעיצה");
  fan._room = {trigger,source,actions,label};
  fan.setAttribute("aria-label",label);
  trigger.setAttribute("aria-expanded","true");
  tile.classList.add("room-focus");
  fan._toggle.click();
}

function sourceGone(card,context) {
  return !context.trigger.isConnected || context.source!==card._state.selectedPlayer
    || !["players","players_active"].includes(card._state.menuPage) || card._isHotelMode?.();
}
