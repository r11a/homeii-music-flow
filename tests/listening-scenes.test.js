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
