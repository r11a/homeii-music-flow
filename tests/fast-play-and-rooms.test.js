// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";
import { quickPicks, readPins, togglePick } from "../src/core/media/quick-picks.js";
import { appendSearchResults } from "../src/core/media/library-window.js";
import { syncPanorama } from "../src/core/media/panorama-player.js";

const song = i=>({uri:`library://track/${i}`,media_type:"track",name:`Song ${i}`});
function setup(design = "immersive") {
  const card = globalThis.document.createElement("homeii-music-flow");
  card._init = vi.fn();
  card._refreshHomeiiEngineContext = vi.fn(async()=>({available:true}));
  card.setConfig({type:"custom:homeii-music-flow", settings_source:"visual", mobile_layout_mode:"full", player_design:design});
  card._build();
  globalThis.document.body.append(card);
  card._state.selectedPlayer = "a";
  card._state.players = ["a","b","c"].map(entity_id=>({entity_id,state:"idle",attributes:{friendly_name:entity_id,volume_level:.3,can_group_with:["a","b","c"]}}));
  card._state.mobileRecentHistory=[song(0),song(1)];
  card._visibleRecentHistoryItems=()=>card._state.mobileRecentHistory;
  return card;
}
beforeEach(()=>{
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia",()=>({matches:false}));
});
afterEach(()=>{
  globalThis.document.body.replaceChildren();
  globalThis.localStorage.clear();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each(["immersive","panorama","classic"])("keeps tap available and holds for one selection on %s",design=>{
  const card=setup(design);
  card._playMedia=vi.fn(async()=>true);
  card._openMobileMenu=vi.fn();
  const trigger=card.shadowRoot.querySelector("[data-pick-trigger]");
  trigger.click();
  expect(card._openMobileMenu).toHaveBeenCalledOnce();
  trigger.dispatchEvent(new globalThis.MouseEvent("pointerdown",{bubbles:true,button:0}));
  vi.advanceTimersByTime(320);
  const button=card.shadowRoot.querySelector("[data-pick]");
  expect(button).toBeTruthy();
  button.getBoundingClientRect=()=>({left:80,right:130,top:40,bottom:110});
  trigger.dispatchEvent(new globalThis.MouseEvent("pointerup",{bubbles:true,clientX:90,clientY:65}));
  trigger.dispatchEvent(new globalThis.MouseEvent("click",{detail:1,bubbles:true}));
  expect(card._openMobileMenu).toHaveBeenCalledOnce();
  expect(card._playMedia).toHaveBeenCalledOnce();
  expect(card._playMedia).toHaveBeenCalledWith(song(0).uri,"track","play",expect.objectContaining({quickPick:true}));
  expect(card.shadowRoot.querySelector(".pick-overlay")).toBeNull();
});

it("deduplicates shortcuts, respects user scope, removes a pin and ignores a room change",()=>{
  const card=setup();
  card._toastSuccess=vi.fn();
  expect(togglePick(card,song(1))).toBe(true);
  expect(quickPicks(card).map(p=>p.uri)).toEqual([song(1).uri,song(0).uri]);
  card._state.engineProfileId="guest";
  expect(readPins(card)).toEqual([]);
  card._state.engineProfileId="";
  card._playMedia=vi.fn();
  const trigger=card.shadowRoot.querySelector("[data-pick-trigger]");
  trigger.dispatchEvent(new globalThis.KeyboardEvent("keydown",{key:"ArrowUp"}));
  card._state.selectedPlayer="b";
  card.shadowRoot.querySelector("[data-pick]").click();
  expect(card._playMedia).not.toHaveBeenCalled();
  expect(togglePick(card,song(1))).toBe(true);
  expect(readPins(card)).toEqual([]);
});

it("extends the first library page without replacing filters and coalesces near-end taps",async()=>{
  const card=setup();
  Object.assign(card._state,{engineCapabilities:{library_pagination:true},menuOpen:true,menuPage:"library_tracks",mobileMediaLayout:"list"});
  const first=Array.from({length:60},(_,i)=>song(i));
  card._getLibrary=vi.fn(async()=>first);
  card._fetchLibrary=vi.fn(async()=>[song(59),song(60)]);
  card._applyMenuLibraryThemeFromItems=vi.fn();
  await card._renderMobileMenu();
  const body=card.$("mobileMenuBody");
  const shell=body.querySelector(".library-shell"), btn=body.querySelector("[data-library-load-more]");
  expect(btn).toBeTruthy();
  await Promise.all([btn._loadPage(),btn._loadPage()]);
  expect(card._fetchLibrary).toHaveBeenCalledTimes(1);
  expect(card._fetchLibrary.mock.calls[0][5].offset).toBe(60);
  expect(body.querySelector(".library-shell")).toBe(shell);
  expect(shell.querySelectorAll("[data-media-play]")).toHaveLength(61);
  expect(shell.querySelector("[data-library-load-more]")).toBeNull();
  await card._renderMobileMenu();
  expect(body.querySelectorAll("[data-media-play]")).toHaveLength(61);
});

it("does not replace an existing search tile when a provider arrives",()=>{
  const card=setup(), host=globalThis.document.createElement("div");
  appendSearchResults(card,host,{tracks:[song(1)]},{});
  const first=host.querySelector(".media-entry");
  appendSearchResults(card,host,{tracks:[song(1),song(2)],radio:[{...song(5),media_type:"radio"}]},{});
  expect(host.querySelector(".media-entry")).toBe(first);
  expect(host.querySelectorAll(".media-entry")).toHaveLength(3);
});

it("does not let a late queue transfer steal the selected room, and sends it only once",async()=>{
  const card=setup();
  let resolve;
  card._callMusicAssistantTransferQueue=vi.fn(()=>new Promise(done=>{resolve=done;}));
  card._selectPlayer=vi.fn();
  card._scheduleQueueRefreshAfterMutation=vi.fn();
  const request=card._transferQueueBetween("a","b");
  expect(await card._transferQueueBetween("a","b")).toBe(false);
  card._state.selectedPlayer="c";
  resolve(true);
  expect(await request).toBe(true);
  expect(card._callMusicAssistantTransferQueue).toHaveBeenCalledOnce();
  expect(card._selectPlayer).not.toHaveBeenCalled();
  expect(card._transferInProgress).toBe(false);
});

it("keeps the transfer picker open on failure and unlocks retry",async()=>{
  const card=setup();
  Object.assign(card._state,{menuPage:"transfer",menuOpen:true});
  card._transferQueueTo=vi.fn(async()=>false);
  card._closeMobileMenu=vi.fn();
  const target=globalThis.document.createElement("button");
  target.dataset.menuTransfer="b";
  await card._handleMobileMenuClick({target,stopPropagation:vi.fn(),preventDefault:vi.fn()});
  expect(card._closeMobileMenu).not.toHaveBeenCalled();
  expect(target.disabled).toBe(false);
});

it("cancels a late local socket and keeps the disconnected state",async()=>{
  const card=setup();
  let ready;
  card._assertLocalSendspinConfig=vi.fn();
  card._loadLocalSendspinModule=async()=>({SendspinPlayer:class {}});
  card._openAuthenticatedSendspinSocket=vi.fn(()=>new Promise(resolve=>{ready=resolve;}));
  card._refreshEnginePlayers=async()=>[];
  card._loadPlayers=vi.fn();
  const pending=card._startLocalSendspinPlayer();
  await vi.advanceTimersByTimeAsync(0);
  expect(ready).toBeTypeOf("function");
  card._disconnectThisDevicePlayer();
  const late={close:vi.fn()};
  ready(late);
  await pending;
  expect(late.close).toHaveBeenCalledOnce();
  expect(card._state.localSendspinStatus).toBe("disconnected");
  expect(card._localSendspinConnected).toBe(false);
});

it("plays the exact Panorama item without rebuilding the queue",async()=>{
  const card=setup("panorama");
  Object.defineProperty(card.$("panoramaPreview"),"offsetWidth",{value:460});
  card._state.maQueueState={current_index:0};
  card._state.queueItems=[0,1].map(i=>({sort_index:i,queue_item_id:"id"+i,media_item:song(i)}));
  card._playQueueItem=vi.fn(async()=>true);
  syncPanorama(card);
  card.shadowRoot.querySelector("[data-panorama-track]").click();
  expect(card._playQueueItem).toHaveBeenCalledWith("id1",song(1).uri,"track",1);
});

async function rooms() {
  const card=setup();
  card._loadPlayers=vi.fn();
  card._transferQueueBetween=vi.fn(async()=>true);
  card._applySpeakerGroupFor=vi.fn(async()=>true);
  card._currentSpeakerGroupOwnerId=id=>id;
  card._currentSpeakerGroupMemberIds=id=>[id];
  card._getAvailableGroupPlayers=()=>card._state.players;
  Object.assign(card._state,{menuPage:"players",menuOpen:true});
  await card._renderMobileMenu();
  return card;
}

it("uses the screen fan for room controls, with no duplicate transfer or implicit selection",async()=>{
  const card=await rooms();
  const tile=card.shadowRoot.querySelector('[data-group-player="b"]');
  const trigger=tile.querySelector("[data-room-actions]");
  expect(tile.querySelector(".room-action-controls").hidden).toBe(true);
  trigger.click();
  const fan=card.shadowRoot.querySelector(".room-actions-fan");
  expect(fan.hidden).toBe(false);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  fan.querySelector('[data-immersive-action="move"]').click();
  expect(card._transferQueueBetween).toHaveBeenCalledWith("a","b");
  expect(card._transferQueueBetween).toHaveBeenCalledTimes(1);
  expect(card._state.selectedPlayer).toBe("a");
  expect(fan.hidden).toBe(true);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
});

it("updates room actions when changing target and rejects an obsolete source",async()=>{
  const card=await rooms();
  const root=card.shadowRoot;
  root.querySelector('[data-group-player="b"] [data-room-actions]').click();
  root.querySelector('[data-group-player="c"] [data-room-actions]').click();
  expect(root.querySelectorAll(".room-focus")).toHaveLength(1);
  card._state.selectedPlayer="b";
  root.querySelector('.room-actions-fan [data-immersive-action="join"]').click();
  expect(card._applySpeakerGroupFor).not.toHaveBeenCalled();
  root.querySelector('[data-group-player="c"] [data-room-actions]').click();
  root.querySelector('.room-actions-fan [data-immersive-action="join"]').click();
  expect(card._applySpeakerGroupFor).toHaveBeenCalledWith("b",["b","c"]);
});

import { refreshShortcuts } from "../src/core/media/shortcut-sync.js";
import { pinnedRadios } from "../src/core/media/radio-shortcuts.js";

it.each(["immersive","panorama"])("routes configured relay actions from %s and hides them in hotel mode",async design=>{
  const card=setup(design);
  card._state.powerButtonEnabled=true;
  card._state.powerButtonAction="toggle";
  card._state.powerButtonEntity="switch.amplifier";
  card._state.powerButtonName="DAC";
  card._hass={callService:vi.fn()};
  card._toastSuccess=vi.fn();
  card.$("immersiveActionsToggle").click();
  const relay=card.shadowRoot.querySelector('[data-immersive-action="auxiliary:0"]');
  expect(relay?.title).toBe("DAC");
  relay.click();
  await vi.advanceTimersByTimeAsync(350);
  expect(card._hass.callService).toHaveBeenCalledWith("switch","toggle",{entity_id:"switch.amplifier"});
  card._isHotelMode=()=>true;
  card.$("immersiveActionsToggle").click();
  expect(card.shadowRoot.querySelector('[data-immersive-action="auxiliary:0"]')).toBeNull();
});

it("uses English casing for the Engine gate inside Turkish HA",()=>{
  const card=setup();
  card._state.lang="tr";
  card._build();
  expect(card.shadowRoot.querySelector(".card").lang).toBe("tr");
  card._renderHomeiiEngineRequiredScreen({requiredConnections:{ok:false}});
  expect(card.shadowRoot.querySelector(".engine-gate-list strong").closest("[lang]").lang).toBe("en");
});

it("syncs pins across devices, isolates scope changes and preserves device pins",async()=>{
  const a=setup(),b=setup();
  let data={radio:[{uri:"library://radio/9",name:"Test"}],picks:[],revision:0};
  for(const c of [a,b]){
    c._hass={user:{id:"me"}};
    c._toastSuccess=vi.fn();c._toastError=vi.fn();
    c._state.engineCapabilities={media_shortcuts:true};
    c._homeiiEngineCommand=vi.fn(async(cmd,p)=>{
      if(cmd==="shortcuts/set")data={...data,[p.kind]:p.items,revision:data.revision+1};
      return data;
    });
  }
  expect(togglePick(a,song(3))).toBe(true);
  a._config.shortcut_scope=b._config.shortcut_scope="user";
  await refreshShortcuts(a);
  expect(readPins(a)).toEqual([]);
  expect(await togglePick(a,song(5))).toBe(true);
  await refreshShortcuts(b);
  expect(readPins(b)[0].uri).toBe(song(5).uri);
  expect(pinnedRadios(b)).toEqual(data.radio);
  b._config.shortcut_scope="global";
  expect(readPins(b)).toEqual([]);
  expect(await togglePick(b,song(6))).toBe(false);
  a._config.shortcut_scope="device";
  expect(readPins(a)[0].uri).toBe(song(3).uri);
});

it("replaces only the selected pin from a full fan without starting playback",async()=>{
  const card=setup("panorama");
  card._toastSuccess=vi.fn();
  card._playMedia=vi.fn();
  for(let i=0;i<5;i++)togglePick(card,song(i));
  const before=readPins(card);
  const find=selector=>card.shadowRoot.querySelector(selector);
  card._fetchLibrary=vi.fn(async()=>[song(9)]);
  find("[data-pick-trigger]").dispatchEvent(new globalThis.KeyboardEvent("keydown",{key:"ArrowUp"}));
  expect(card.shadowRoot.querySelectorAll("[data-pick]")).toHaveLength(5);
  find("[data-add]").click();
  find("[data-pick='1']").click();
  await vi.advanceTimersByTimeAsync(1);
  expect(readPins(card)).toEqual(before);
  find(".pick-result").click();
  await vi.advanceTimersByTimeAsync(1);
  expect(readPins(card).map(p=>p.uri)).toEqual([song(9).uri,...before.filter((_,i)=>i!==1).map(p=>p.uri)]);
  find(".pick-fan [data-close]").click();
  expect(find(".pick-overlay")).toBeNull();
  expect(card._playMedia).not.toHaveBeenCalled();
});
