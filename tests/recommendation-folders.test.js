// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { createHomeiiBaseMusicCard } from "../src/core/base-music-card.js";

it("loads MA 2.11 lazy recommendation rows and preserves already populated rows", async () => {
  const proto=createHomeiiBaseMusicCard({}).prototype;
  const track={uri:"spotify://track/one",media_type:"track",name:"One"};
  const folders=[{provider:"spotify",item_id:"for_you",media_type:"folder",name:"For you",items:[]},{provider:"library",item_id:"recent",items:[track]}];
  const card={_recommendationFolderItems:proto._recommendationFolderItems,_callEngineMaCommand:vi.fn(async(command)=>command==="music/recommendations"?folders:[track])};
  const result=await proto._loadRecommendationFolders.call(card);
  expect(card._callEngineMaCommand).toHaveBeenCalledTimes(2);
  expect(card._callEngineMaCommand).toHaveBeenLastCalledWith("music/recommendations/items",{provider:"spotify",item_id:"for_you"});
  expect(result[0].items).toEqual([track]); expect(result[1]).toBe(folders[1]);
});

it("publishes a ready shelf before another provider finishes", async () => {
  const proto=createHomeiiBaseMusicCard({}).prototype;
  let release;
  const updates=[];
  const card={_recommendationFolderItems:proto._recommendationFolderItems,
    _callEngineMaCommand:vi.fn(async(command,args)=> command==="music/recommendations" ? [
      {provider:"fast",item_id:"one",name:"One"},{provider:"slow",item_id:"two",name:"Two"},
    ] : args.provider==="fast" ? [{uri:"fast://album/1"}] : new Promise(resolve=>{release=resolve;}))};
  const pending=proto._loadRecommendationFolders.call(card,{onUpdate:shelves=>updates.push(shelves.map(shelf=>({...shelf})))});
  await new Promise(resolve=>setTimeout(resolve,0));
  expect(updates.some(shelves=>shelves[0].items?.length===1 && shelves[1].loading)).toBe(true);
  release([]);await pending;
});

it("keeps provider errors on their own shelf and lazy rows unfetched", async () => {
  const proto=createHomeiiBaseMusicCard({}).prototype;
  const card={_recommendationFolderItems:proto._recommendationFolderItems,
    _callEngineMaCommand:vi.fn(async(command)=> command==="music/recommendations" ? Array.from({length:7},(_,index)=>({provider:"provider",item_id:String(index),name:`Shelf ${index}`})) : Promise.reject(new Error("Rate limit reached")))};
  const shelves=await proto._loadRecommendationFolders.call(card,{lazy:true});
  expect(shelves[0].error).toContain("Rate limit");
  expect(shelves[4].deferred).toBe(true);
  expect(card._callEngineMaCommand).toHaveBeenCalledTimes(5);
});

it("does not leave non-folder recommendations permanently loading",async()=>{
  const proto=createHomeiiBaseMusicCard({}).prototype;
  const card={_recommendationFolderItems:proto._recommendationFolderItems,_callEngineMaCommand:vi.fn(async()=>[{uri:"provider://album/1",provider:"provider",item_id:"1",media_type:"album",name:"Album"}])};
  const shelves=await proto._loadRecommendationFolders.call(card,{lazy:true});
  expect(shelves[0].loading).not.toBe(true);
  expect(card._callEngineMaCommand).toHaveBeenCalledOnce();
});

it("skips Endless Mix shelves without requesting their provider and filters library aliases", async () => {
  const proto = createHomeiiBaseMusicCard({}).prototype;
  const liveMix = { uri: "smart_playlist://playlist/1", is_dynamic: true };
  const endless = { uri: "library://playlist/2", provider_mappings: [{ provider_domain: "radio_playlist" }] };
  const call = vi.fn(async command => command === "music/recommendations"
    ? [{ provider: "radio_playlist", item_id: "mixes" }, { provider: "library", item_id: "recent" }]
    : [liveMix, endless, { uri: "radio_playlist://playlist/spotify://track/3" }]);
  const card = { _recommendationFolderItems: proto._recommendationFolderItems, _callEngineMaCommand: call };
  const shelves = await proto._loadRecommendationFolders.call(card);
  expect(shelves.map(shelf => shelf.items)).toEqual([[liveMix]]);
  expect(call.mock.calls).toEqual([
    ["music/recommendations", {}],
    ["music/recommendations/items", { provider: "library", item_id: "recent" }],
  ]);
});

it("keeps Track Radio and requires native discovery for broader radio seeds", () => {
  const supports = createHomeiiBaseMusicCard({}).prototype._supportsMusicAssistantRadioMode;
  expect(supports.call({ _state: { maServerVersion: "2.9.13" } }, "track")).toBe(true);
  expect(supports.call({ _state: { maServerVersion: "2.9.13" } }, "radio")).toBe(false);
  expect(supports.call({ _state: { maServerVersion: "2.10.15" } }, "track")).toBe(true);
  expect(supports.call({ _state: { maServerVersion: "2.11.0rc1" } }, "track")).toBe(true);
  const command = {available: true, parameters: ["radio_mode"]};
  const provider = {domain: "radio_playlist", available: true};
  const card = {_state: {maCapabilities: {server: {version: "2.11.0"}, commands: {"player_queues/play_media": command}, providers: [provider]}}};
  expect(supports.call(card, "artist")).toBe(true);
  provider.available = false;
  expect(supports.call(card, "playlist")).toBe(false);
  command.permitted = false;
  expect(supports.call(card, "track")).toBe(false);
  expect(supports.call({ _state: {} }, "track")).toBe(false);
});
