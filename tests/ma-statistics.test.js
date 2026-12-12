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
 expect(body.textContent).toContain("7 plays");expect(body.textContent).toContain("Jazz");body.remove();
});
