// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { libraryPreview, previousPlaylistPage, mountLibraryDetailControls } from "../src/core/media/library-detail.js";
import { createHomeiiBaseMusicCard } from "../src/core/base-music-card.js";

const proto = createHomeiiBaseMusicCard({}).prototype;
const tracks = Array.from({length: 650}, (_, index) => ({uri:`spotify://track/${index % 600}`, name:`Track ${index}`, position:index + 1, media_type:"track"}));
function context() {
  const card = Object.create(proto);
  Object.assign(card, {_config:{}, _state:{maCapabilities:{commands:Object.fromEntries(["music/playlists/playlist_tracks","music/albums/album_tracks"].map(command=>[command,{available:true,parameters:["limit","offset","sort_field","sort_direction"]}]))}}, _cache:{library:new Map()}, _libraryDetailLoadPromises:new Map(),
    _libraryMediaDetailCommandArgsList:()=>[{item_id:"7",provider:"spotify"}],
    _normalizeSearchItem:item=>item, _artUrl:()=>"", _m:en=>en,
    _callEngineMaCommand:vi.fn(async (_command, args)=>tracks.slice(args.offset || 0, (args.offset || 0) + (args.limit || 500)))});
  return card;
}

describe("slow provider recovery", () => {
  it("does not cache a transient empty playlist over Retry", async () => {
    const card=context(), entry={uri:"library://playlist/7",media_type:"playlist"};
    card._callEngineMaCommand.mockResolvedValueOnce([]).mockResolvedValueOnce([tracks[0]]);
    expect(await card._loadLibraryMediaDetailTracks(entry)).toEqual([]);
    entry.error="Empty";
    Object.assign(card._state,{menuPage:"media_detail",mobileLibraryDetail:entry});
    card._renderMobileMenu=vi.fn();
    const {document, Event}=globalThis;
    const body=document.createElement("div");
    body.innerHTML='<section class="media-detail-shell"><div class="media-detail-toolbar"></div></section>';
    document.body.append(body);
    try {
      mountLibraryDetailControls(card,body,entry);
      await body.querySelector("[data-detail-retry]").onclick(new Event("click"));
      expect(entry.tracks).toHaveLength(1);
      expect(entry.error).toBe("");
      expect(card._callEngineMaCommand).toHaveBeenCalledTimes(2);
    } finally {body.remove();}
  });

  it("previews only this user's exact playlist page while refreshing", async () => {
    const card=context(), entry={uri:"library://playlist/7",media_type:"playlist"};
    const list=await card._loadLibraryMediaDetailTracks(entry);
    expect(previousPlaylistPage(card,entry).page.items).toBe(list);
    expect(previousPlaylistPage(card,{...entry,sort_field:"name"})).toBeNull();
    expect(previousPlaylistPage(card,{...entry,uri:"library://playlist/8"})).toBeNull();
    card._state.engineFamilyScope="other";
    expect(previousPlaylistPage(card,entry)).toBeNull();
    delete card._state.engineFamilyScope;
    const previous=previousPlaylistPage(card,entry);
    card._state.maCapabilities.commands["music/playlists/playlist_tracks"].permitted=false;
    expect(previousPlaylistPage(card,entry)).toBeNull();
    card._state.maCapabilities.commands["music/playlists/playlist_tracks"].permitted=true;
    previous.ts=Date.now()-3600001;
    expect(previousPlaylistPage(card,entry)).toBeNull();
  });

  it.each(["album","artist"])("shows %s library data before the provider and preserves the full result", async type => {
    vi.useFakeTimers();
    try {
      const card=context(), command=type==="album"?"music/albums/album_tracks":"music/artists/artist_albums";
      card._state.maCapabilities.commands[command]={available:true,parameters:type==="album"?["in_library_only"]:["provider_filter"]};
      const first={uri:type==="album"?"library://track/2":"library://album/1",name:"Local",media_type:type==="album"?"track":"album"};
      const full=[first,{...first,uri:first.uri+"3",name:"More"}];
      card._callEngineMaCommand.mockResolvedValue([first]);
      Object.assign(card,{_libraryMediaDetailCommandArgsList:()=>[{item_id:"7",provider:"library"}],
        _libraryMediaItemsFromPayload:raw=>raw,_libraryMediaDetailTracksFromPayload:raw=>raw,
        _pushMobileMenu:page=>Object.assign(card._state,{menuOpen:true,menuPage:page}),_renderMobileMenu:vi.fn(async()=>{}),
        _clearLibraryDetailStack:vi.fn(),_albumBrowseContextFromDetail:()=>null});
      let resolve;
      const pending=new Promise(r=>{resolve=r;});
      card._loadLibraryArtistDetail=()=>pending;
      card._loadLibraryMediaDetailTracks=()=>pending;
      card._openLibraryMediaDetail({uri:"library://"+type+"/7",media_type:type,name:"Test"});
      const detail=card._state.mobileLibraryDetail,key=type==="album"?"tracks":"albums";
      await vi.advanceTimersByTimeAsync(500);
      expect(detail[key]).toEqual([first]);
      expect(detail.loading).toBe(true);
      expect(card._callEngineMaCommand).toHaveBeenCalledWith(command,{item_id:"7",provider_instance_id_or_domain:"library",...(type==="album"?{in_library_only:true}:{})});
      resolve(type==="album"?full:{albums:full});
      await vi.advanceTimersByTimeAsync(1);
      expect(detail[key]).toEqual(full);
      expect(detail.loading).toBe(false);
      expect(detail.libraryPreview).toBe(false);
    } finally {vi.useRealTimers();}
  });

  it("never guesses a library ID for a provider release",async()=>{
    const card=context();
    expect(await libraryPreview(card,{uri:"spotify://album/7",media_type:"album"})).toEqual([]);
    expect(card._callEngineMaCommand).not.toHaveBeenCalled();
  });
});

describe("paged collection details", () => {
  it("scrolls the nested list, retries the failed offset and preserves its position",async()=>{
    const card=context(), entry={uri:"library://playlist/7",media_type:"playlist"};
    entry.tracks=await card._loadLibraryMediaDetailTracks(entry);
    Object.assign(card._state,{menuPage:"media_detail",mobileLibraryDetail:entry});
    const {document,Event}=globalThis, body=document.createElement("div");
    document.body.append(body);
    card._renderMobileMenu=()=>{
      body.innerHTML='<div class="library-body"><section class="media-detail-shell"><div class="media-detail-toolbar"></div></section></div>';
      Object.defineProperties(body.firstChild,{scrollHeight:{value:7000},clientHeight:{value:600}});
      mountLibraryDetailControls(card,body,entry);
    };
    try{
      card._renderMobileMenu();
      card._callEngineMaCommand.mockRejectedValueOnce(new Error("Provider busy"));
      body.firstChild.scrollTop=6300;
      body.firstChild.dispatchEvent(new Event("scroll"));
      body.firstChild.dispatchEvent(new Event("scroll"));
      await vi.waitFor(()=>expect(entry.pageError).toBe("Provider busy"));
      expect(body.firstChild.scrollTop).toBe(6300);
      expect(entry.tracks).toHaveLength(100);
      expect(body.querySelector("[data-detail-load-more]").textContent).toContain("Retry");
      body.querySelector("[data-detail-load-more]").click();
      await vi.waitFor(()=>expect(entry.tracks).toHaveLength(200));
      expect(body.firstChild.scrollTop).toBe(6300);
      expect(card._callEngineMaCommand.mock.calls.map(([,args])=>args.offset)).toEqual([0,100,100]);
    } finally {body.remove();}
  });

  it("requests a fast first page and records that it is incomplete", async () => {
    const card=context(); const entry={uri:"spotify://playlist/7",media_type:"playlist"};
    const result=await card._loadLibraryMediaDetailTracks(entry);
    expect(result).toHaveLength(100);
    expect(entry.trackPage).toMatchObject({offset:100,hasMore:true,complete:false});
    expect(card._callEngineMaCommand).toHaveBeenCalledWith("music/playlists/playlist_tracks", expect.objectContaining({limit:100,offset:0}));
  });
  it("preserves duplicate occurrences when parsing a playlist page", () => {
    const card=context();
    const result=card._libraryMediaDetailTracksFromPayload([tracks[0],{...tracks[0],position:12}],{preserveDuplicates:true});
    expect(result.map(item=>item.position)).toEqual([1,12]);
  });
  it("retains position and date from wrapped playlist occurrences", () => {
    const card=context();
    const result=card._libraryMediaDetailTracksFromPayload([{media_item:tracks[0],position:24,date_added:"2026-12-01T10:00:00Z"}],{preserveDuplicates:true});
    expect(result[0]).toMatchObject({position:24,date_added:"2026-12-01T10:00:00Z"});
  });
  it("keeps playable radio items in collection pages without truncating pagination", async () => {
    const card=context();card._callEngineMaCommand.mockResolvedValue(Array.from({length:100},(_,index)=>({uri:`library://radio/${index}`,media_type:"radio",position:index+1,name:"Radio"})));
    const entry={uri:"library://playlist/1",media_type:"playlist"};
    const result=await card._loadLibraryMediaDetailTracks(entry);
    expect(result).toHaveLength(100);expect(result[0].media_type).toBe("radio");expect(entry.trackPage.hasMore).toBe(true);
  });
  it("loads past 500 without discarding duplicates or caching a partial result as complete", async () => {
    const card=context(); const entry={uri:"spotify://playlist/7",media_type:"playlist"};
    entry.tracks=await card._loadLibraryMediaDetailTracks(entry);
    card._state.mobileLibraryDetail=entry;
    expect(typeof card._loadMoreLibraryDetailTracks).toBe("function");
    while(entry.trackPage.hasMore) await card._loadMoreLibraryDetailTracks(entry);
    expect(entry.tracks).toHaveLength(650);
    expect(entry.tracks[600].uri).toBe(entry.tracks[0].uri);
    expect(entry.trackPage).toMatchObject({offset:650,hasMore:false,complete:true});
  });
  it("keeps album server sort across page requests", async () => {
    const card=context(); const entry={uri:"spotify://album/7",media_type:"album",sort_field:"name",sort_direction:"desc"};
    entry.tracks=await card._loadLibraryMediaDetailTracks(entry);
    expect(card._callEngineMaCommand).toHaveBeenCalledWith("music/albums/album_tracks",expect.objectContaining({sort_field:"name",sort_direction:"desc",offset:0,limit:100}));
  });
  it("discards an old load-more response when the display sort changes", async () => {
    const card=context();const entry={uri:"spotify://playlist/7",media_type:"playlist"};
    entry.tracks=await card._loadLibraryMediaDetailTracks(entry);let finish;
    card._callEngineMaCommand.mockImplementation(()=>new Promise(resolve=>{finish=resolve;}));
    const pending=card._loadMoreLibraryDetailTracks(entry);
    entry.sortRequest=Symbol("new-sort");entry.sort_field="name";entry.tracks=[{uri:"sorted://track/1"}];
    finish(tracks.slice(100,200));await pending;
    expect(entry.tracks).toEqual([{uri:"sorted://track/1"}]);
  });
  it("does not retry permission or rate limit failures under another provider", async () => {
    const card=context();
    card._libraryMediaDetailCommandArgsList=()=>[{item_id:"7",provider:"spotify"},{item_id:"8",provider:"library"}];
    card._callEngineMaCommand.mockRejectedValue(new Error("Rate limit exceeded; retry after 60 seconds"));
    await expect(card._loadLibraryMediaDetailTracks({uri:"spotify://playlist/7",media_type:"playlist"})).rejects.toThrow("Rate limit");
    expect(card._callEngineMaCommand).toHaveBeenCalledOnce();
  });
  it("uses the complete legacy response when discovered arguments omit paging",async()=>{
    const card=context();card._state.maCapabilities={commands:{"music/playlists/playlist_tracks":{available:true,parameters:["item_id","provider_instance_id_or_domain","force_refresh"]}}};
    card._callEngineMaCommand.mockResolvedValue(tracks);
    const entry={uri:"spotify://playlist/7",media_type:"playlist"};
    const result=await card._loadLibraryMediaDetailTracks(entry);
    expect(result).toHaveLength(650);expect(entry.trackPage).toMatchObject({legacy:true,complete:true,hasMore:false});
    expect(card._callEngineMaCommand.mock.calls[0][1]).not.toHaveProperty("offset");
  });
  it.each(["2.10.0","2.10.15","2.11"])("does not invent duplicate pages when %s parameter discovery is unavailable",async version=>{
    const card=context();delete card._state.maCapabilities;
    // 2.10 ignores extra arguments; 2.11 supports limit=0 for a complete collection.
    card._callEngineMaCommand.mockImplementation(async (_command,args)=>version.startsWith("2.10")?tracks:tracks.slice(args.offset || 0,args.limit===0?undefined:(args.offset || 0)+(args.limit ?? 500)));
    const entry={uri:"spotify://playlist/7",media_type:"playlist"};
    entry.tracks=await card._loadLibraryMediaDetailTracks(entry);
    expect(entry.tracks).toHaveLength(650);
    expect(entry.trackPage).toMatchObject({complete:true,hasMore:false});
    await card._loadMoreLibraryDetailTracks(entry);
    expect(card._callEngineMaCommand).toHaveBeenCalledOnce();
    expect(card._callEngineMaCommand.mock.calls[0][1]).toMatchObject({limit:0});
    expect(entry.tracks[600].uri).toBe(entry.tracks[0].uri);
  });
  it("does not multiply slow provider requests after a timeout", async () => {
    const card=context();
    card._libraryMediaDetailCommandArgsList=()=>[{item_id:"7",provider:"library"},{item_id:"8",provider:"spotify"}];
    card._callEngineMaCommand.mockRejectedValue(new Error("Home Assistant did not respond in time."));
    await expect(card._loadLibraryMediaDetailTracks({uri:"library://playlist/7",media_type:"playlist"})).rejects.toThrow("in time");
    expect(card._callEngineMaCommand).toHaveBeenCalledOnce();
  });
});
