// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import * as library from "../src/core/media/library-detail.js";
import { createHomeiiBaseMusicCard } from "../src/core/base-music-card.js";
const { document } = globalThis;

function cardFor(detail) {
  return {_state:{mobileLibraryDetail:detail,menuPage:"media_detail",menuOpen:true,maCapabilities:{commands:{
    "player_queues/play_media":{available:true,permitted:true,parameters:["start_item","sort_field","sort_direction"]},
    "music/playlists/playlist_tracks":{available:true,permitted:true,parameters:["limit","offset","sort_field","sort_direction"]},
  }}}, _m:en=>en,_esc:String,_playMedia:vi.fn(async()=>true),_toastError:vi.fn(),_toast:vi.fn()};
}
it("plays a parent collection with selected URI and server sort without loading the rest", async () => {
  const track={uri:"spotify://track/7",name:"Seven",position:7};
  const detail={uri:"library://playlist/1",media_type:"playlist",tracks:[track],sort_field:"position",sort_direction:"desc",trackPage:{hasMore:true}};
  const card=cardFor(detail);
  expect(typeof library.playDetailFromHere).toBe("function");
  await library.playDetailFromHere(card,detail,track);
  expect(card._playMedia).toHaveBeenCalledWith(detail.uri,"playlist","play",expect.objectContaining({start_item:track.uri,sort_field:"position",sort_direction:"desc"}));
});
it("offers reverse order separately and real date sorting only when dates are present", () => {
  const detail={media_type:"playlist",tracks:[{position:1}]};const card=cardFor(detail);
  expect(typeof library.detailSortOptions).toBe("function");
  expect(library.detailSortOptions(card,detail).map(item=>item.field)).toContain("position");
  expect(library.detailSortOptions(card,detail).map(item=>item.field)).not.toContain("timestamp_added");
  detail.tracks[0].date_added="2026-12-03T12:00:00Z";
  expect(library.detailSortOptions(card,detail).map(item=>item.field)).toContain("timestamp_added");
});
it("does not dispatch a known unavailable selected item", async () => {
  const detail={uri:"library://playlist/1",media_type:"playlist"};const card=cardFor(detail);
  expect(typeof library.playDetailFromHere).toBe("function");
  expect(await library.playDetailFromHere(card,detail,{uri:"spotify://track/7",available:false})).toBe(false);
  expect(card._playMedia).not.toHaveBeenCalled();
});
it("mounts an actionable load-more control and context play on existing rows", async () => {
  const track={uri:"spotify://track/7",name:"Seven",position:7};
  const detail={uri:"library://playlist/1",media_type:"playlist",tracks:[track],trackPage:{offset:100,hasMore:true}};
  const card=cardFor(detail);const body=document.createElement("div");document.body.replaceChildren(body);
  body.innerHTML='<div class="media-detail-shell"><div class="media-detail-toolbar"></div><div class="media-detail-track-row"><button data-media-detail-action="play">Play</button></div></div>';
  card._loadMoreLibraryDetailTracks=vi.fn(async()=>{detail.trackPage.hasMore=false;});card._renderMobileMenu=vi.fn(async()=>{});
  expect(typeof library.mountLibraryDetailControls).toBe("function");
  library.mountLibraryDetailControls(card,body,detail);
  body.querySelector('[data-detail-load-more]').click();await new Promise(resolve=>setTimeout(resolve,0));
  expect(card._loadMoreLibraryDetailTracks).toHaveBeenCalledWith(detail);
  body.querySelector('[data-media-detail-action="play"]').click();await Promise.resolve();
  expect(card._playMedia).toHaveBeenCalledWith(detail.uri,"playlist","play",expect.objectContaining({start_item:track.uri}));
});

it("retains the displayed parent order when Play is selected from its action menu",async()=>{
  const proto=createHomeiiBaseMusicCard({}).prototype;
  const detail={uri:"library://playlist/1",media_type:"playlist",sort_field:"position",sort_direction:"desc"};
  const card={...cardFor(detail),_state:{...cardFor(detail)._state,selectedPlayer:"speaker"},$:()=>null,_closeMobileMenu:vi.fn(),_playMediaOnPlayer:vi.fn(async()=>true)};
  await proto._playMedia.call(card,detail.uri,"playlist","play");
  expect(card._playMediaOnPlayer).toHaveBeenCalledWith("speaker",detail.uri,"playlist","play",expect.objectContaining({sort_field:"position",sort_direction:"desc"}));
});

it.each([undefined,{available:true,parameters:["start_item","sort_by"]}])("keeps MA 2.10 parent playback free of stale new sort arguments (%j)",async capability=>{
  const proto=createHomeiiBaseMusicCard({}).prototype;
  const detail={uri:"library://playlist/1",media_type:"playlist",sort_field:"position",sort_direction:"desc"};
  const card={...cardFor(detail),_state:{...cardFor(detail)._state,selectedPlayer:"speaker"},$:()=>null,_closeMobileMenu:vi.fn(),_playMediaOnPlayer:vi.fn(async()=>true)};
  card._state.maCapabilities.commands["player_queues/play_media"]=capability;
  await proto._playMedia.call(card,detail.uri,"playlist","play");
  expect(card._playMediaOnPlayer.mock.calls[0][4]).not.toHaveProperty("sort_field");
  expect(card._playMediaOnPlayer.mock.calls[0][4]).not.toHaveProperty("sort_direction");
});

it("preserves MA 2.10 Play from here with the parent and start_item while hiding unsupported sorts",async()=>{
  const track={uri:"spotify://track/7",name:"Seven"};
  const detail={uri:"library://playlist/1",media_type:"playlist",tracks:[track],sort_field:"position",sort_direction:"desc"};
  const card=cardFor(detail);
  card._state.maCapabilities.commands["player_queues/play_media"].parameters=["start_item","sort_by"];
  card._state.maCapabilities.commands["music/playlists/playlist_tracks"].parameters=["item_id","provider_instance_id_or_domain","force_refresh","allow_dynamic_tracks"];
  expect(library.detailSortOptions(card,detail)).toEqual([]);
  await library.playDetailFromHere(card,detail,track);
  expect(card._playMedia).toHaveBeenCalledWith(detail.uri,"playlist","play",expect.objectContaining({start_item:track.uri}));
  expect(card._playMedia.mock.calls[0][3]).not.toHaveProperty("sort_field");
});

function sortableDetail(error = "") {
  const detail={uri:"library://playlist/1",media_type:"playlist",tracks:[],error};
  const card=Object.assign(Object.create(createHomeiiBaseMusicCard({}).prototype),cardFor(detail));
  Object.assign(card,{_config:{},_cache:{library:new Map()},_libraryDetailLoadPromises:new Map(),
    _libraryMediaDetailCommandArgsList:entry=>[{item_id:entry.uri.split("/").at(-1),provider:"library"}],
    _normalizeSearchItem:item=>item,_artUrl:()=>"",_renderMobileMenu:vi.fn(async()=>{}),
    _callEngineMaCommand:vi.fn(async()=>[{uri:"library://track/2",name:"Two",media_type:"track"}])});
  const body=document.createElement("div");document.body.replaceChildren(body);
  body.innerHTML='<div class="media-detail-shell"><div class="media-detail-toolbar"></div></div>';
  library.mountLibraryDetailControls(card,body,detail);
  const select=body.querySelector("select");
  return {card,detail,select};
}

it("remembers a successfully selected collection order when that collection is reopened",async()=>{
  const {card,detail,select}=sortableDetail();
  select.value="1";
  await select.onchange(new globalThis.Event("change"));
  const reopened={uri:detail.uri,media_type:"playlist"};
  await library.loadDetailTracks(card,reopened);
  expect(reopened).toMatchObject({sort_field:"position",sort_direction:"desc"});
  await library.playDetailFromHere(card,reopened,{uri:"library://track/2"});
  expect(card._playMedia).toHaveBeenCalledWith(detail.uri,"playlist","play",expect.objectContaining({sort_field:"position",sort_direction:"desc",start_item:"library://track/2"}));
  const other={uri:"library://playlist/2",media_type:"playlist"};
  await library.loadDetailTracks(card,other);
  expect(card._callEngineMaCommand).toHaveBeenLastCalledWith("music/playlists/playlist_tracks",expect.not.objectContaining({sort_field:expect.anything()}));
});

it("retains session collection order after normal Library response-cache invalidation",async()=>{
  const {card,detail,select}=sortableDetail();
  select.value="1";await select.onchange(new globalThis.Event("change"));
  card._cache.library.clear();
  const reopened={uri:detail.uri,media_type:"playlist"};
  await library.loadDetailTracks(card,reopened);
  expect(reopened).toMatchObject({sort_field:"position",sort_direction:"desc"});
  expect(card._callEngineMaCommand).toHaveBeenLastCalledWith("music/playlists/playlist_tracks",expect.objectContaining({sort_field:"position",sort_direction:"desc"}));
});

it("does not restore another profile's order or send saved sort arguments to MA 2.10",async()=>{
  const {card,detail,select}=sortableDetail();
  card._state.engineInstanceId="one";card._state.engineProfileId="parent";
  select.value="1";await select.onchange(new globalThis.Event("change"));
  card._state.engineProfileId="child";
  const otherProfile={uri:detail.uri,media_type:"playlist"};
  await library.loadDetailTracks(card,otherProfile);
  expect(otherProfile.sort_field).toBeUndefined();
  card._state.engineProfileId="parent";
  card._state.maCapabilities.commands["music/playlists/playlist_tracks"].parameters=["item_id","provider_instance_id_or_domain"];
  card._state.maCapabilities.commands["player_queues/play_media"].parameters=["start_item","sort_by"];
  const legacy={uri:detail.uri,media_type:"playlist"};
  await library.loadDetailTracks(card,legacy);
  expect(legacy.sort_field).toBeUndefined();
});

it("clears an old load failure after a sort successfully loads the tracks",async()=>{
  const {detail,select}=sortableDetail("Provider temporarily unavailable");
  select.value="1";await select.onchange(new globalThis.Event("change"));
  expect(detail.tracks.map(track=>track.uri)).toEqual(["library://track/2"]);
  expect(detail.error).toBe("");
});

it.each([false,true])("ignores a sort response from the previous Engine profile (rejected=%s)",async rejected=>{
  const {card,detail,select}=sortableDetail();
  card._state.engineProfileId="parent";
  let finish;
  card._callEngineMaCommand.mockImplementationOnce(()=>new Promise((resolve,reject)=>{finish=rejected?reject:resolve;}));
  select.value="1";const pending=select.onchange(new globalThis.Event("change"));
  card._state.engineProfileId="child";
  finish(rejected?new Error("Previous profile offline"):[{uri:"library://track/2",name:"Two",media_type:"track"}]);
  await pending;
  expect(detail.tracks).toEqual([]);
  expect(detail.sort_field).toBeUndefined();
  expect(detail.pageError || "").toBe("");
});

it("does not reuse a collection page cached for another Engine instance or profile",async()=>{
  const {card,detail}=sortableDetail();
  card._state.engineInstanceId="one";card._state.engineProfileId="parent";
  card._callEngineMaCommand.mockResolvedValueOnce([{uri:"library://track/parent",media_type:"track",name:"Parent"}]);
  expect((await library.loadDetailTracks(card,{...detail}))[0].uri).toBe("library://track/parent");
  card._state.engineProfileId="child";
  card._callEngineMaCommand.mockResolvedValueOnce([{uri:"library://track/child",media_type:"track",name:"Child"}]);
  expect((await library.loadDetailTracks(card,{...detail}))[0].uri).toBe("library://track/child");
  card._state.engineInstanceId="two";
  card._callEngineMaCommand.mockResolvedValueOnce([{uri:"library://track/other",media_type:"track",name:"Other"}]);
  expect((await library.loadDetailTracks(card,{...detail}))[0].uri).toBe("library://track/other");
});
