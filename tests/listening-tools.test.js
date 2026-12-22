// @vitest-environment jsdom
/* global document */
import {describe, it, expect, vi} from "vitest";
import {renderListeningTools, setArtworkLighting} from "../src/core/media/listening-tools.js";

import {savedSpeakerGroupsHtml} from "../src/core/media/saved-speaker-groups.js";

function setup(page) {
  const body = document.createElement("div"); document.body.replaceChildren(body);
  const card = {_state:{menuPage:page}, _m:en=>en, _esc:value=>String(value).replaceAll("<","&lt;"), _mediaControlFailureMessage:error=>error.message};
  return {body,card};
}
describe("listening tools", () => {
  it.each([undefined,{discovery:{commands:true},commands:{}}])("keeps existing Engine tools when MA has no newer commands",async(capabilities)=>{
    const {body,card}=setup("smart");card._iconSvg=()=>"";
    card._state.maCapabilities=capabilities;
    card._state.engineCapabilities={timers:true,announcements:true,artwork_lighting:true,playback_statistics:true};
    await renderListeningTools(card,body,"smart");
    const pages=[...body.querySelectorAll('[data-menu-nav]')].map(button=>button.dataset.menuNav);
    for(const page of ["sleep_timer","announcements","lighting","playback_stats"])expect(pages).toContain(page);
    for(const page of ["smart_mixes","live_sources","listening_progress","ma_assistant"])expect(pages).not.toContain(page);
  });
  it("keeps Engine lighting payloads compatible without MA lighting discovery",async()=>{
    const {body,card}=setup("lighting");card._state.selectedPlayer="media_player.kitchen";
    card._state.engineCapabilities={artwork_lighting:true};
    card._hass={states:{"light.kitchen":{attributes:{friendly_name:"Kitchen light",supported_color_modes:["rgb"]}}}};
    card._ambientLightEnabled=()=>true;card._ambientLightEntitiesForPlayer=()=>["light.kitchen"];
    card._ambientLightBrightness=()=>70;card._ambientLightTransition=()=>2;card._ambientLightCooldown=()=>8;
    card._settingsPill=()=>'<button data-setting-ambient-light>Toggle</button>';
    const snapshot={rules:{"media_player.kitchen":{lights:["light.kitchen"],enabled:true,brightness:70,transition:2,cooldown:8}}};
    card._homeiiEngineCommand=vi.fn().mockResolvedValue(snapshot);
    await renderListeningTools(card,body,"lighting");
    expect(body.querySelector('[name="owner"]')).toBeNull();expect(body.querySelector('[data-setting-ambient-light]')).not.toBeNull();
    body.querySelector("form").dispatchEvent(new globalThis.Event("submit",{cancelable:true,bubbles:true}));await Promise.resolve();
    expect(card._homeiiEngineCommand).toHaveBeenLastCalledWith("lighting/set",{player:"media_player.kitchen",lights:["light.kitchen"],enabled:true,brightness:70,transition:2,cooldown:8});
    await setArtworkLighting(card,false);
    expect(card._homeiiEngineCommand).toHaveBeenLastCalledWith("lighting/set",{player:"media_player.kitchen",lights:["light.kitchen"],enabled:false,brightness:70,transition:2,cooldown:8});
  });
  it("keeps MA account statistics usable when Engine player totals fail", async()=>{
    const {body,card}=setup("playback_stats");
    card._state.maCapabilities={commands:{"statistics/top_items":{available:true}}};
    card._homeiiEngineGetPlaybackStats=vi.fn().mockRejectedValue(new Error("Totals offline"));
    card._callEngineMaCommand=vi.fn().mockResolvedValue([{item:{name:"Artist One"},play_count:4}]);
    await renderListeningTools(card,body,"playback_stats");
    expect(body.textContent).toContain("Artist One");
    expect(body.querySelector('select')).not.toBeNull();
    expect(card._callEngineMaCommand.mock.calls.every(([,args])=>!('all_users' in args) && !('users' in args))).toBe(true);
  });
  it("discards statistics arriving after navigation", async () => {
    const {body,card} = setup("playback_stats"); let resolve;
    card._homeiiEngineGetPlaybackStats = () => new Promise(done=>{resolve=done;});
    const pending = renderListeningTools(card,body,"playback_stats");
    card._state.menuPage="players"; body.textContent="Players";
    resolve({today_minutes:12}); await pending;
    expect(body.textContent).toBe("Players");
  });
  it("shows actual Engine totals and readable failures", async () => {
    const {body,card} = setup("playback_stats");
    card._homeiiEngineGetPlaybackStats = vi.fn().mockResolvedValue({today_minutes:12,today_sessions:2,players_today:[{friendly_name:"Kitchen",minutes:12}]});
    await renderListeningTools(card,body,"playback_stats");
    expect(body.querySelector(".listening-stats-row").textContent).toContain("Kitchen");
    card._homeiiEngineGetPlaybackStats.mockRejectedValue(new Error("Engine offline"));
    await renderListeningTools(card,body,"playback_stats");
    expect(body.querySelector('[role="alert"]').textContent).toBe("Engine offline");
  });
  it("tries favorites first and explains how to populate an empty radio library", async () => {
    const {body,card} = setup("favorite_radios");
    card._fetchLibrary=vi.fn().mockResolvedValue([]); card._mediaItemsListHtml=()=>"";
    await renderListeningTools(card,body,"favorite_radios");
    expect(card._fetchLibrary).toHaveBeenCalledWith("radio","sort_name",250,true);
    expect(card._fetchLibrary).toHaveBeenNthCalledWith(2,"radio","sort_name",250,false);
    expect(body.textContent).toContain("Add stations to your Music Assistant radio library");
  });
  it("offers library stations for pinning when no favorites have been marked", async () => {
    const {body,card}=setup("favorite_radios");
    card._fetchLibrary=vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([{name:'Radio One',uri:'library://radio/1'}]);
    card._lsKey=key=>`pin-fallback-${key}`;card._mediaItemsListHtml=()=>'';
    await renderListeningTools(card,body,"favorite_radios");
    expect(body.querySelector('[data-radio-pin]')).not.toBeNull();
    expect(body.querySelector('details').open).toBe(true);
  });
  it("keeps the master volume above members and persists presets across reopening", async () => {
    const {body,card} = setup("group_volume");
    const ids = ["arc","pair","kitchen"];
    const saved = [];
    Object.assign(card._state, {selectedPlayer:ids[0],engineCapabilities:{saved_speaker_groups:true}});
    Object.assign(card, {
      _hass:{user:{is_admin:true}},
      _getSelectedPlayer:()=>({entity_id:ids[0]}),
      _playerGroupMemberIds:()=>ids,
      _currentSpeakerGroupOwnerId:()=>ids[0],
      _currentSpeakerGroupMemberIds:()=>ids,
      _playerByEntityId:id=>id, _playerDisplayName:id=>id,
      _homeiiEngineCommand:vi.fn(async (cmd,payload)=>{
        if (payload.action==="save") saved.push({...payload,id:"rooms"});
        return saved;
      }),
      _iconSvg:()=>"",
      _groupMenuHtml:()=>savedSpeakerGroupsHtml(card,ids[0],ids,"<p>Active speakers</p>")
        + '<details class="group-volume-card" data-group-volume-panel><input data-group-volume></details>'
        + '<div class="players-premium-grid">'+ids.map(id=>'<div><input data-menu-group-player="'+id+'"></div>').join("")+'</div>'
    });
    const open = async () => {
      await renderListeningTools(card,body,"group_volume");
      expect(body.firstElementChild.querySelector("[data-group-volume]")).not.toBeNull();
      expect(body.firstElementChild.open).toBe(true);
      expect(body.querySelectorAll("[data-menu-group-player]")).toHaveLength(3);
      const presets=body.querySelector("[data-saved-speaker-groups]");
      expect(presets.open).toBe(false);
      body.querySelector("[data-open-group-save]").click();
      expect(presets.open).toBe(true);
      await vi.waitFor(()=>expect(presets.querySelector("[data-saved-speaker-group-list]").textContent).toBeTruthy());
    };
    await open();
    body.querySelector('input[name="name"]').value="Downstairs";
    body.querySelector("form button").click();
    await vi.waitFor(()=>expect(body.textContent).toContain("Group saved"));
    expect(saved).toEqual([{id:"rooms",kind:"speaker_group",action:"save",name:"Downstairs",player:"arc",members:["pair","kitchen"]}]);
    await open();
    expect(body.querySelector("[data-saved-speaker-group-list]").textContent).toContain("Downstairs");
  });
  it("reuses the existing group volume controls", async () => {
    const {body,card} = setup("group_volume");
    card._getSelectedPlayer=()=>({entity_id:"a"}); card._playerGroupMemberIds=()=>["a","b"];
    card._groupMenuHtml=()=>'<div>Members</div><details class="group-volume-card" data-group-volume-panel><input data-group-volume></details>';
    await renderListeningTools(card,body,"group_volume");
    expect(body.querySelector("details").open).toBe(true);
    expect(body.textContent).not.toContain("Members");
    expect(body.querySelector("[data-group-volume]")).not.toBeNull();
  });
});

it("recommendations use MA folders and reject late navigation responses",async()=>{
 const {body,card}=setup("recommendations");let finish;
 card._loadRecommendationFolders=vi.fn(()=>new Promise(resolve=>{finish=resolve;}));
 card._flattenNativeRecommendations=vi.fn(()=>[]);
 const request=renderListeningTools(card,body,"recommendations");card._state.menuPage="players";body.textContent="Players";finish([]);await request;
 expect(body.textContent).toBe("Players");expect(card._flattenNativeRecommendations).not.toHaveBeenCalled();
});
it("system screensaver settings save directly to the Engine only on submit",async()=>{
 const {body,card}=setup("system_screensaver");
 card._homeiiEngineCommand=vi.fn().mockResolvedValue({config:{enabled:true,timeout_seconds:120,mode:"clock"}});
 await renderListeningTools(card,body,"system_screensaver");
 const form=body.querySelector('form');form.elements.timeout_seconds.value="180";
 expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(1);
 form.dispatchEvent(new globalThis.Event("submit",{bubbles:true,cancelable:true}));await Promise.resolve();
 expect(card._homeiiEngineCommand).toHaveBeenLastCalledWith("screensaver/set",{enabled:true,timeout_seconds:180,mode:"clock",message:"",clock_mode:"digital",show_artwork:true,auto_lyrics_when_playing:true});
});
it("group volume retains disconnected members for reconnection but never leaks across owners",async()=>{
 const {body,card}=setup("group_volume");let owner="a",members=["a","b"];
 card._getSelectedPlayer=()=>({entity_id:owner});card._playerGroupMemberIds=()=>members;
 card._groupMenuHtml=()=>'<details class="group-volume-card" data-group-volume-panel></details><div class="players-premium-grid"><div><input data-menu-group-player="a"></div><div><input data-menu-group-player="b"></div><div><input data-menu-group-player="c"></div></div>';
 await renderListeningTools(card,body,"group_volume");members=["a"];await renderListeningTools(card,body,"group_volume");expect(body.querySelectorAll('[data-menu-group-player]')).toHaveLength(2);
 owner="c";members=["c"];await renderListeningTools(card,body,"group_volume");expect(body.querySelectorAll('[data-menu-group-player]')).toHaveLength(1);expect(body.querySelector('[data-menu-group-player]').dataset.menuGroupPlayer).toBe("c");
});
