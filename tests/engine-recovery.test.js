// @vitest-environment jsdom
import {afterAll, describe, expect, it, vi} from "vitest";
import "../src/homeii-music-flow.js";

vi.hoisted(() => { vi.useFakeTimers(); });
afterAll(() => { vi.clearAllTimers(); vi.useRealTimers(); });
const prototype = globalThis.customElements.get("homeii-music-flow").prototype;
const deferred = () => { let resolve, reject; const promise = new Promise((ok, fail) => { resolve=ok; reject=fail; }); return {promise,resolve,reject}; };
const result = (version="1.2.0", instance="a") => ({version,instance_id:instance,profile_id:"room",capabilities:{queue_snapshots:true}});
const flush = async () => { for(let index=0;index<5;index++) await Promise.resolve(); };
function fixture({subscriptions=false}={}) {
  const card={isConnected:true,_config:{card_id:"card",homeii_engine_instance_id:"a",homeii_engine_profile_id:"room"},
    _hass:{connection:{subscribeMessage:vi.fn(async()=>vi.fn())}},
    _state:{engineContext:null,engineCapabilities:{},engineLastChecked:0,selectedPlayer:"speaker"},
    _engineSnapshotRevisions:new Map(),_homeiiEngineMode:()=>"required",_homeiiEngineRequired:()=>true,_homeiiEngineTimeoutMs:()=>3500,
    _homeiiEngineCommand:vi.fn(async()=>result()),_clearEngineArtworkDependentCaches:vi.fn(),_handleHomeiiEngineMusicAssistantEvent:vi.fn(),_debugLog:vi.fn(),
    _refreshHomeiiEngineContext:prototype._refreshHomeiiEngineContext,
    _subscribeHomeiiEngineMusicAssistantEvents:subscriptions?prototype._subscribeHomeiiEngineMusicAssistantEvents:vi.fn(),
    _unsubscribeHomeiiEngineMusicAssistantEvents:prototype._unsubscribeHomeiiEngineMusicAssistantEvents,
    _homeiiEngineConfiguredInstanceId(){return this._config.homeii_engine_instance_id || "";},
    _homeiiEngineConfiguredProfileId(){return this._config.homeii_engine_profile_id || "";},
    _homeiiEngineResolvedInstanceId(){return this._config.homeii_engine_instance_id || this._state.engineInstanceId || "";},
  };
  return card;
}

describe("Engine transport identity",()=>{
  it.each(["ws success","ws failure","http success","http failure"])("ignores obsolete %s without changing the new connection state",async(route)=>{
    const card=fixture(), pending=deferred(); let current=true;
    card._homeiiEngineCommand=prototype._homeiiEngineCommand;
    card._homeiiEngineMessage=()=>({type:"homeii_flow/bootstrap/get"});
    card._homeiiEngineHttpFallbackAllowed=()=>true;
    card._callHomeAssistantWs=vi.fn(()=>route.startsWith("ws")?pending.promise:Promise.reject(new Error("socket failed")));
    card._homeiiEngineHttpCommand=vi.fn(()=>pending.promise);
    const request=card._homeiiEngineCommand("bootstrap/get",{}, {isCurrent:()=>current});
    await flush();
    card._state.engineStatus="checking";card._state.engineLastError="new connection";
    current=false;
    if(route.endsWith("failure"))pending.reject(new Error("obsolete failure"));else pending.resolve(result());
    expect(await request).toBeNull();
    expect(card._state.engineStatus).toBe("checking");
    expect(card._state.engineLastError).toBe("new connection");
    if(route.startsWith("ws"))expect(card._homeiiEngineHttpCommand).not.toHaveBeenCalled();
  });
});

describe("Engine context recovery",()=>{
  it("shares the first handshake with forced and nonforced callers instead of returning null",async()=>{
    const card=fixture(), request=deferred();card._homeiiEngineCommand.mockReturnValue(request.promise);
    const first=card._refreshHomeiiEngineContext({force:true});
    const requestOptions=card._homeiiEngineCommand.mock.calls[0][2];
    expect(requestOptions.isCurrent?.()).toBe(true);
    const forced=card._refreshHomeiiEngineContext({force:true});
    const normal=card._refreshHomeiiEngineContext();
    expect(card._homeiiEngineCommand).toHaveBeenCalledOnce();
    request.resolve(result());
    const replies=await Promise.all([first,forced,normal]);
    expect(replies.every(value=>value===replies[0])).toBe(true);
    expect(replies[0].version).toBe("1.2.0");
    expect(card._subscribeHomeiiEngineMusicAssistantEvents).toHaveBeenCalledOnce();
    expect(await card._refreshHomeiiEngineContext()).toBe(replies[0]);
    expect(card._homeiiEngineCommand).toHaveBeenCalledOnce();
    expect(requestOptions.isCurrent()).toBe(false);
  });
  it("shares a single legacy fallback while a bootstrap response is empty",async()=>{
    const card=fixture(), fallback=deferred();
    card._homeiiEngineCommand.mockResolvedValueOnce(null).mockReturnValueOnce(fallback.promise);
    const first=card._refreshHomeiiEngineContext({force:true});await flush();
    const second=card._refreshHomeiiEngineContext({force:true});
    expect(card._homeiiEngineCommand.mock.calls.map(([command])=>command)).toEqual(["bootstrap/get","get_context"]);
    fallback.resolve(result());await Promise.all([first,second]);
    expect(card._state.engineStatus).toBe("connected");
  });
  it.each(["connection","profile","config"])("ignores obsolete handshake results after a %s change and starts a fresh nonforced check",async(change)=>{
    const card=fixture(), old=deferred(), fresh=deferred();
    card._homeiiEngineCommand.mockReturnValueOnce(old.promise).mockReturnValueOnce(fresh.promise);
    const first=card._refreshHomeiiEngineContext({force:true});
    if(change==="connection")card._hass.connection={};
    else if(change==="profile")card._config.homeii_engine_profile_id="new-room";
    else card._config={...card._config,card_id:"new-card"};
    const second=card._refreshHomeiiEngineContext();
    expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(2);
    fresh.resolve(result("1.3.0","b"));const expected=await second;
    old.resolve({...result("0.1.0"),interface_preferences:{night_mode:"on"},player_snapshot:{players:[{player_id:"obsolete"}]}});
    expect(await first).toBeNull();
    expect(card._state.engineContext).toBe(expected);
    expect(card._state.engineVersion).toBe("1.3.0");
    expect(card._state.mobileNightMode).toBeUndefined();
    expect(card._subscribeHomeiiEngineMusicAssistantEvents).toHaveBeenCalledOnce();
  });
  it("does not issue a fallback from an obsolete request or clear a newer in-flight check",async()=>{
    const card=fixture(), old=deferred(), fresh=deferred();
    card._homeiiEngineCommand.mockReturnValueOnce(old.promise).mockReturnValueOnce(fresh.promise);
    const first=card._refreshHomeiiEngineContext({force:true});card._hass.connection={};
    const second=card._refreshHomeiiEngineContext({force:true});old.resolve(null);await first;
    const third=card._refreshHomeiiEngineContext({force:true});
    expect(card._homeiiEngineCommand.mock.calls.map(([command])=>command)).toEqual(["bootstrap/get","bootstrap/get"]);
    fresh.resolve(result());expect(await second).toBe(await third);
  });
  it("releases rejected refreshes so a subsequent nonforced check can retry",async()=>{
    const card=fixture();card._homeiiEngineCommand.mockRejectedValueOnce(new Error("Disconnected"));
    await expect(card._refreshHomeiiEngineContext({force:true})).rejects.toThrow("Disconnected");
    expect((await card._refreshHomeiiEngineContext())?.version).toBe("1.2.0");
    expect(card._homeiiEngineCommand).toHaveBeenCalledTimes(2);
  });
  it("does not reuse the previous Engine context when a different profile fails its handshake",async()=>{
    const card=fixture();await card._refreshHomeiiEngineContext({force:true});
    card._config.homeii_engine_profile_id="missing-profile";card._homeiiEngineCommand.mockResolvedValue(null);
    expect(await card._refreshHomeiiEngineContext()).toBeNull();
    expect(card._state.engineAvailable).toBe(false);expect(card._state.engineContext).toBeNull();
    expect(card._state.engineStatus).toBe("required_missing");
  });
});

describe("Engine event subscription recovery",()=>{
  it.each(["reject","null","throw"])("retries a %s subscription on the same HA connection",async(failure)=>{
    const card=fixture({subscriptions:true}), unsubscribe=vi.fn(), subscribe=card._hass.connection.subscribeMessage;
    if(failure==="reject")subscribe.mockRejectedValueOnce(new Error("Disconnected"));
    else if(failure==="null")subscribe.mockResolvedValueOnce(null);
    else subscribe.mockImplementationOnce(()=>{throw new Error("Disconnected");});
    subscribe.mockResolvedValueOnce(unsubscribe);
    expect(()=>card._subscribeHomeiiEngineMusicAssistantEvents()).not.toThrow();await flush();
    card._subscribeHomeiiEngineMusicAssistantEvents();await flush();
    expect(subscribe).toHaveBeenCalledTimes(2);
    card._subscribeHomeiiEngineMusicAssistantEvents();expect(subscribe).toHaveBeenCalledTimes(2);
    card._unsubscribeHomeiiEngineMusicAssistantEvents();await flush();expect(unsubscribe).toHaveBeenCalledOnce();
  });
  it("coalesces pending subscribers and ignores an old callback after connection replacement",async()=>{
    const card=fixture({subscriptions:true}), pending=deferred(), oldUnsubscribe=vi.fn();
    const oldConnection=card._hass.connection;oldConnection.subscribeMessage.mockReturnValueOnce(pending.promise);
    card._subscribeHomeiiEngineMusicAssistantEvents();card._subscribeHomeiiEngineMusicAssistantEvents();
    expect(oldConnection.subscribeMessage).toHaveBeenCalledOnce();
    const oldCallback=oldConnection.subscribeMessage.mock.calls[0][0];
    card._hass.connection={subscribeMessage:vi.fn(async()=>vi.fn())};card._subscribeHomeiiEngineMusicAssistantEvents();
    oldCallback({data:{kind:"event",event:"player_updated"}});
    expect(card._handleHomeiiEngineMusicAssistantEvent).not.toHaveBeenCalled();
    pending.resolve(oldUnsubscribe);await flush();expect(oldUnsubscribe).toHaveBeenCalledOnce();
    card._hass.connection.subscribeMessage.mock.calls[0][0]({data:{kind:"event",event:"queue_updated"}});
    expect(card._handleHomeiiEngineMusicAssistantEvent).toHaveBeenCalledExactlyOnceWith({kind:"event",event:"queue_updated"});
    card._unsubscribeHomeiiEngineMusicAssistantEvents();await flush();
  });
  it("replaces the same connection subscription after an instance change and drops obsolete events",async()=>{
    const card=fixture({subscriptions:true}), unsubscribe=vi.fn(), subscribe=card._hass.connection.subscribeMessage;
    subscribe.mockResolvedValueOnce(unsubscribe);card._subscribeHomeiiEngineMusicAssistantEvents();await flush();
    card._config.homeii_engine_instance_id="b";
    subscribe.mock.calls[0][0]({data:{event:"old"}});
    expect(card._handleHomeiiEngineMusicAssistantEvent).not.toHaveBeenCalled();
    card._subscribeHomeiiEngineMusicAssistantEvents();await flush();
    expect(subscribe).toHaveBeenCalledTimes(2);
    expect(subscribe.mock.calls[1][1].instance_id).toBe("b");
    expect(unsubscribe).toHaveBeenCalledOnce();card._unsubscribeHomeiiEngineMusicAssistantEvents();await flush();
  });
  it("does not clear a replacement subscription when the old pending subscription rejects",async()=>{
    const card=fixture({subscriptions:true}), old=deferred(), fresh=deferred(), subscribe=card._hass.connection.subscribeMessage;
    subscribe.mockReturnValueOnce(old.promise).mockReturnValueOnce(fresh.promise);
    card._subscribeHomeiiEngineMusicAssistantEvents();card._config={...card._config,card_id:"other"};
    card._subscribeHomeiiEngineMusicAssistantEvents();old.reject(new Error("Disconnected"));await flush();
    card._subscribeHomeiiEngineMusicAssistantEvents();expect(subscribe).toHaveBeenCalledTimes(2);
    const unsubscribe=vi.fn();fresh.resolve(unsubscribe);await flush();
    card._unsubscribeHomeiiEngineMusicAssistantEvents();await flush();expect(unsubscribe).toHaveBeenCalledOnce();
  });
  it("drops events from a failed subscription until the next attempt succeeds",async()=>{
    const card=fixture({subscriptions:true}), subscribe=card._hass.connection.subscribeMessage;
    subscribe.mockRejectedValueOnce(new Error("Disconnected"));card._subscribeHomeiiEngineMusicAssistantEvents();await flush();
    subscribe.mock.calls[0][0]({data:{event:"unacknowledged"}});
    expect(card._handleHomeiiEngineMusicAssistantEvent).not.toHaveBeenCalled();
  });
});
