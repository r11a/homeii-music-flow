import {it, expect, vi} from "vitest";
import {milkDropSetupUrl} from "../src/core/media/visual-menu.js";
import {hasRelay, canMix, visualOptions, startMix, milkFrames, milkSize, ambientLight, setMode} from "../src/core/media/listening-visuals.js";
import {observePlayback} from "../src/core/media/live-diagnostics.js";

function fixture() {
  return {_state:{engineCapabilities:{listening_visuals:true},selectedPlayer:"room",maCapabilities:{
    providers:["milkdrop_visualizer","radio_playlist"].map(domain=>({domain,available:true})),
    commands:{"player_queues/play_media":{available:true}}
  }},_m:en=>en};
}

it("previews live choices even without a provider and defaults to still artwork",()=>{
  const card=fixture();
  expect(visualOptions(card).map(([mode])=>mode)).toEqual(["classic","ambient","wave","milk-bg","milk"]);
  expect(visualOptions(card)[0][2]).toBe(true);
  card._state.maCapabilities=null;
  expect(visualOptions(card)).toHaveLength(5);
  expect(hasRelay(card)).toBeFalsy();
  setMode(card,"ambient");
  expect(card._visualMode).toBe("classic");
});

it("links admins to a single MA add-on and falls back to setup help if ambiguous",()=>{
  const card={_hass:{user:{is_admin:true},panels:{d5369777_music_assistant_beta:{}}}};
  expect(milkDropSetupUrl(card)).toBe("/d5369777_music_assistant_beta/settings/marketplace?types=plugin");
  card._hass.panels.d5369777_music_assistant={};
  expect(milkDropSetupUrl(card)).toContain("music-assistant.io/plugins/");
  delete card._hass.panels.d5369777_music_assistant;
  card._hass.user.is_admin=false;
  expect(milkDropSetupUrl(card)).toContain("music-assistant.io/plugins/");
});

it("keeps MilkDrop background as a preference but only opens full screen on request",()=>{
  const storage=new Map();
  vi.stubGlobal("localStorage",{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)});
  try {
    const card=fixture();
    setMode(card,"milk-bg");
    setMode(card,"milk");
    expect(card._beforeMilk).toBe("milk-bg");
    expect(visualOptions(fixture()).find(option=>option[2])[0]).toBe("milk-bg");
  }finally{vi.unstubAllGlobals();}
});

it("gives sustained low tones more weight than fast transients and caps the glow",()=>{
  const levelFor=wave=>{
    const style={setProperty:vi.fn()};
    const light=ambientLight({style});
    for(let t=100;t<=2000;t+=100)light(wave,[80,220,120],0,t);
    expect(style.setProperty).toHaveBeenCalledTimes(1);
    return Number(style.opacity);
  };
  const bass=levelFor(Array.from({length:64},(_,i)=>i%32<16?70:-70));
  const treble=levelFor(Array.from({length:64},(_,i)=>i%2?70:-70));
  expect(bass).toBeGreaterThan(treble+.15);
  expect(bass).toBeLessThanOrEqual(.87);
});

it("smooths short spikes without painting an inset shadow",()=>{
  const style={setProperty:vi.fn()};
  const light=ambientLight({style});
  const color=[80,220,120];
  light([0,0],color,0,1000);
  const start=Number(style.opacity);
  light([125,-120],color,1,1050);
  expect(Number(style.opacity)).toBe(start);
  light([125,-120],color,1,1100);
  expect(Number(style.opacity)-start).toBeLessThan(.12);
  expect(style.setProperty).toHaveBeenCalledTimes(1);
  expect(style.boxShadow).toBeUndefined();
});

it("guards explicit mix playback, including double taps and provider loss",async()=>{
  const card=fixture();
  const uri="library://artist/8";
  card._homeiiEnginePlayMedia=vi.fn().mockResolvedValue({ok:true});
  card._scheduleQueueRefreshAfterMutation=vi.fn();
  expect(canMix(card,uri)).toBe(true);
  await Promise.all([startMix(card,uri),startMix(card,uri)]);
  expect(card._homeiiEnginePlayMedia).toHaveBeenCalledTimes(1);
  expect(card._homeiiEnginePlayMedia).toHaveBeenCalledWith(expect.objectContaining({player:"room",media_id:"radio_playlist://playlist/"+uri}),true);
  expect(card._mixStarting).toBe(false);
  card._state.maCapabilities.providers=[];
  await startMix(card,uri);
  expect(card._homeiiEnginePlayMedia).toHaveBeenCalledTimes(1);
});

it("resets position tracking after progress, missing observations and pause",()=>{
  const card=fixture();
  const player={state:"playing",attributes:{media_duration:98,media_position:0}};
  card._getSelectedPlayer=()=>player;
  for(let t=0;t<=16000;t+=1000)observePlayback(card,t);
  expect(card._positionSample.start).toBe(0);
  player.attributes.media_position=2;
  observePlayback(card,17000);
  expect(card._positionSample.start).toBe(17000);
  observePlayback(card,30000);
  expect(card._positionSample.start).toBe(30000);
  player.state="paused";
  observePlayback(card,31000);
  expect(card._positionSample).toBeNull();
});

it("bounds the MilkDrop pixel budget and respects device orientation",()=>{
  for(const [w,h] of [[440,940],[940,440],[390,844],[844,390]]){
    const [x,y]=milkSize(w,h,true);
    const [a,b]=milkSize(w,h,true,true);
    expect(x*y).toBeLessThan(425000);
    expect(Math.abs(x/y-w/h)).toBeLessThan(.015);
    expect(a*b).toBeLessThan(.6*x*y);
  }
});

it("coalesces bursts, preserves downbeats, backs off and cancels stale draws",()=>{
  let now=5,callback=null;
  const paint=vi.fn(),reduce=vi.fn(),fail=vi.fn();
  vi.stubGlobal("performance",{now:()=>now});
  vi.stubGlobal("requestAnimationFrame",fn=>{callback=fn;return 7;});
  vi.stubGlobal("cancelAnimationFrame",()=>{callback=null;});
  const step=ms=>{now+=ms;const fn=callback;callback=null;fn(now);};
  try{
    const frames=milkFrames(paint,reduce,fail);
    const samples=globalThis.btoa("b".repeat(1024));
    frames.push(globalThis.btoa("a".repeat(1024)),true);
    frames.push(samples,false);
    step(16);
    expect(paint.mock.calls[0][0][0]).toBe(98);
    expect(paint.mock.calls[0][1]).toBe(true);
    step(16);
    expect(paint).toHaveBeenCalledTimes(1);
    step(18);
    expect(paint.mock.calls[1][1]).toBe(false);
    step(200);
    expect(callback).toBeNull();
    frames.push(samples,true);step(220);
    frames.push(samples,false);step(16);
    expect(paint.mock.calls.at(-1)[1]).toBe(false);
    for(let i=0;i<52;i++){frames.push(samples,false);step(65);}
    expect(reduce).toHaveBeenCalledTimes(1);
    expect(fail).not.toHaveBeenCalled();
    frames.clear();
    expect(callback).toBeNull();
    frames.push("invalid!",false);step(16);
    expect(fail).toHaveBeenCalledTimes(1);
    expect(callback).toBeNull();
  }finally{vi.unstubAllGlobals();}
});
