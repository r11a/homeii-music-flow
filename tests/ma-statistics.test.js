// @vitest-environment jsdom
import {it, expect, vi} from "vitest";
import {renderListeningTools} from "../src/core/media/listening-tools.js";
it.each([undefined,{discovery:{commands:true},commands:{}}])("keeps Engine statistics when native MA statistics are unavailable",async(maCapabilities)=>{
 const body=globalThis.document.createElement("div");globalThis.document.body.append(body);
 const card={_state:{menuPage:"playback_stats",maCapabilities},_m:a=>a,_esc:String,
 _homeiiEngineGetPlaybackStats:vi.fn().mockResolvedValue({today_minutes:12,today_sessions:2}),_callEngineMaCommand:vi.fn()};
 await renderListeningTools(card,body,"playback_stats");
 expect(body.textContent).toContain("Player activity today");expect(body.textContent).toContain("12");
 expect(body.querySelector('[data-stats-period]')).toBeNull();expect(card._callEngineMaCommand).not.toHaveBeenCalled();body.remove();
});
it("renders MA 2.11 nested ranking items in the Home Assistant timezone", async()=>{
 const body=globalThis.document.createElement("div");globalThis.document.body.append(body);
 const card={_state:{menuPage:"playback_stats",maCapabilities:{commands:{"statistics/top_items":{available:true},"statistics/genre_distribution":{available:true}}}},_hass:{config:{time_zone:"Asia/Jerusalem"}},_m:a=>a,_esc:String,
 _homeiiEngineGetPlaybackStats:async()=>({today_minutes:10,today_sessions:1}),
 _callEngineMaCommand:vi.fn(async command=>command.endsWith("genre_distribution") ? [{name:"Jazz",value:3}] : [{item:{name:"Beautiful track"},play_count:7}])};
 await renderListeningTools(card,body,"playback_stats");
 await vi.waitFor(()=>expect(body.textContent).toContain("Beautiful track"));
 expect(card._callEngineMaCommand).toHaveBeenCalledWith("statistics/top_items",{media_type:"track",period:"week",limit:8,timezone:"Asia/Jerusalem"});
 expect(body.textContent).toContain("7 plays");expect(body.textContent).toContain("Jazz");
 const select=body.querySelector("select");
 const change=value=>{select.value=value;select.dispatchEvent(new globalThis.Event("change"));};
 const n=card._callEngineMaCommand.mock.calls.length;
 change("month");change("week");change("month");
 await vi.waitFor(()=>expect(body.textContent).toContain("Beautiful track"));
 expect(card._callEngineMaCommand).toHaveBeenCalledTimes(n*2);
 card._engineSessionGeneration=2;change("year");
 expect(card._callEngineMaCommand).toHaveBeenCalledTimes(n*2);
 body.remove();
});

it("opens My Flow without playback and only loads account statistics on demand",async()=>{
  const body=globalThis.document.createElement("div");globalThis.document.body.append(body);
  const song={uri:"library://track/1",name:"Song",media_type:"track"};
  const card={_state:{menuPage:"playback_stats",selectedPlayer:"media_player.room",engineCapabilities:{my_flow:true}},
    _m:a=>a,_i18n:a=>a,_esc:String,_artUrl:vi.fn(()=>""),_iconSvg:()=>"",_normalizeSearchItem:a=>a,
    _isHebrew:()=>false,_playAll:vi.fn(),_selectedPlayerName:()=>"Room",_homeiiEngineGetPlaybackStats:vi.fn().mockResolvedValue({today_minutes:12}),
    _homeiiEngineCommand:vi.fn(async()=>({tracks:[song],rooms:[],mixes:{repeat:[0]},days:[],previous:0,tracking:null}))};
  await renderListeningTools(card,body,"playback_stats");
  expect(body.querySelector("[data-mf-room]")).toBeNull();
  body.querySelector("[data-mf-mix]").click();
  expect(card._playAll).not.toHaveBeenCalled();
  body.querySelector(".mf-start").click();
  expect(card._playAll).toHaveBeenCalledWith([expect.objectContaining(song)]);
  expect(card._homeiiEngineGetPlaybackStats).not.toHaveBeenCalled();
  expect(body.querySelector(".mf-week")).toBeNull();
  body.querySelector("[data-mf-tab=stats]").click();
  body.querySelector("[data-mf-tab=home]").click();
  body.querySelector("[data-mf-tab=stats]").click();
  expect(body.querySelectorAll(".mf-week")).toHaveLength(1);
  expect(card._artUrl).toHaveBeenCalledOnce();
  expect(card._homeiiEngineGetPlaybackStats).toHaveBeenCalledOnce();
  body.remove();
});
