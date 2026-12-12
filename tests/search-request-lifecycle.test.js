// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { createHomeiiBaseMusicCard } from "../src/core/base-music-card.js";
const { document } = globalThis;
const prototype = createHomeiiBaseMusicCard({}).prototype;
afterEach(() => { vi.restoreAllMocks(); document.body.replaceChildren(); });
function pending() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
function studio(search) {
  const card = {_state:{}, _search:vi.fn(search), _syncControlRoomLibraryResultsUi:vi.fn(), _controlRoomSearchEntries:result=>result.tracks};
  return {card, render:query=>prototype._searchControlRoomLibrary.call(card,query)};
}
function classic(search) {
  const content=document.createElement("div");document.body.append(content);
  const card={_state:{query:"old",renderToken:0},$:id=>id==="content"?content:null,
    _nextRenderToken:prototype._nextRenderToken,_isValidRender:prototype._isValidRender,
    _renderLoading:vi.fn(()=>{content.textContent="Loading";}),_renderError:vi.fn(),_search:vi.fn(search),
    _i18n:String,_esc:String,_sectionHtml:(_label,items)=>items.map(item=>item.name).join(" "),_hydrateImages:vi.fn(),_highlightNowPlaying:vi.fn()};
  return {card,content,render:query=>prototype._renderGlobalSearch.call(card,query)};
}

describe("Studio search request ownership",()=>{
  it("keeps cleared results empty when the old search finishes",async()=>{
    const old=pending();const {card,render}=studio(()=>old.promise);
    const request=render("old");await render("  ");old.resolve({tracks:[{name:"Old result"}]});await request;
    expect(card._state.controlRoomLibraryResults).toEqual([]);
    expect(card._state.controlRoomLibraryLoading).toBe(false);
    expect(card._syncControlRoomLibraryResultsUi).toHaveBeenCalledTimes(2);
  });
  it("distinguishes searches started in the same millisecond",async()=>{
    vi.spyOn(Date,"now").mockReturnValue(1234);
    const old=pending(),next=pending();const {card,render}=studio(vi.fn().mockReturnValueOnce(old.promise).mockReturnValueOnce(next.promise));
    const first=render("same"),second=render("same");next.resolve({tracks:[{name:"New result"}]});await second;
    old.resolve({tracks:[{name:"Old result"}]});await first;
    expect(card._state.controlRoomLibraryResults).toEqual([{name:"New result"}]);
  });
  it("ignores an old response as soon as the input changes, before debounce runs",async()=>{
    const old=pending();const {card,render}=studio(()=>old.promise);
    const request=render("old");card._state.controlRoomLibraryQuery="new";old.resolve({tracks:[{name:"Old result"}]});await request;
    expect(card._state.controlRoomLibraryResults).not.toEqual([{name:"Old result"}]);
    expect(card._syncControlRoomLibraryResultsUi).toHaveBeenCalledOnce();
  });
});

describe("classic search request ownership",()=>{
  it.each(["resolve","reject"])("ignores old %s while the next query is waiting for debounce",async outcome=>{
    const old=pending();const {card,content,render}=classic(()=>old.promise);
    const request=render("old");card._state.query="new";content.textContent="Current input";
    if(outcome==="reject")old.reject(new Error("Old provider failed"));else old.resolve({albums:[{name:"Old album"}]});
    await request;expect(content.textContent).toBe("Current input");expect(card._renderError).not.toHaveBeenCalled();
  });
  it("does not launch a captured old-query callback after the input was cleared",async()=>{
    const {card,content,render}=classic(async()=>({albums:[]}));card._state.query="";content.textContent="Home";
    await render("old");expect(card._search).not.toHaveBeenCalled();expect(content.textContent).toBe("Home");
  });
  it("does not render into a replacement content host",async()=>{
    const old=pending();const {card,content,render}=classic(()=>old.promise);
    const request=render("old");const replacement=document.createElement("div");replacement.textContent="Rebuilt card";card.$=()=>replacement;
    old.resolve({albums:[{name:"Old album"}]});await request;
    expect(replacement.textContent).toBe("Rebuilt card");expect(content.textContent).toBe("Loading");
  });
  it("still renders the active query after a stale callback was skipped",async()=>{
    const {card,content,render}=classic(async()=>({albums:[{name:"Current album"}]}));card._state.query="new";
    await render("old");await render("new");expect(card._search).toHaveBeenCalledExactlyOnceWith("new");expect(content.textContent).toContain("Current album");
  });
});

describe("now-playing side search ownership",()=>{
  it.each(["query","view"])("ignores a late result after changing %s",async change=>{
    const old=pending(),body=document.createElement("div"),title=document.createElement("div"),count=document.createElement("div");document.body.append(body,title,count);
    const nodes={nowQueuePanelBody:body,nowQueuePanelTitle:title,nowQueuePanelCount:count};
    const card={_state:{view:"now_playing",nowPlayingQuery:"old",sidePanelToken:0},$:id=>nodes[id],_search:()=>old.promise,_i18n:String,_loadingStateHtml:()=>"Loading",_nowPlayingSearchResultsHtml:()=>"Old result",_hydrateImages:vi.fn(),_highlightNowPlaying:vi.fn()};
    const request=prototype._updateNowPlayingSidePanel.call(card);
    if(change==="query")card._state.nowPlayingQuery="";else card._state.view="albums";
    body.textContent="Current view";old.resolve({albums:[{}]});await request;
    expect(body.textContent).toBe("Current view");expect(card._hydrateImages).not.toHaveBeenCalled();
  });
});
