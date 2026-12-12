// @vitest-environment jsdom
/* global document, SubmitEvent */
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {renderAdvancedMa, advancedMaHeading} from "../src/core/media/advanced-ma.js";

const flush = async () => { for (let i = 0; i < 15; i++) await Promise.resolve(); };
const deferred = () => { let resolve, reject; const promise = new Promise((yes,no) => {resolve=yes;reject=no;}); return {promise,resolve,reject}; };
const tracks = Array.from({length:12}, (_,i) => ({uri:`library://track/${i}`, name:`Track ${i}`, artists:[{name:`Artist ${i}`}], homeii_artwork_url:`/api/homeii_flow/artwork/${i}`}));
function setup({preview = tracks, player = "media_player.kitchen", commands = {}, mixes = []} = {}) {
  const body = document.createElement("div"); document.body.replaceChildren(body);
  const card = {
    _state:{menuPage:"smart_mixes", selectedPlayer:player, maCapabilities:{providers:[{domain:"smart_playlist",instance_id:"smart",available:true}],commands:{
      "smart_playlists/list":{available:true}, "smart_playlists/create":{available:true,parameters:["is_dynamic"]}, "smart_playlists/preview_tracks":{available:true}, ...commands,
    }}},
    _m:en=>en, _esc:v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;"),
    _selectedPlayerName:()=>"Kitchen", _getSelectedPlayer:()=>player?{entity_id:player,state:"idle"}:null,
    _getCurrentMediaUri:()=>"library://track/7", _mediaControlFailureMessage:e=>e.message,
    _artUrl:item=>item.homeii_artwork_url||"", _playMediaOnPlayer:vi.fn().mockResolvedValue(true), _closeMobileMenu:vi.fn(),
    _callEngineMaCommand:vi.fn((command)=>Promise.resolve(command==="smart_playlists/list"?mixes:command==="smart_playlists/create"?{uri:"smart://playlist/new",playlist_id:"new",name:"Evening"}:preview)),
  };
  return {card,body};
}
const previewCalls = card => card._callEngineMaCommand.mock.calls.filter(([command])=>command==="smart_playlists/preview_tracks");
const change = (form,name,value) => {form.elements[name].value=value;form.elements[name].dispatchEvent(new Event("input",{bubbles:true}));};
const submitPlay = body => {const form=body.querySelector("form");form.elements.name.value="Evening";form.dispatchEvent(new SubmitEvent("submit",{bubbles:true,cancelable:true,submitter:body.querySelector("[data-mix-start]")}));};

describe("Live Mix",()=>{
  beforeEach(()=>vi.useFakeTimers());
  afterEach(()=>{vi.clearAllTimers();vi.useRealTimers();document.body.replaceChildren();});

  it("keeps tuning collapsed and makes the first mix playable without filling a form",async()=>{
    const {card,body}=setup();await renderAdvancedMa(card,body,"smart_mixes");await flush();
    expect(advancedMaHeading(card,"smart_mixes")[0]).toBe("Live Mix");
    const details=body.querySelector("details[data-mix-tuning]");
    expect(details).not.toBeNull();expect(details.open).toBe(false);
    expect(details.querySelector('[name="yearFrom"]')).not.toBeNull();
    expect(details.querySelector('[name="limit"]')).not.toBeNull();
    expect([...body.querySelectorAll('input,select')].every(field=>details.contains(field))).toBe(true);
    expect(body.querySelector('[name="name"]').value).toBe("Live Mix 1");
    body.querySelector("form").dispatchEvent(new SubmitEvent("submit",{cancelable:true,submitter:body.querySelector("[data-mix-start]")}));
    await flush();expect(card._playMediaOnPlayer).toHaveBeenCalledOnce();
  });

  it("previews on opening with bounded artwork and honest sample labeling, without saving or playing",async()=>{
    const {card,body}=setup();await renderAdvancedMa(card,body,"smart_mixes");await flush();
    expect(previewCalls(card)).toEqual([["smart_playlists/preview_tracks",{rules:{logic:"AND",favorites_only:false,limit:50,is_dynamic:true},limit:12}]]);
    expect(body.querySelectorAll("[data-mix-cover]")).toHaveLength(6);
    expect(body.textContent).toContain("Artist 0");expect(body.textContent).not.toContain("[object Object]");
    expect(body.querySelector("[data-mix-preview-status]").textContent).toMatch(/sample|preview/i);
    expect(body.querySelector("[data-mix-start]").textContent).toContain("Save & play");
    expect(body.querySelector("[data-mix-target]").textContent).toContain("Kitchen");
    expect(card._callEngineMaCommand.mock.calls.some(([command])=>command==="smart_playlists/create")).toBe(false);
    expect(card._playMediaOnPlayer).not.toHaveBeenCalled();
  });

  it("opens customization for an invalid hidden field when the play button is clicked",async()=>{
    const {card,body}=setup();await renderAdvancedMa(card,body,"smart_mixes");await flush();
    const details=body.querySelector("[data-mix-tuning]");
    body.querySelector('[name="name"]').value="";
    body.querySelector("[data-mix-start]").click();await flush();
    expect(details.open).toBe(true);
    expect(card._callEngineMaCommand.mock.calls.some(([command])=>command==="smart_playlists/create")).toBe(false);
    expect(card._playMediaOnPlayer).not.toHaveBeenCalled();
  });

  it("updates existing fields from quick chips and coalesces rapid filter changes",async()=>{
    const {card,body}=setup();await renderAdvancedMa(card,body,"smart_mixes");await flush();
    body.querySelector('[data-mix-filter="favorites"]').click();body.querySelector('[data-mix-filter="unplayed"]').click();body.querySelector('[data-mix-filter="nineties"]').click();
    const form=body.querySelector("form");expect(form.elements.favorites.checked).toBe(true);expect(form.elements.unplayedDays.value).toBe("7");expect(form.elements.yearFrom.value).toBe("1990");expect(form.elements.yearTo.value).toBe("1999");
    expect(body.querySelector("[data-mix-start]").disabled).toBe(true);expect(previewCalls(card)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(350);
    expect(previewCalls(card)).toHaveLength(2);expect(previewCalls(card)[1][1].rules).toMatchObject({favorites_only:true,last_played_before_value:7,year_from:1990,year_to:1999});
    change(form,"yearTo","2000");expect(body.querySelector('[data-mix-filter="nineties"]').getAttribute("aria-pressed")).toBe("false");
  });

  it("invalidates a pending preview immediately and starts only the latest queued read",async()=>{
    const pending=deferred(), latest=deferred();const {card,body}=setup({preview:pending.promise});
    await renderAdvancedMa(card,body,"smart_mixes");
    change(body.querySelector("form"),"yearFrom","1990");await vi.advanceTimersByTimeAsync(350);
    change(body.querySelector("form"),"yearFrom","2000");await vi.advanceTimersByTimeAsync(350);
    expect(previewCalls(card)).toHaveLength(1);
    card._callEngineMaCommand.mockImplementation(command=>command==="smart_playlists/preview_tracks"?latest.promise:Promise.resolve([]));
    pending.resolve([{name:"Old filter",uri:"library://track/old"}]);await flush();
    expect(body.textContent).not.toContain("Old filter");expect(previewCalls(card)).toHaveLength(2);
    expect(previewCalls(card)[1][1].rules.year_from).toBe(2000);
    latest.resolve([{name:"Current filter",uri:"library://track/current"}]);await flush();expect(body.textContent).toContain("Current filter");
  });

  it("discards a stale response even during the debounce interval",async()=>{
    const pending=deferred();const {card,body}=setup({preview:pending.promise});await renderAdvancedMa(card,body,"smart_mixes");
    change(body.querySelector("form"),"yearTo","1999");pending.resolve([{name:"Stale track"}]);await flush();
    expect(body.textContent).not.toContain("Stale track");expect(body.querySelector("[data-mix-start]").disabled).toBe(true);
  });

  it.each(["player","view","detached"])("does not update or fetch after the %s changes",async(kind)=>{
    const pending=deferred();const {card,body}=setup({preview:pending.promise});await renderAdvancedMa(card,body,"smart_mixes");
    change(body.querySelector("form"),"yearFrom","1990");
    if(kind==="player")card._state.selectedPlayer="media_player.other";else if(kind==="view")card._state.menuPage="main";else body.remove();
    pending.resolve([{name:"Late result"}]);await vi.advanceTimersByTimeAsync(1000);await flush();
    expect(body.textContent).not.toContain("Late result");expect(previewCalls(card)).toHaveLength(1);
  });

  it("keeps empty and failed previews non-playable and supports an explicit retry",async()=>{
    const {card,body}=setup({preview:[]});await renderAdvancedMa(card,body,"smart_mixes");await flush();
    expect(body.querySelector("[data-mix-start]").disabled).toBe(true);expect(body.textContent).toContain("No tracks matched");
    card._callEngineMaCommand.mockRejectedValueOnce(new Error("Provider unavailable"));body.querySelector("[data-mix-preview]").click();await flush();
    expect(body.querySelector("[data-mix-preview-status]").textContent).toContain("Provider unavailable");expect(body.querySelector("[data-mix-start]").disabled).toBe(true);
    card._callEngineMaCommand.mockResolvedValueOnce(tracks);body.querySelector("[data-mix-preview]").click();await flush();expect(body.querySelector("[data-mix-start]").disabled).toBe(false);
  });

  it("preserves missing and failed artwork tiles and escaped track metadata",async()=>{
    const {card,body}=setup({preview:[{name:'<script>bad</script>',artists:["Singer"]},tracks[1]]});await renderAdvancedMa(card,body,"smart_mixes");await flush();
    expect(body.querySelectorAll("[data-mix-cover]")).toHaveLength(2);expect(body.querySelector("script")).toBeNull();
    const img=body.querySelector("[data-mix-cover] img");img.dispatchEvent(new Event("error"));
    expect(img.hidden).toBe(true);expect(body.querySelectorAll("[data-mix-cover]")).toHaveLength(2);expect(body.textContent).toContain("Track 1");
  });

  it("creates native rules then hands off only after verified playback resolves",async()=>{
    const pending=deferred();const {card,body}=setup();card._playMediaOnPlayer.mockReturnValue(pending.promise);
    await renderAdvancedMa(card,body,"smart_mixes");await flush();submitPlay(body);await flush();
    expect(card._callEngineMaCommand).toHaveBeenCalledWith("smart_playlists/create",{name:"Evening",rules:{logic:"AND",favorites_only:false,limit:50,is_dynamic:true},is_dynamic:true});
    expect(card._playMediaOnPlayer).toHaveBeenCalledWith("media_player.kitchen","smart://playlist/new","playlist","play",expect.objectContaining({verifyPlayback:true}));
    expect(card._closeMobileMenu).not.toHaveBeenCalled();expect(body.querySelector("[data-mix-status]").textContent).toMatch(/waiting|starting/i);
    pending.resolve(true);await flush();expect(card._closeMobileMenu).toHaveBeenCalledOnce();
  });

  it("retains the saved mix after unconfirmed playback and retries without creating a duplicate",async()=>{
    const {card,body}=setup();card._playMediaOnPlayer.mockResolvedValue(false);await renderAdvancedMa(card,body,"smart_mixes");await flush();submitPlay(body);await flush();
    expect(card._closeMobileMenu).not.toHaveBeenCalled();expect(body.querySelector("[data-mix-status]").textContent).toContain("not confirmed");
    expect(body.querySelector("[data-mix-play]")).not.toBeNull();submitPlay(body);await flush();
    expect(card._callEngineMaCommand.mock.calls.filter(([command])=>command==="smart_playlists/create")).toHaveLength(1);expect(card._playMediaOnPlayer).toHaveBeenCalledTimes(2);
  });

  it("does not play when the target changes while saving",async()=>{
    const pending=deferred();const {card,body}=setup();await renderAdvancedMa(card,body,"smart_mixes");await flush();card._callEngineMaCommand.mockReturnValueOnce(pending.promise);
    submitPlay(body);card._state.selectedPlayer="media_player.other";pending.resolve({uri:"smart://playlist/new"});await flush();expect(card._playMediaOnPlayer).not.toHaveBeenCalled();expect(card._closeMobileMenu).not.toHaveBeenCalled();
  });

  it("requires a selected player without blocking preview or save-only",async()=>{
    const {card,body}=setup({player:""});await renderAdvancedMa(card,body,"smart_mixes");await flush();expect(previewCalls(card)).toHaveLength(1);
    expect(body.querySelector("[data-mix-start]").disabled).toBe(true);expect(body.querySelector('[data-mix-save]').disabled).toBe(false);
  });

  it("keeps preview/create hidden when permissions are denied",async()=>{
    const {card,body}=setup({commands:{"smart_playlists/create":{available:true,permitted:false}}});await renderAdvancedMa(card,body,"smart_mixes");expect(body.querySelector("form")).toBeNull();expect(previewCalls(card)).toHaveLength(0);
  });

  it("resumes a debounced preview after a save-only operation finishes",async()=>{
    const pending=deferred();const {card,body}=setup();await renderAdvancedMa(card,body,"smart_mixes");await flush();
    const form=body.querySelector("form");form.elements.name.value="Evening";change(form,"yearFrom","1990");
    card._callEngineMaCommand.mockImplementation(command=>command==="smart_playlists/create"?pending.promise:Promise.resolve(tracks));
    form.dispatchEvent(new SubmitEvent("submit",{cancelable:true,submitter:form.querySelector("[data-mix-save]")}));
    await vi.advanceTimersByTimeAsync(350);pending.resolve({uri:"smart://playlist/new"});await flush();
    expect(previewCalls(card)).toHaveLength(2);expect(body.querySelector("[data-mix-start]").disabled).toBe(false);
  });

  it("does not show old artwork for invalid year rules and can recover after correction",async()=>{
    const {card,body}=setup();await renderAdvancedMa(card,body,"smart_mixes");await flush();
    const form=body.querySelector("form");change(form,"yearFrom","2020");change(form,"yearTo","1990");await vi.advanceTimersByTimeAsync(350);
    expect(body.querySelectorAll("[data-mix-cover]")).toHaveLength(0);expect(body.querySelector("[data-mix-start]").disabled).toBe(true);expect(previewCalls(card)).toHaveLength(1);
    change(form,"yearTo","2025");await vi.advanceTimersByTimeAsync(350);expect(body.querySelectorAll("[data-mix-cover]")).toHaveLength(6);
  });

  it("does not enable playback for an unresolved player",async()=>{
    const {card,body}=setup();card._getSelectedPlayer=()=>null;await renderAdvancedMa(card,body,"smart_mixes");await flush();
    expect(body.querySelector("[data-mix-start]").disabled).toBe(true);
  });

  it("loads only six library covers in the background with at most two detail reads",async()=>{
    const pending=[];
    const {card,body}=setup({preview:tracks.map(track=>({...track,homeii_artwork_url:undefined})),commands:{"music/tracks/get":{available:true}}});
    const original=card._callEngineMaCommand.getMockImplementation();
    card._callEngineMaCommand.mockImplementation((command,args)=>{if(command!=="music/tracks/get")return original(command,args);const read=deferred();pending.push({read,args});return read.promise;});
    await renderAdvancedMa(card,body,"smart_mixes");await flush();
    expect(body.textContent).toContain("Track 0");expect(body.querySelector("[data-mix-start]").disabled).toBe(false);expect(pending).toHaveLength(2);
    expect(pending[0].args).toEqual({item_id:"0",provider_instance_id_or_domain:"library",allow_update_metadata:false});
    pending[0].read.resolve(tracks[0]);await flush();expect(body.querySelector('[data-mix-cover] img').getAttribute("src")).toBe("/api/homeii_flow/artwork/0");expect(pending).toHaveLength(3);
    for(let i=1;i<6;i++){pending[i].read.resolve(tracks[i]);await flush();}
    expect(pending).toHaveLength(6);expect(body.querySelectorAll("[data-mix-cover] img")).toHaveLength(6);
    body.querySelector("[data-mix-preview]").click();await flush();expect(pending).toHaveLength(6);
  });

  it("drops old queued artwork lookups and never overlays their covers on a new preview",async()=>{
    const pending=[];const {card,body}=setup({preview:tracks.map(track=>({...track,homeii_artwork_url:undefined})),commands:{"music/tracks/get":{available:true}}});
    const original=card._callEngineMaCommand.getMockImplementation();
    card._callEngineMaCommand.mockImplementation((command,args)=>{if(command!=="music/tracks/get")return original(command,args);const read=deferred();pending.push(read);return read.promise;});
    await renderAdvancedMa(card,body,"smart_mixes");await flush();expect(pending).toHaveLength(2);
    card._callEngineMaCommand.mockResolvedValueOnce([{uri:"spotify://track/new",name:"New selection"}]);
    change(body.querySelector("form"),"yearFrom","2000");await vi.advanceTimersByTimeAsync(350);
    pending[0].resolve(tracks[0]);pending[1].resolve(tracks[1]);await flush();
    expect(body.textContent).toContain("New selection");expect(body.querySelectorAll("[data-mix-cover] img")).toHaveLength(0);expect(pending).toHaveLength(2);
  });

  it("retries a transient artwork failure on refresh without poisoning the view cache",async()=>{
    const {card,body}=setup({preview:[{...tracks[0],homeii_artwork_url:undefined}],commands:{"music/tracks/get":{available:true}}});
    const original=card._callEngineMaCommand.getMockImplementation();let artReads=0;
    card._callEngineMaCommand.mockImplementation((command,args)=>command!=="music/tracks/get"?original(command,args):++artReads===1?Promise.reject(new Error("Temporary failure")):Promise.resolve(tracks[0]));
    await renderAdvancedMa(card,body,"smart_mixes");await flush();
    expect(body.querySelector("[data-mix-start]").disabled).toBe(false);expect(body.querySelectorAll("[data-mix-cover] img")).toHaveLength(0);
    body.querySelector("[data-mix-preview]").click();await flush();
    expect(body.querySelector("[data-mix-cover] img")?.getAttribute("src")).toBe("/api/homeii_flow/artwork/0");expect(artReads).toBe(2);
  });

  it("does not save or play when the name is missing or form limits are invalid",async()=>{
    const {card,body}=setup();await renderAdvancedMa(card,body,"smart_mixes");await flush();
    const form=body.querySelector("form"),submitter=body.querySelector("[data-mix-start]");
    form.elements.name.value="";
    form.dispatchEvent(new SubmitEvent("submit",{cancelable:true,submitter}));await flush();
    form.elements.name.value="Evening";form.elements.limit.value="2001";
    form.dispatchEvent(new SubmitEvent("submit",{cancelable:true,submitter}));await flush();
    expect(card._callEngineMaCommand.mock.calls.some(([command])=>command==="smart_playlists/create")).toBe(false);expect(card._playMediaOnPlayer).not.toHaveBeenCalled();
  });
});
