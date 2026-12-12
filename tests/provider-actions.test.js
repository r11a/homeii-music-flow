// @vitest-environment jsdom
/* global document */
import {describe,it,expect,vi} from "vitest";
import {providerActionEntries,providerActionsHtml,handleProviderAction} from "../src/core/media/provider-actions.js";
function setup(){
 const entry={uri:"library://track/2",media_type:"track",name:"Track"};
 const card={_state:{mobileQueueActionEntry:entry,maCapabilities:{discovery:{permissions:true},user:{scopes:["library.read"]},commands:{"providers/invoke_menu_action":{available:true},"share/generate":{available:true}},providers:[{instance_id:"test",available:true,name:"Provider",menu_actions:[{id:"save",label:"<script>bad</script>",scope:"library.write",media_types:["track"]},{id:"info",label:"Info",scope:"library.read",media_types:["track"]}]}]}},_esc:v=>String(v??"").replaceAll("<","&lt;").replaceAll('"',"&quot;"),_m:en=>en,_iconSvg:()=>"",_mediaControlFailureMessage:e=>e.message,_callEngineMaCommand:vi.fn()};
 return {card,entry};
}
describe("provider actions",()=>{
 it("filters actions by media type, permission and player requirement",()=>{
  const {card,entry}=setup();expect(providerActionEntries(card,entry).map(a=>a.id)).toEqual(["info"]);
  expect(providerActionsHtml(card,entry)).not.toContain("<script>");
  expect(providerActionEntries(card,{...entry,media_type:"album"})).toHaveLength(0);
 });
 it("never turns a provider script URL into a link",async()=>{
  const {card,entry}=setup();const body=document.createElement("div");document.body.replaceChildren(body);body.innerHTML=providerActionsHtml(card,entry);
  card._callEngineMaCommand.mockResolvedValue({open_url:"javascript:alert(1)",message:"<b>Done</b>"});
  await handleProviderAction(card,{target:body.querySelector('[data-provider-action="info"]')});
  expect(body.querySelector('a')).toBe(null);expect(body.querySelector('b')).toBe(null);expect(body.textContent).toContain("<b>Done</b>");
 });
 it("keeps share output scoped to the item the user opened",async()=>{
  const {card,entry}=setup();const body=document.createElement("div");document.body.replaceChildren(body);body.innerHTML=providerActionsHtml(card,entry);
  let resolve;card._callEngineMaCommand.mockImplementation(()=>new Promise(done=>{resolve=done;}));
  const task=handleProviderAction(card,{target:body.querySelector('[data-provider-share]')});card._state.mobileQueueActionEntry={uri:"other"};resolve("https://example.com/share");await task;
  expect(body.querySelector('a')).toBe(null);
 });
 it.each(["2.10.0","2.10.15"])("does not replace legacy favorites with unsupported MA %s provider actions",()=>{
  const {card,entry}=setup();
  card._state.maCapabilities.commands={
   "music/favorites/add_item":{available:true,parameters:["item"]},
   "music/favorites/remove_item":{available:true,parameters:["media_type","library_item_id"]},
  };
  card._state.maCapabilities.discovery.commands=true;
  expect(providerActionEntries(card,entry)).toEqual([]);
  expect(providerActionsHtml(card,entry)).toBe("");
  expect(card._callEngineMaCommand).not.toHaveBeenCalled();
 });
});
