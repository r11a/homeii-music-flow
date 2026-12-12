// @vitest-environment jsdom
/* global document */
import {describe,it,expect,vi} from "vitest";
import {renderAdvancedMa, smartMixRules, mountNativeTimer} from "../src/core/media/advanced-ma.js";
const flush = async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
function setup(page, commands={}) {
  const body=document.createElement("div");document.body.replaceChildren(body);
  const card={_state:{menuPage:page,selectedPlayer:"media_player.kitchen",maCapabilities:{commands}},
    _m:en=>en,_esc:v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;"),
    _selectedPlayerName:()=>"Kitchen",_getSelectedPlayer:()=>({entity_id:"media_player.kitchen",attributes:{mass_player_id:"kitchen-id"}}),
    _getCurrentMediaUri:()=>"library://track/21",_mediaControlFailureMessage:e=>e.message,
    _callEngineMaCommand:vi.fn().mockResolvedValue([]),_homeiiEngineCommand:vi.fn().mockResolvedValue({timers:[]}),
    _playMediaOnPlayer:vi.fn().mockResolvedValue(true)};
  return {card,body};
}
describe("MA feature flows",()=>{
  it("builds bounded mix rules and rejects inverted date filters",()=>{
    expect(smartMixRules({seed:"spotify://track/a",favorites:true,limit:30,unplayedDays:7})).toMatchObject({seed_track_uris:["spotify://track/a"],favorites_only:true,limit:30,last_played_before_value:7});
    expect(()=>smartMixRules({yearFrom:2020,yearTo:1990})).toThrow();
  });
  it("opens live inputs on the selected player, never silently redirecting to the source owner",async()=>{
    const {card,body}=setup("live_sources",{"music/live_sources":{available:true},"players/cmd/select_source":{available:true}});
    card._callEngineMaCommand.mockResolvedValueOnce([{id:"line-in",name:"Turntable",owner_player_id:"amp",is_input:true}]);
    await renderAdvancedMa(card,body,"live_sources");body.querySelector('[data-live-source]').click();await flush();
    expect(card._callEngineMaCommand).toHaveBeenLastCalledWith("players/cmd/select_source",{player_id:"kitchen-id",source:"line-in"});
  });
  it("does not apply a late source action to a different player",async()=>{
    const {card,body}=setup("live_sources",{"music/live_sources":{available:true}});
    card._callEngineMaCommand.mockResolvedValueOnce([{uri:"radio://radio/1",name:"News"}]);
    await renderAdvancedMa(card,body,"live_sources");card._state.selectedPlayer="media_player.other";
    body.querySelector('[data-live-source]').click();await flush();expect(card._playMediaOnPlayer).not.toHaveBeenCalled();
  });
  it("native end-item timer is explicit and cannot leave an Engine timer racing it",async()=>{
    const {card,body}=setup("sleep_timer",{"players/sleep_timer/set":{available:true,parameters:["mode"]},"players/sleep_timer/get":{available:true}});
    card._state.engineCapabilities={native_sleep_timers:true};
    await mountNativeTimer(card,body);
    body.querySelector('[data-native-mode]').value="end_of_item";body.querySelector("form").dispatchEvent(new Event("submit",{cancelable:true,bubbles:true}));await flush();
    expect(card._homeiiEngineCommand).toHaveBeenCalledWith("timers/set",{player:"media_player.kitchen",scope:"music_assistant",mode:"end_of_item"});
  });
  it("does not expose smart mixes on unknown capabilities",async()=>{
    const {card,body}=setup("smart_mixes");await renderAdvancedMa(card,body,"smart_mixes");
    expect(card._callEngineMaCommand).not.toHaveBeenCalled();expect(body.querySelector("form")).toBe(null);
  });
  it.each([undefined,false])("does not expose MCP controls without confirmed server support (%s)",async(mcp)=>{
    const {card,body}=setup("ma_assistant");card._state.maCapabilities.features={mcp};
    await renderAdvancedMa(card,body,"ma_assistant");
    expect(body.querySelector("form")).toBeNull();
    expect(body.textContent).toContain("does not currently provide this feature");
  });
  it("uses the existing Assist transport when an MA 2.10 MCP provider is confirmed",async()=>{
    const {card,body}=setup("ma_assistant");card._state.maCapabilities.features={mcp:true};
    card._voiceAssistantAgentOptions=()=>[{value:"conversation.music",label:"Music"}];
    card._callHomeAssistantWs=vi.fn().mockResolvedValue({});card._assistResponseSpeech=()=>"Request received";
    await renderAdvancedMa(card,body,"ma_assistant");
    const form=body.querySelector("form");form.elements.agent.value="conversation.music";form.elements.request.value="Play jazz";
    form.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));await flush();
    expect(card._callHomeAssistantWs).toHaveBeenCalledWith(expect.objectContaining({type:"conversation/process",agent_id:"conversation.music",text:expect.stringContaining("player_id: kitchen-id")}),{timeoutMs:60000});
    expect(body.textContent).toContain("Request received");
  });
  it("shows actual MCP protocol health separately from provider detection and agent access",async()=>{
    const {card,body}=setup("ma_assistant");card._state.maCapabilities.features={mcp:true};
    card._homeiiEngineCommand=vi.fn().mockResolvedValue({status:"timeout"});
    await renderAdvancedMa(card,body,"ma_assistant");await flush();
    expect(card._homeiiEngineCommand).toHaveBeenCalledWith("mcp/status",{}, {timeoutMs:20000});
    expect(body.querySelector('[data-mcp-health]').textContent).toMatch(/not finish/i);
    expect(body.querySelector('[data-mcp-health]').dataset.state).toBe("warning");
  });
  it.each([{}, {"players/sleep_timer/set":{available:true,parameters:["player_id","seconds"]}}])("leaves existing duration timers intact when end modes are unavailable",async(commands)=>{
    const {card,body}=setup("sleep_timer",commands);card._state.engineCapabilities={native_sleep_timers:true};
    body.innerHTML='<form data-legacy-timer><button>Set duration timer</button></form>';const legacy=body.firstElementChild;
    await mountNativeTimer(card,body);
    expect(body.children).toHaveLength(1);expect(body.firstElementChild).toBe(legacy);
    expect(card._homeiiEngineCommand).not.toHaveBeenCalled();
  });
  it("keeps new timer modes hidden when the connected Engine does not support native timers",async()=>{
    const {card,body}=setup("sleep_timer",{"players/sleep_timer/set":{available:true,parameters:["mode"]}});
    await mountNativeTimer(card,body);
    expect(body.querySelector("form")).toBeNull();expect(card._homeiiEngineCommand).not.toHaveBeenCalled();
  });
  it("does not report a missing native timer when its optional read failed",async()=>{
    const {card,body}=setup("sleep_timer",{"players/sleep_timer/set":{available:true,parameters:["mode"]}});
    card._state.engineCapabilities={native_sleep_timers:true};
    card._homeiiEngineCommand.mockResolvedValue({timers:[],native_timer_error:{code:"ma_unavailable"}});
    await mountNativeTimer(card,body);
    expect(body.querySelector('[role="status"]').textContent).toContain("state is unknown");
    expect(body.textContent).not.toContain("No active MA timer");
  });
  it("removes a bookmark from its provider copy, never the library id",async()=>{
    const commands={"music/bookmarks":{available:true},"music/remove_bookmark":{available:true}};
    const {card,body}=setup("listening_progress",commands);
    card._state.maQueueState={current_item:{media_item:{uri:"library://audiobook/21",media_type:"audiobook",name:"Book"}}};
    card._getCurrentMediaUri=()=>"library://audiobook/21";
    card._callEngineMaCommand.mockResolvedValueOnce([{name:"Chapter 2",start:600,provider_instance:"books-one",item_id:"copy-8"}]);
    await renderAdvancedMa(card,body,"listening_progress");body.querySelector('[data-bookmark-remove]').click();await flush();
    expect(card._callEngineMaCommand).toHaveBeenCalledWith("music/remove_bookmark",{media_type:"audiobook",provider_instance_id:"books-one",provider_item_id:"copy-8",start:600});
  });
});
