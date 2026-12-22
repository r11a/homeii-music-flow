// @vitest-environment jsdom
import {it,expect,vi} from "vitest";
import {renderListeningScenes} from "../src/core/media/listening-scenes.js";
import {bindSavedSpeakerGroups, savedSpeakerGroupsHtml, savedSpeakerGroupShortcutsHtml} from "../src/core/media/saved-speaker-groups.js";
const {document,Event}=globalThis;
function fixture(admin=true){
 const body=document.createElement("div");document.body.append(body);
 const card={_state:{menuPage:"listening_scenes",selectedPlayer:"media_player.kitchen",players:[{entity_id:"media_player.kitchen",state:"idle",attributes:{friendly_name:"Kitchen"}}]},_hass:{user:{is_admin:admin},states:{}},_m:a=>a,_esc:String,_iconSvg:()=>"",_playerDisplayName:p=>p?.attributes?.friendly_name,_mediaControlFailureMessage:String,_homeiiEngineCommand:vi.fn(async()=>[])};
 return {card,body};
}
it("saves one scene with selected player and a 1 percent volume",async()=>{
 const {card,body}=fixture();await renderListeningScenes(card,body);
 expect(body.querySelector("form")).toBeNull();
 body.querySelector("[data-create-scene]").click();
 const form=body.querySelector("form");form.elements.scene_name.value="Morning";form.elements.media.value="library://playlist/one";form.elements.volume.value="1";
 form.dispatchEvent(new Event("submit",{cancelable:true}));form.dispatchEvent(new Event("submit",{cancelable:true}));
 await vi.waitFor(()=>expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(3));
 expect(card._homeiiEngineCommand.mock.calls[1]).toEqual(["scenes",{action:"save",name:"Morning",player:"media_player.kitchen",media_id:"library://playlist/one",volume:1,members:[],lights:[]}]);body.remove();
});
it("does not offer shared editing to a non-admin",async()=>{
 const {card,body}=fixture(false);await renderListeningScenes(card,body);expect(body.querySelector("form")).toBeNull();body.remove();
});
it("ignores responses after leaving the scene screen",async()=>{
 const {card,body}=fixture();let finish;card._homeiiEngineCommand.mockImplementation(()=>new Promise(resolve=>finish=resolve));
 const pending=renderListeningScenes(card,body);card._state.menuPage="players";body.textContent="Players";finish([]);await pending;expect(body.textContent).toBe("Players");body.remove();
});

it("recalls a saved speaker group and reports unavailable speakers", async () => {
 const {card,body}=fixture();
 const owner="media_player.kitchen";
 const preset={id:"preset",name:"Downstairs",player:owner,members:["media_player.hall","media_player.lounge"]};
 card._state.menuPage="group";
 card._state.engineCapabilities={saved_speaker_groups:true};
 card._playerByEntityId=id=>({attributes:{friendly_name:id.split(".").at(-1)}});
 card._waitForSpeakerGroupConfirmation=vi.fn(async()=>({ok:true}));
 card._toast=vi.fn();
 card._homeiiEngineCommand.mockImplementation(async (_command,payload)=>payload.action==="list"
  ? [preset] : {owner,members:["media_player.hall"],missing:["media_player.lounge"],incompatible:[]});
 body.innerHTML=savedSpeakerGroupsHtml(card,owner,[owner,...preset.members]);
 bindSavedSpeakerGroups(card,body);
 body.querySelector("details").open=true;
 await vi.waitFor(()=>expect(body.querySelector("[data-recall-speaker-group]")).not.toBeNull());
 body.querySelector("[data-recall-speaker-group]").click();
 await vi.waitFor(()=>expect(card._toast).toHaveBeenCalledWith("Unavailable speakers: lounge"));
 expect(card._waitForSpeakerGroupConfirmation).toHaveBeenCalledWith(owner,[owner,"media_player.hall"]);
 body.remove();
});

it("loads picker shortcuts immediately and reports the confirmed and missing speakers", async () => {
 const {card,body}=fixture(false);
 const owner="media_player.kitchen";
 const member="media_player.hall";
 const unavailable="media_player.lounge";
 card._state.menuPage="players";
 card._state.engineCapabilities={saved_speaker_groups:true};
 card._playerByEntityId=id=>({attributes:{friendly_name:id.split(".").at(-1)}});
 card._waitForSpeakerGroupConfirmation=vi.fn(async()=>({ok:true}));
 card._toast=vi.fn();
 card._homeiiEngineCommand.mockImplementation(async (_command,payload)=>payload.action==="list"
  ? [{id:"preset",name:"Downstairs",player:owner,members:[member,unavailable]}]
  : {owner,members:[member],missing:[unavailable],incompatible:[]});
 body.innerHTML=savedSpeakerGroupShortcutsHtml(card);
 bindSavedSpeakerGroups(card,body);
 await vi.waitFor(()=>expect(body.querySelector("[data-recall-speaker-group]")).not.toBeNull());
 expect(body.querySelector("section").hidden).toBe(false);
 expect(body.querySelector("[data-delete-speaker-group]")).toBeNull();
 body.querySelector("[data-recall-speaker-group]").click();
 await vi.waitFor(()=>expect(card._toast).toHaveBeenCalledWith("Connected speakers: kitchen, hall · Unavailable speakers: lounge"));
 expect(card._waitForSpeakerGroupConfirmation).toHaveBeenCalledWith(owner,[owner,member]);
 body.remove();
});

it("cancels an edit without saving or playing, and never reuses its id for a new scene",async()=>{
 const {card,body}=fixture();
 const scene={id:"morning",name:"Morning",media_id:"library://playlist/3",player:"media_player.kitchen",volume:0,members:["media_player.den"],lights:["light.studio"]};
 card._homeiiEngineCommand.mockResolvedValue([scene]);
 await renderListeningScenes(card,body);
 body.querySelector("[data-edit-scene]").click();
 const edit=body.querySelector("form");
 expect(edit.elements.volume.value).toBe("0");
 expect(edit.elements.media.value).toBe(scene.media_id);
 expect(edit.querySelector("[name=light]:checked").value).toBe("light.studio");
 expect(edit.querySelector("[name=member]:checked").value).toBe("media_player.den");
 edit.querySelector("[data-scene-cancel]").click();
 expect(body.querySelector("form")).toBeNull();
 expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(1);
 body.querySelector("[data-create-scene]").click();
 const form=body.querySelector("form");
 expect(form.elements.scene_name.value).toBe("");
 expect(form.elements.volume.value).toBe("");
 expect(form.querySelector("[data-delete-scene]")).toBeNull();
 body.remove();
});
it("chooses music by name, preserves zero and omits the lead from group members",async()=>{
 const {card,body}=fixture();
 card._state.players.push({entity_id:"media_player.hall",state:"idle",attributes:{friendly_name:"Hall"}});
 card._getCurrentMediaUri=()=>"library://track/1";
 card._getLibrary=vi.fn(async()=>[{name:"Morning jazz",uri:"library://playlist/77"}]);
 await renderListeningScenes(card,body);
 body.querySelector("[data-create-scene]").click();
 const form=body.querySelector("form");
 form.querySelector("[data-source=playlist]").click();
 await vi.waitFor(()=>expect(form.querySelector("[data-track]")?.textContent).toContain("Morning jazz"));
 form.querySelector("[data-track]").click();
 expect(form.elements.media.value).toBe("library://playlist/77");
 const slider=form.querySelector("[type=range]");
 slider.value="0";
 slider.dispatchEvent(new Event("input"));
 form.elements.scene_name.value="Morning jazz";
 form.querySelectorAll("[name=member]").forEach(input=>input.checked=true);
 expect(form.querySelector("select")).toBeNull();
 const leads=form.querySelectorAll('[role=radiogroup] input[name=player]');
 expect(leads[0].checked).toBe(true);
 leads[1].parentElement.click();
 expect(leads[1].checked).toBe(true);
 expect(form.querySelector('[name=member][value="media_player.hall"]').checked).toBe(false);
 form.dispatchEvent(new Event("submit",{cancelable:true}));
 expect(card._homeiiEngineCommand.mock.calls[1]).toEqual(["scenes",{action:"save",media_id:"library://playlist/77",name:"Morning jazz",volume:0,player:"media_player.hall",members:["media_player.kitchen"],lights:[]}]);
 body.remove();
});
it("keeps the latest list after re-opening and only runs when requested",async()=>{
 const {card,body}=fixture(false);
 let finish;
 card._homeiiEngineCommand.mockImplementationOnce(()=>new Promise(resolve=>finish=resolve))
  .mockResolvedValueOnce([{id:"current",name:"Evening",player:"media_player.kitchen",members:[]}])
  .mockResolvedValueOnce({ok:true});
 const pending=renderListeningScenes(card,body);
 await renderListeningScenes(card,body);
 finish([]);
 await pending;
 const play=body.querySelector("[data-run-scene]");
 expect(play.dataset.runScene).toBe("current");
 play.click();play.click();
 expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(3);
 expect(card._homeiiEngineCommand).toHaveBeenLastCalledWith("scenes",{action:"run",scene_id:"current"},{timeoutMs:20000,required:true});
 body.remove();
});

it("keeps the current queue accessible when a scene is waiting on Spotify",async()=>{
 const {card,body}=fixture(false);
 card._homeiiEngineCommand.mockResolvedValueOnce([{id:"slow",name:"Slow playlist",player:"media_player.kitchen",members:[]}])
  .mockResolvedValueOnce({ok:false,failed_step:"playback",code:"ma_playlist_delayed"});
 card._mediaControlFailureMessage=err=>err.code==="ma_playlist_delayed"?"Spotify delayed":"Error";
 await renderListeningScenes(card,body);
 const play=body.querySelector("[data-run-scene]");
 await play.onclick();
 expect(body.querySelector("[role=status]").textContent).toBe("Spotify delayed");
 expect(play.disabled).toBe(false);
 body.remove();
});
it("handles a scene with no available players",async()=>{
 const {card,body}=fixture();
 card._state.players=[];
 await renderListeningScenes(card,body);
 body.querySelector("[data-create-scene]").click();
 const form=body.querySelector("form");
 form.elements.media.value="library://playlist/1";
 form.dispatchEvent(new Event("submit",{cancelable:true}));
 expect(form.querySelector("[role=status]").textContent).toBe("Choose a player");
 expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(1);
 body.remove();
});

it("identifies a busy light owner without retrying the music",async()=>{
 const {card,body}=fixture(false);
 card._hass.states["media_player.den"]={attributes:{friendly_name:"Den"}};
 card._homeiiEngineCommand.mockResolvedValueOnce([{id:"jazz",name:"Jazz",player:"media_player.kitchen",lights:["light.desk"]}])
  .mockResolvedValueOnce({ok:false,completed:["playback"],failed_step:"lighting",code:"scene_light_busy",lighting_player:"media_player.den"});
 await renderListeningScenes(card,body);
 await body.querySelector("[data-run-scene]").onclick();
 expect(body.querySelector("[role=status]").textContent).toContain("Lighting is in use by Den");
 expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(2);
 body.remove();
});
it("waits for actual lighting status before reporting success",async()=>{
 const {card,body}=fixture(false);
 card._state.engineCapabilities={artwork_lighting:true};
 card._homeiiEngineCommand.mockResolvedValueOnce([{id:"jazz",name:"Jazz",player:"media_player.kitchen",lights:["light.desk"]}])
  .mockResolvedValueOnce({ok:true,completed:["playback","lighting"]})
  .mockResolvedValueOnce({status:{"media_player.kitchen":{state:"waiting"}}})
  .mockResolvedValueOnce({status:{"media_player.kitchen":{state:"active"}}});
 vi.useFakeTimers();
 try {
  await renderListeningScenes(card,body);
  await body.querySelector("[data-run-scene]").onclick();
  await vi.advanceTimersByTimeAsync(700);
  expect(body.querySelector("[role=status]").textContent).toBe("Updating lighting…");
  await vi.advanceTimersByTimeAsync(2600);
  expect(body.querySelector("[role=status]").textContent).toBe("Lighting follows the artwork");
  expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(4);
 } finally {vi.useRealTimers();body.remove();}
});
it("opens the current group form and saves confirmed members only on submit", async()=>{
 const {card,body}=fixture();
 const owner=card._state.selectedPlayer, members=[owner,"media_player.hall"];
 card._state.engineCapabilities={saved_speaker_groups:true,saved_speaker_volumes:true};
 let finishList;
 card._homeiiEngineCommand.mockImplementationOnce(()=>new Promise(resolve=>{finishList=resolve;}));
 card._state.pendingGroupSelections=["media_player.other"];
 card._currentSpeakerGroupOwnerId=()=>owner;
 card._currentSpeakerGroupMemberIds=()=>members;
 body.innerHTML=savedSpeakerGroupsHtml(card,owner,members,"<p>Kitchen · Hall</p>");
 bindSavedSpeakerGroups(card,body);
 body.querySelector("[data-open-group-save]").click();
 const form=body.querySelector("form");
 expect(body.querySelector("details").open).toBe(true);
 expect(document.activeElement).toBe(form.elements.name);
 expect(card._homeiiEngineCommand).not.toHaveBeenCalled();
 await vi.waitFor(()=>expect(finishList).toBeTypeOf("function"));
 form.elements.name.value="Home";
 form.elements.saveLevels.checked=true;
 form.requestSubmit();
 await vi.waitFor(()=>expect(body.textContent).toContain("Group saved"));
 finishList([{id:"old",name:"Stale group",player:owner,members:[]}]);
 await new Promise(resolve=>setTimeout(resolve,0));
 expect(body.textContent).not.toContain("Stale group");
 expect(card._homeiiEngineCommand).toHaveBeenCalledWith("scenes",{kind:"speaker_group",action:"save",player:owner,members:members.slice(1),name:"Home",save_levels:true},expect.anything());
 body.remove();
});
it("keeps group names but hides the save shortcut when saving is unavailable",()=>{
 const {card,body}=fixture(false);
 const render=(members=["a","b"])=>{
  body.innerHTML=savedSpeakerGroupsHtml(card,"a",members,"Kitchen");
  expect(body.textContent).toContain("Kitchen");
  expect(body.querySelector("[data-open-group-save],form")).toBeNull();
 };
 card._state.engineCapabilities={saved_speaker_groups:true};
 render();
 card._hass.user.is_admin=true;
 render(["a"]);
 card._isHotelMode=()=>true;
 render();
 card._isHotelMode=()=>false;
 card._state.engineCapabilities={};
 render();
 body.remove();
});
