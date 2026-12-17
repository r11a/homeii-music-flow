// @vitest-environment jsdom
import { afterAll, afterEach, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";
import { measureMediaWindow, showSearchResults } from "../src/core/media/library-window.js";
import { mountLibraryCatalog, stopCatalogPreview } from "../src/core/media/library-catalog.js";

vi.hoisted(() => { vi.useFakeTimers(); });
afterEach(() => { vi.clearAllTimers(); vi.restoreAllMocks(); });
afterAll(() => vi.useRealTimers());

const media = (type,id,extra = {}) => ({uri:`library://${type}/${id}`, item_id:String(id), name:`${type} ${id}`, media_type:type, provider:"library", ...extra});
const makeCard = (detail, commands = {}) => {
  const card = globalThis.document.createElement("homeii-music-flow");
  card.shadowRoot.innerHTML = '<div id="mobileMenu"><span id="mobileMenuTitle"></span><button id="mobileMenuBackBtn"></button><button id="mobileMenuAuxBtn"></button><button id="mobileMenuCloseBtn"></button><div id="mobileMenuBody"></div></div>';
  Object.assign(card._state, {menuOpen:true, menuPage:"media_detail", mobileLibraryDetail:detail, maCapabilities:{
    discovery:{commands:true},
    commands:Object.fromEntries(Object.entries(commands).map(([command,parameters]) => [command, {available:true, parameters}]))
  }});
  card._callEngineMaCommand = vi.fn(async () => []);
  card._applyMenuDetailTheme = vi.fn();
  card._applyMenuLibraryThemeFromItems = vi.fn();
  card._hydrateImages = vi.fn();
  card._playMedia = vi.fn();
  card._m = en => en;
  return card;
};
const tick = () => vi.advanceTimersByTimeAsync(0);

it("shows MA artist highlights, linked singles, biography and alternatives without awaiting a failed optional source", async () => {
  const artist = media("artist",1,{metadata:{description:"<b>Biography</b>"}, albums:[media("album",4,{album_type:"single"}),media("album",5,{year:2023})]});
  const card = makeCard(artist, {"music/artists/top_tracks":["limit"],"music/artists/top_albums":[],"music/artists/similar_artists":[]});
  card._callEngineMaCommand.mockImplementation(async command => {
    if (command.endsWith("/top_albums")) throw new Error("offline");
    if (command.endsWith("/top_tracks")) return [media("track",9), media("track",9)];
    return {artists:[media("artist",2)]};
  });
  await card._renderMobileMenu(); await tick();
  const body = card.$("mobileMenuBody");
  expect(body.querySelector(".artist-panorama")).toBeTruthy();
  expect(body.querySelector(".artist-bio").textContent).toContain("<b>Biography</b>");
  expect(body.querySelector(".artist-bio b")).toBeNull();
  const bio = body.querySelector(".artist-bio[data-artist-info-open]");
  expect(bio.getAttribute("aria-haspopup")).toBe("dialog");
  expect(bio.getAttribute("aria-label")).toBe("Artist info · artist 1");
  expect(bio.querySelector("svg")).toBeNull();
  const popup = globalThis.document.createElement("div");
  popup.innerHTML = card._artistInfoPopupHtml("Adele", "English biography on a Hebrew dashboard.");
  expect(popup.querySelector(".artist-info-body").dir).toBe("auto");
  expect(body.textContent).toContain("Singles and EPs");
  expect(body.querySelectorAll('[data-media-open="library://track/9"]')).toHaveLength(1);
  expect(body.querySelector('[data-media-open="library://artist/2"]')).toBeTruthy();
  expect(body.querySelector('[data-media-open="library://album/5"]')).toBeTruthy();
  expect(card._callEngineMaCommand).toHaveBeenCalledWith("music/artists/top_tracks", {item_id:"1",provider_instance_id_or_domain:"library",limit:6});
  await card._renderMobileMenu(); await tick();
  expect(card._callEngineMaCommand.mock.calls.filter(([cmd])=>cmd.endsWith("/top_tracks"))).toHaveLength(1);
});

it("links album rows to track detail without changing the explicit play action and retains version identities", async () => {
  const album = media("album",1,{tracks:[media("track",7)]});
  const card = makeCard(album, {"music/albums/album_versions":[]});
  card._callEngineMaCommand.mockResolvedValue([album,media("album",2,{version:"Deluxe"})]);
  await card._renderMobileMenu(); await tick();
  const body = card.$("mobileMenuBody");
  expect(body.querySelector('.media-detail-track-copy[data-media-open="library://track/7"]')).toBeTruthy();
  expect(body.querySelector('.media-detail-track-actions [data-media-detail-action="play"]')).toBeTruthy();
  expect(body.querySelector(".catalog-shelf").textContent).toContain("Deluxe");
  expect(body.querySelectorAll(".catalog-shelf [data-media-open]")).toHaveLength(1);
  expect(card._playMedia).not.toHaveBeenCalled();
});

it("loads track facts, lyrics and linked artists while keeping HTTPS preview local and opt-in", async () => {
  const track = media("track",5,{album:media("album",4),artists:[media("artist",3)],metadata:{bpm:117,musical_key:"Fm",energy_level:8,lrc_lyrics:"[00:10]Words"}});
  const card = makeCard(track, {"music/item_by_uri":[],"music/tracks/preview":[],"music/tracks/track_versions":[],"music/tracks/similar_tracks":[]});
  card._callEngineMaCommand.mockImplementation(async command => {
    if (command.endsWith("/preview")) return "https://cdn.example/sample.aac";
    if (command === "music/item_by_uri") return track;
    return [media("track",command.endsWith("versions") ? 6 : 8)];
  });
  await card._renderMobileMenu(); await tick();
  const body = card.$("mobileMenuBody");
  for (const label of ["117 BPM","Key Fm","Energy 8/10","Words","Track versions","Similar tracks"]) expect(body.textContent).toContain(label);
  expect(body.querySelector('[data-media-open="library://artist/3"]')).toBeTruthy();
  expect(body.querySelector('[data-media-open="library://album/4"]')).toBeTruthy();
  expect(card._callEngineMaCommand).toHaveBeenCalledTimes(3);
  body.querySelector("[data-track-preview]").click(); await tick();
  const audio = body.querySelector("audio");
  expect(audio.preload).toBe("none");
  expect(audio.autoplay).toBe(false);
  expect(card._playMedia).not.toHaveBeenCalled();
  const pause = vi.spyOn(audio,"pause").mockImplementation(()=>{});
  stopCatalogPreview(body);
  expect(pause).toHaveBeenCalledOnce();
  expect(body.querySelector("audio")).toBeNull();
});

it("ignores unavailable commands and late responses for a previous profile", async () => {
  const track = media("track",1);
  const card = makeCard(track, {"music/tracks/similar_tracks":[]});
  const body = card.$("mobileMenuBody");
  body.innerHTML = card._libraryMediaDetailHtml(track);
  let resolve;
  card._callEngineMaCommand.mockImplementation(()=>new Promise(done=>{resolve=done;}));
  mountLibraryCatalog(card,body,track);
  card._state.engineProfileId = "guest";
  resolve([media("track",2)]); await tick();
  expect(body.textContent).not.toContain("track 2");
  expect(card._callEngineMaCommand).toHaveBeenCalledOnce();
  expect(body.querySelector("[data-track-preview]")).toBeNull();
});

it("switches between cached sources and deduplicates exact mapped IDs without merging alternate recordings", () => {
  const card = makeCard({});
  const library = {tracks:[media("track",1,{provider_mappings:[{provider_instance:"spotify",item_id:"a"}]})]};
  const providers = {tracks:[media("track",2,{uri:"spotify://track/a"}), media("track",3,{uri:"spotify://track/A"})]};
  const all = card._mergeSearchResults(library,providers);
  expect(all.tracks.map(item=>item.uri)).toEqual(["library://track/1","spotify://track/A"]);
  const host = card.$("mobileMenuBody");
  showSearchResults(card,host,{library,providers,all,source:"all"},{openDetails:true});
  host.querySelector('[data-search-source="library"]').click();
  expect(host.querySelectorAll("[data-media-open]")).toHaveLength(1);
  host.querySelector('[data-search-source="providers"]').click();
  expect(host.querySelectorAll("[data-media-open]")).toHaveLength(2);
  expect(card._callEngineMaCommand).not.toHaveBeenCalled();
});

it("uses the discovered artist index to request one offset page and then resumes at the correct next offset", async () => {
  const card = makeCard(null, {"music/artists/letter_index":["sort_field","sort_direction"]});
  Object.assign(card._state,{menuPage:"library_artists",engineCapabilities:{library_pagination:true},mobileLibrarySort:"name_asc",albumArtistsOnly:false});
  const page = start => Array.from({length:60},(_,i)=>media("artist",i+start));
  card._getLibrary = vi.fn(async()=>page(0));
  card._fetchLibrary = vi.fn(async(...args)=>page(args[5].offset));
  card._callEngineMaCommand.mockResolvedValue([{letter:"A",offset:0},{letter:"Q",offset:750}]);
  await card._renderMobileMenu(); await tick();
  const body = card.$("mobileMenuBody");
  const picker = body.querySelector(".catalog-letter-index");
  expect(picker.closest(".library-refine")).toBeTruthy();
  picker.value = "750";
  await picker.onchange(new globalThis.Event("change"));
  expect(body.querySelector('[data-media-open="library://artist/750"]')).toBeTruthy();
  await body.querySelector("[data-library-load-more]")._loadPage();
  expect(card._fetchLibrary.mock.calls.map(args=>args[5].offset)).toEqual([750,810]);
});

it("keeps the last swipe in a frame and fills a tall screen even without pagination", async () => {
  const card = makeCard(null);
  card._state.menuPage = "library_playlists";
  card._state.mobileMediaLayout = "list";
  const body = card.$("mobileMenuBody");
  Object.defineProperty(body,"clientHeight",{value:1400});
  const items = Array.from({length:160}, (_,i)=>media("playlist",i));
  card._getLibrary = vi.fn(async()=>items);
  await card._renderMobileMenu();
  const list = body.querySelector(".media-items-list");
  expect(list.querySelectorAll(".media-entry").length).toBeGreaterThanOrEqual(24);
  const replace = list.replaceChildren.bind(list);
  list.replaceChildren = (...nodes) => { replace(...nodes); list.scrollTop = 0; };
  for (const index of [6,8,144]) {
    list.scrollTop = 88 * index;
    card._handleMobileMenuScroll({target:list,currentTarget:body});
  }
  expect(list.dataset.virtualStart).toBe("140");
  await vi.advanceTimersByTimeAsync(35);
  expect(list.dataset.virtualStart).toBe("140");
  expect(list.scrollTop).toBe(88 * 144);
  expect(list.querySelectorAll(".media-entry")).toHaveLength(20);
  expect(card._getLibrary).toHaveBeenCalledOnce();
});

it("uses measured columns and inter-row gaps to keep a virtual grid anchored", () => {
  const card = makeCard(null);
  const body = card.$("mobileMenuBody");
  Object.defineProperty(body,"clientWidth",{value:900,configurable:true});
  body.innerHTML = '<div class="media-items-list layout-grid" data-homeii-virtual-total="100" data-virtual-start="12" style="row-gap:16px"><div class="virtual-list-spacer top"></div>' +
    '<div class="media-entry"></div>'.repeat(8) + '<div class="virtual-list-spacer bottom"></div></div>';
  const list=body.firstElementChild;
  list.querySelectorAll(".media-entry").forEach((row,i) => {
    Object.defineProperties(row,{offsetHeight:{value:220},offsetTop:{value:i<4?0:236}});
    row.getBoundingClientRect = () => ({height:220});
  });
  measureMediaWindow(card,list);
  expect(card._mediaVirtualMetrics("grid")).toMatchObject({columns:4,rowHeight:236,windowSize:56});
  expect(list.querySelector(".top").style.height).toBe("692px");
  expect(list.querySelector(".bottom").style.height).toBe("4704px");
  expect(card._mediaVirtualMetrics("list").columns).toBe(1);
  Object.defineProperty(body,"clientWidth",{value:340});
  expect(card._mediaVirtualMetrics("grid").columns).toBe(2);
});

it("ties the live indicator to an exact MA identity, including pause and the track's album", async () => {
  const {syncLibraryPlaying} = await import("../src/core/media/library-light.js");
  const card=makeCard(null);
  const el=card.$("mobileMenuBody");
  const item=media("track",8,{album:media("album",2)});
  el.innerHTML = card._mediaItemsListHtml([item,item.album,media("track",9,{name:item.name})],"track");
  const player={state:"playing",attributes:{}};
  syncLibraryPlaying(card,el,player,{media_item:item});
  expect(el.querySelectorAll(".library-live [aria-current=true]")).toHaveLength(2);
  expect(el.lastElementChild.lastElementChild.classList.contains("library-live")).toBe(false);
  syncLibraryPlaying(card,el,{...player,state:"paused"},{media_item:item});
  expect(el.querySelector(".library-live")).toBeNull();
});
it("preserves chronological discography in both artist layouts", () => {
  const detail={...media("artist",7), albums:[media("album",1,{year:1997}),media("album",2,{year:2025})]};
  const card=makeCard(detail);
  card._config = {...card._config,player_design:"immersive"};
  Object.assign(card._state,{mobileMediaLayoutManual:true,mobileMediaLayout:"grid",playerDesign:"immersive"});
  const body=card.$("mobileMenuBody");
  body.innerHTML=card._libraryArtistDetailHtml(detail);
  expect(body.querySelectorAll(".media-entry.grid")).toHaveLength(2);
  expect(body.querySelector(".menu-item-sub").textContent).toContain("2025");
  card._state.mobileMediaLayout="list";
  body.innerHTML=card._libraryArtistDetailHtml(detail);
  expect(body.querySelectorAll(".artist-year-group")).toHaveLength(2);
  expect(body.querySelector(".artist-year-title").textContent).toContain("2025");
});
