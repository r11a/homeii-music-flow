// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import * as playlists from "../src/core/media/playlist-actions.js";

function setup() {
  const detail={uri:"library://playlist/4",item_id:"4",media_type:"playlist",is_editable:true,provider_mappings:[{provider_instance:"account",item_id:"remote"}],tracks:[{uri:"spotify://track/1",position:3},{uri:"spotify://track/2",position:8}]};
  const card={_state:{menuPage:"media_detail",mobileLibraryDetail:detail,maCapabilities:{commands:Object.fromEntries([
    "music/playlists/add_playlist_tracks","music/playlists/remove_playlist_tracks","music/playlists/move_playlist_tracks","player_queues/add_to_playlist",
  ].map(command=>[command,{available:true,permitted:true,parameters:["uris"]}])),providers:[{instance_id:"account",domain:"spotify",available:true,supported_features:["playlist_tracks_edit","playlist_tracks_move"]}]}},_m:en=>en,_esc:String,_cache:{library:new Map()},_callEngineMaCommand:vi.fn(async()=>({task_id:"task-1"}))};
  return {card,detail};
}
it("gates playlist writes on provider support, editability and command permission",()=>{
  const {card,detail}=setup();expect(typeof playlists.playlistCapabilities).toBe("function");
  expect(playlists.playlistCapabilities(card,detail)).toMatchObject({add:true,remove:true,move:true});
  card._state.maCapabilities.providers[0].supported_features=["playlist_tracks_edit"];
  expect(playlists.playlistCapabilities(card,detail).move).toBe(false);
  card._state.maCapabilities.commands["music/playlists/remove_playlist_tracks"].permitted=false;
  expect(playlists.playlistCapabilities(card,detail).remove).toBe(false);
});
it("sends original positions and URIs together for stale-safe block moves",async()=>{
  const {card,detail}=setup();expect(typeof playlists.mutatePlaylist).toBe("function");
  await playlists.mutatePlaylist(card,detail,{action:"move",tracks:detail.tracks,toPosition:1});
  expect(card._callEngineMaCommand).toHaveBeenCalledWith("music/playlists/move_playlist_tracks",{db_playlist_id:"4",positions:[3,8],uris:["spotify://track/1","spotify://track/2"],to_position:1});
});
it("refuses removal without authoritative positions instead of using display indices",async()=>{
  const {card,detail}=setup();expect(typeof playlists.mutatePlaylist).toBe("function");
  await expect(playlists.mutatePlaylist(card,detail,{action:"remove",tracks:[{uri:"spotify://track/1"}]})).rejects.toThrow(/position/i);
  expect(card._callEngineMaCommand).not.toHaveBeenCalled();
});
it("removes repeated URIs by the selected provider positions",async()=>{
  const {card,detail}=setup();expect(typeof playlists.mutatePlaylist).toBe("function");
  await playlists.mutatePlaylist(card,detail,{action:"remove",tracks:[detail.tracks[0],{...detail.tracks[0],position:9}]});
  expect(card._callEngineMaCommand).toHaveBeenCalledWith("music/playlists/remove_playlist_tracks",{db_playlist_id:"4",positions_to_remove:[3,9],uris:["spotify://track/1","spotify://track/1"]});
});
it("saves the whole authoritative queue to the selected provider playlist",async()=>{
  const {card,detail}=setup();expect(typeof playlists.saveQueueToPlaylist).toBe("function");
  card._state.maQueueState={queue_id:"ma-coordinator"};card._getNowPlayingQueueItems=vi.fn(()=>[{uri:"partial-visible-row"}]);
  await playlists.saveQueueToPlaylist(card,detail);
  expect(card._callEngineMaCommand).toHaveBeenCalledWith("player_queues/add_to_playlist",{queue_id:"ma-coordinator",db_playlist_id:"4"});
  expect(card._getNowPlayingQueueItems).not.toHaveBeenCalled();
});

it.each(["2.10.0","2.10.15"])("preserves Add on MA %s while gating unsupported stale-safe edits and full queue saving",async()=>{
  const {card,detail}=setup();
  card._state.maCapabilities.commands={
    "music/playlists/add_playlist_tracks":{available:true,parameters:["db_playlist_id","uris"]},
    "music/playlists/remove_playlist_tracks":{available:true,parameters:["db_playlist_id","positions_to_remove"]},
  };
  expect(playlists.playlistCapabilities(card,detail)).toMatchObject({add:true,remove:false,move:false});
  await expect(playlists.mutatePlaylist(card,detail,{action:"remove",tracks:detail.tracks})).rejects.toThrow(/not supported/);
  await expect(playlists.saveQueueToPlaylist(card,detail)).rejects.toThrow(/unavailable/);
  expect(card._callEngineMaCommand).not.toHaveBeenCalled();
});

it.each(["unavailable","readonly","unmapped"])("does not bypass known provider restrictions for legacy Add (%s)",restriction=>{
  const {card,detail}=setup();
  card._state.maCapabilities.discovery={providers:true};
  const provider=card._state.maCapabilities.providers[0];
  if(restriction==="unavailable")provider.available=false;
  if(restriction==="readonly")provider.supported_features=[];
  if(restriction==="unmapped")detail.provider_mappings=[];
  expect(playlists.playlistCapabilities(card,detail).add).toBe(false);
});
