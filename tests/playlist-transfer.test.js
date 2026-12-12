// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import * as playlists from "../src/core/media/playlist-actions.js";
const { document } = globalThis;

const esc=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"','&quot;');
function setup(commands) {
  const body=document.createElement("div");document.body.replaceChildren(body);
  const card={_state:{menuPage:"saved_playlists",maCapabilities:{commands:Object.fromEntries(commands.map(command=>[command,{available:true,permitted:true,parameters:[]}]))}},_m:en=>en,_esc:esc,_callEngineMaCommand:vi.fn()};
  return {body,card};
}
it("previews every M3U entry without treating tags or duplicate URIs as tracks to remove",()=>{
  expect(typeof playlists.playlistImportPreview).toBe("function");
  const result=playlists.playlistImportPreview('#EXTM3U\n#PLAYLIST:Night\n#EXTINF:100,Song\nspotify://track/a\n#EXTINF:100,Again\nspotify://track/a\n');
  expect(result.items).toEqual([{name:"Song",uri:"spotify://track/a"},{name:"Again",uri:"spotify://track/a"}]);
  expect(()=>playlists.playlistImportPreview("#EXTM3U\n#EXT-X-TARGETDURATION:10\nsegment.ts")).toThrow(/stream/i);
});
it("requires an import preview before sending the exact M3U data to MA",async()=>{
  const {body,card}=setup(["music/playlists/import_playlist"]);
  card._state.maCapabilities.commands["music/playlists/import_playlist"].parameters=["m3u_data","match_policy"];
  expect(typeof playlists.mountPlaylistImport).toBe("function");
  playlists.mountPlaylistImport(card,body);
  const data='#EXTM3U\n#EXTINF:10,One\nspotify://track/a';
  body.querySelector('textarea').value=data;body.querySelector('[data-import-preview]').click();
  expect(card._callEngineMaCommand).not.toHaveBeenCalled();expect(body.textContent).toContain("One");
  card._callEngineMaCommand.mockResolvedValue({uri:"library://playlist/10",item_id:"10",name:"Imported"});
  body.querySelector('[data-import-confirm]').click();await new Promise(resolve=>setTimeout(resolve,0));
  expect(card._callEngineMaCommand).toHaveBeenCalledWith("music/playlists/import_playlist",{m3u_data:data,match_policy:"same_recording"});
});
it.each(["2.10.0","2.10.15"])("imports original URIs on MA %s without promising unsupported matching or reports",async()=>{
  const {body,card}=setup(["music/playlists/import_playlist","tasks/list"]);
  card._state.maCapabilities.commands["music/playlists/import_playlist"].parameters=["m3u_data","library_matching","match_providers"];
  card._callEngineMaCommand.mockResolvedValue({uri:"library://playlist/10",item_id:"10"});
  playlists.mountPlaylistImport(card,body);
  const data='#EXTM3U\n#EXTINF:10,One\nspotify://track/a';
  body.querySelector('textarea').value=data;body.querySelector('[data-import-preview]').click();
  expect(body.textContent).toContain("original");
  expect(body.textContent).not.toContain("same recording");
  body.querySelector('[data-import-confirm]').click();await new Promise(resolve=>setTimeout(resolve,0));
  expect(card._callEngineMaCommand).toHaveBeenCalledExactlyOnceWith("music/playlists/import_playlist",{m3u_data:data,library_matching:false});
  expect(body.textContent).not.toContain("may still be running");
  expect(body.textContent).not.toContain("View import matching report");
});
it("renders actual unmatched task reports as text, never provider HTML",async()=>{
  const {body,card}=setup(["tasks/get"]);
  card._callEngineMaCommand.mockResolvedValue({task_id:"1",status:"partial_success",failure_count:2,report:'Skipped items: <img src=x onerror=alert(1)> Track A'});
  await playlists.mountPlaylistTaskReport(card,body,{task_id:"1"});
  expect(card._callEngineMaCommand).toHaveBeenCalledWith("tasks/get",{task_id:"1"});
  expect(body.textContent).toContain("Skipped items");expect(body.querySelector("img")).toBeNull();
});

it("previews the exported whole playlist before explicitly copying it to a provider",async()=>{
  const {body,card}=setup(["music/playlists/migrate_playlist","music/playlists/export_playlist"]);
  card._state.maCapabilities.providers=[{instance_id:"target-account",name:"Target",available:true,supported_features:["playlist_tracks_edit","playlist_create"]}];
  card._callEngineMaCommand.mockImplementation(async command=>command.endsWith("export_playlist")?'#EXTM3U\n#EXTINF:12,Whole source\nspotify://track/1':{task_id:"copied"});
  playlists.mountPlaylistMigration(card,body,{uri:"library://playlist/3",name:"Source",tracks:[]});
  body.querySelector('[data-migration-preview]').click();await new Promise(resolve=>setTimeout(resolve,0));
  expect(card._callEngineMaCommand).toHaveBeenCalledTimes(1);expect(body.textContent).toContain("Whole source");
  body.querySelector('[data-migration-confirm]').click();await new Promise(resolve=>setTimeout(resolve,0));
  expect(card._callEngineMaCommand).toHaveBeenLastCalledWith("music/playlists/migrate_playlist",{db_playlist_id:"3",destination_provider:"target-account",name:"Source",match_policy:"same_recording"});
});

it("hides migration and native queue saving on MA 2.10 while retaining import",()=>{
  const {body,card}=setup(["music/playlists/import_playlist","music/playlists/export_playlist"]);
  card._state.maCapabilities.discovery={commands:true};
  playlists.mountPlaylistMigration(card,body,{uri:"library://playlist/3",name:"Source"});
  playlists.mountQueuePlaylistSave(card,body);
  expect(body.children).toHaveLength(0);
  playlists.mountPlaylistImport(card,body);
  expect(body.querySelector(".playlist-import")).not.toBeNull();
});
