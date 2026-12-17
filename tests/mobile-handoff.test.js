// @vitest-environment jsdom
import {it,expect,vi,afterEach} from "vitest";
import {phoneAllowed,phoneLink,phonePair,renderPhone} from "../src/core/media/phone-handoff.js";
import {mainGroupVolume,mainVolumePercent,mainMuted,volumeGroupKey} from "../src/core/media/player-volume.js";
import {listeningHeatmap} from "../src/core/media/listening-statistics.js";
import {mountQueuePlaylistSave,renderSavedPlaylists} from "../src/core/media/playlist-actions.js";

function fixture() {
  const players=["room","phone","office"].map((entity_id,i)=>({entity_id,state:"idle",attributes:{volume_level:.2+i*.1}}));
  return {_state:{players,menuPage:"phone_handoff",selectedPlayer:"room",engineInstanceId:"one",engineProfileId:"default",
    maQueueState:{queue_id:"queue"},nowPlayingUri:"library://track/4"},
    _hass:{user:{id:"amy"}},_playerDisplayName:p=>p.entity_id,_playerByEntityId:id=>players.find(p=>p.entity_id===id),
    _m:t=>t,_esc:String,_transferQueueBetween:vi.fn().mockResolvedValue(true),_closeMobileMenu:vi.fn(),
    _currentSpeakerGroupMemberIds:id=>[id],_currentSpeakerGroupOwnerId:()=> "room",
    _groupAverageVolume:()=>40,_effectivePlayerVolumeLevel:()=>.2,_isGroupMuted:()=>true,_isMuted:()=>false};
}
function body() {
  const el=globalThis.document.createElement("div");globalThis.document.body.append(el);return el;
}
afterEach(()=>{globalThis.document.body.replaceChildren();globalThis.localStorage.clear();});
it("exposes only escaped MA IDs to the app",()=>{
  expect(phoneLink()).toContain("players?player=local");
  expect(phoneLink("library://track/12")).toBe("musicassistant://app/play?uri=library%3A%2F%2Ftrack%2F12&player=local&option=replace");
  for(const uri of ["https://track/abc","library://track/a?key=secret","spotify://track/a#b","file://track/a/b","spotify://playlist/id"])expect(phoneLink(uri)).toBe("");
});
it("refuses a stale, grouped, unavailable or restricted target",()=>{
  const c=fixture();expect(phonePair(c,"room","room")).toBe(false);
  c._state.players[1].state="unavailable";expect(phonePair(c,"phone","room")).toBe(false);
  c._state.players[1].state="idle";c._currentSpeakerGroupMemberIds=()=>["room","phone"];
  expect(phonePair(c,"phone","room")).toBe(false);
  c._isHotelMode=()=>true;expect(phoneAllowed(c)).toBe(false);
  c._isHotelMode=()=>false;c._pinnedPlayersExclusive=()=>true;expect(phoneAllowed(c)).toBe(false);
});
it.each([["out","room","phone"],["in","phone","room"]])("transfers %s only after explicit selection and one gesture",async(direction,source,target)=>{
  const c=fixture(),b=body();renderPhone(c,b);
  const phone=b.querySelector("[data-phone]"),button=b.querySelector("[data-move="+direction+"]");
  expect(button.disabled).toBe(true);phone.value="phone";phone.dispatchEvent(new Event("change"));
  button.click();button.click();await Promise.resolve();
  expect(c._transferQueueBetween).toHaveBeenCalledExactlyOnceWith(source,target);
  expect(c._closeMobileMenu).toHaveBeenCalledOnce();
  c._hass.user.id="other";renderPhone(c,b);expect(b.querySelector("[data-phone]").value).toBe("");
});
it("turns off main volume linking on group changes and never persists it",()=>{
  const c=fixture(),p=c._state.players[0];c._currentSpeakerGroupMemberIds=()=>["room","office"];
  expect(mainVolumePercent(c,p)).toBe(20);
  c._mainVolumeGroup=volumeGroupKey(c,p);expect(mainGroupVolume(c,p)).toBe(true);
  expect(mainMuted(c,p)).toBe(true);expect(mainVolumePercent(c,p)).toBe(40);
  c._currentSpeakerGroupMemberIds=()=>["room","phone"];expect(mainVolumePercent(c,p)).toBe(20);
  expect(c._mainVolumeGroup).toBe("");
});
it("groups local listening hours without changing the weekday or counting invalid rows",()=>{
  const b=body();b.innerHTML=listeningHeatmap(fixture(),[{weekday:0,hour:0,value:1},{weekday:0,hour:3,value:2},{weekday:6,hour:23,value:1},{weekday:0,hour:24,value:8}]);
  const cells=b.querySelectorAll(".activity-cell");expect(cells.length).toBe(42);expect(cells[0].textContent).toBe("3");
  expect(cells[41].textContent).toBe("1");expect(cells[6].textContent).toBe("");
});
it("uses the complete MA queue to create a new playlist once",async()=>{
  const b=body(),c=fixture();c._state.maCapabilities={commands:{"player_queues/save_as_playlist":{available:true}}};
  c._callEngineMaCommand=vi.fn().mockResolvedValue({});
  mountQueuePlaylistSave(c,b);b.querySelector("input").value=" Drive ";
  b.querySelector("button").click();b.querySelector("button").click();
  await Promise.resolve();expect(c._callEngineMaCommand).toHaveBeenCalledExactlyOnceWith("player_queues/save_as_playlist",{name:"Drive",queue_id:"queue"});
});
it("can exclude MA autoplay items from an Engine playlist, preserving order and repeats",async()=>{
  const b=body(),c=fixture();c._state.menuPage="saved_playlists";c._homeiiEngineCommand=vi.fn().mockResolvedValue([]);
  c._getNowPlayingQueueItems=()=>[{uri:"a"},{uri:"b",added_by_autoplay:true},{uri:"a"}];
  c._getQueueItemUri=item=>item.uri;c._ensureQueueSnapshot=vi.fn().mockResolvedValue(true);
  await renderSavedPlaylists(c,b);
  b.querySelector("input[name=name]").value="Mine";b.querySelector("input[name=curated]").checked=true;
  b.querySelector("button").click();await Promise.resolve();
  expect(c._homeiiEngineCommand).toHaveBeenCalledWith("playlists",{action:"save",name:"Mine",uris:["a","a"]});
});
