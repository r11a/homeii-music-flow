import { describe, it, expect, vi } from "vitest";
import { maCommandAvailable, maCommandSupports, refreshMaCapabilities, maTargetId, mediaReference } from "../src/core/media/ma-capabilities.js";

describe("MA capability gates", () => {
  it("does not advertise unknown or denied new commands", () => {
    const card = {_state:{maCapabilities:{commands:{play:{available:true, permitted:false}, read:{available:true, permitted:null}}}}};
    expect(maCommandAvailable(card, "missing")).toBe(false);
    expect(maCommandAvailable(card, "play")).toBe(false);
    expect(maCommandAvailable(card, "read")).toBe(true);
    expect(maCommandAvailable(card, "missing", {allowUnknown:true})).toBe(true);
  });
  it("requires advertised parameter support and preserves provider identity", () => {
    const card = {_state:{maCapabilities:{commands:{play:{available:true,parameters:["start_item"]}}}}};
    expect(maCommandSupports(card,"play","start_item")).toBe(true);
    expect(maCommandSupports(card,"play","sort_field")).toBe(false);
    expect(mediaReference({uri:"spotify://track/abc"})).toEqual({media_type:"track",item_id:"abc",provider:"spotify"});
    expect(mediaReference({uri:"https://host/path"})).toBe(null);
  });
  it("honors reported command permissions for MA 2.10 guests", () => {
    const card = {_state:{maCapabilities:{user:{role:"guest"},commands:{"player_queues/play_media":{available:true,permitted:true},"players/cmd/stop":{available:true,permitted:false}}}}};
    expect(maCommandAvailable(card,"player_queues/play_media")).toBe(true);
    expect(maCommandAvailable(card,"players/cmd/stop",{allowUnknown:true})).toBe(false);
    expect(maCommandAvailable(card,"player_queues/shuffle",{allowUnknown:true})).toBe(true);
  });
  it("distinguishes failed discovery from a command absent in the server catalog", () => {
    const card = {_state:{maCapabilities:{discovery:{commands:false},commands:{}}}};
    expect(maCommandAvailable(card,"player_queues/play_media",{allowUnknown:true})).toBe(true);
    card._state.maCapabilities.discovery.commands=true;
    expect(maCommandAvailable(card,"player_queues/play_media",{allowUnknown:true})).toBe(false);
  });
  it("coalesces refreshes and does not replace state after engine selection changes", async () => {
    let finish;
    const card={_state:{engineInstanceId:"a"},_homeiiEngineCommand:vi.fn(()=>new Promise(resolve=>{finish=resolve;}))};
    const a=refreshMaCapabilities(card), b=refreshMaCapabilities(card);
    expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(1);
    card._state.engineInstanceId="b"; finish({commands:{}}); await Promise.all([a,b]);
    expect(card._state.maCapabilities).toBeUndefined();
  });
  it("resolves a native player instead of sending a HA entity to MA", () => {
    const card={_getSelectedPlayer:()=>({entity_id:"media_player.test",attributes:{mass_player_id:"uuid"}})};
    expect(maTargetId(card)).toBe("uuid");
    card._getSelectedPlayer=()=>({entity_id:"media_player.test",attributes:{mass_player_id:"media_player.native"}});
    expect(maTargetId(card)).toBe("media_player.native");
  });
});
