// @vitest-environment jsdom
import { afterAll, describe, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";
vi.hoisted(() => { vi.useFakeTimers(); });
afterAll(() => { vi.clearAllTimers(); vi.useRealTimers(); });
const proto = globalThis.customElements.get("homeii-music-flow").prototype;
function fixture(state = "idle") {
  const card = Object.create(proto);
  Object.defineProperty(card,"shadowRoot",{value:globalThis.document.createElement("div")});
  const player = {entity_id:"office",state,attributes:{supported_features:["pause"]}};
  Object.assign(card, {_state:{players:[player],selectedPlayer:"office"}, _directMaPlayers:[],
    _optimisticVolumeByPlayer:new Map(),_optimisticMuteByPlayer:new Map(),_optimisticPlaybackByPlayer:new Map(),
    _syncNowPlayingUI:vi.fn(),_loadPlayers:vi.fn(),_schedulePlayerStateRefresh:vi.fn(),
    _getSelectedPlayer:()=>card._state.players[0],_playerByEntityId:()=>card._state.players[0],
    _callHomeiiEnginePlayerCommand:vi.fn(async()=>true),_toastError:vi.fn(),_m:en=>en,
    _mediaControlFailureMessage:error=>error.message,
  });
  return card;
}
describe("playback command reliability",()=>{
  it("explains a still-running MA selection without marking the Engine offline",()=>{
    const card=fixture();card._handleMusicAssistantIssue=vi.fn();
    const error=Object.assign(new Error("pending"),{code:"ma_playback_busy"});
    expect(proto._mediaControlFailureMessage.call(card,error)).toContain("was not sent");
    error.code="ma_playback_pending";
    expect(proto._mediaControlFailureMessage.call(card,error)).toContain("before retrying");
    error.code="ma_playlist_delayed";
    expect(proto._mediaControlFailureMessage.call(card,error)).toContain("queue is unchanged");
    expect(card._handleMusicAssistantIssue).not.toHaveBeenCalled();
  });
  it("rejects denied MA control before dispatch, without suggesting HA admin access",async()=>{
    const card=fixture();card._state.maCapabilities={user:{role:"guest"},commands:{"players/cmd/play":{available:true,permitted:false}}};
    card._state.engineAvailable=true;card._homeiiEngineRequired=()=>true;card._homeiiEnginePlayerCommand=vi.fn();
    await expect(proto._callHomeiiEnginePlayerCommand.call(card,"office","play")).rejects.toThrow("Music Assistant role");
    expect(card._homeiiEnginePlayerCommand).not.toHaveBeenCalled();
  });
  it("keeps controls available when the MA server explicitly grants a legacy guest access",async()=>{
    const card=fixture();card._state.maCapabilities={user:{role:"guest"},commands:{"players/cmd/play":{available:true,permitted:true}}};
    card._state.engineAvailable=true;card._homeiiEngineRequired=()=>true;
    card._homeiiEnginePlayerCommand=vi.fn(async()=>({ok:true}));
    await expect(proto._callHomeiiEnginePlayerCommand.call(card,"office","play")).resolves.toBe(true);
    expect(card._homeiiEnginePlayerCommand).toHaveBeenCalledExactlyOnceWith({player:"office",command:"play"});
  });
  it("restores authoritative idle after an optimistic play expires",()=>{
    const card=fixture();
    card._setPlayerPlaybackOptimistic("office",{state:"playing"});
    expect(card._state.players[0].state).toBe("playing");
    vi.advanceTimersByTime(5100);
    const restored=card._applyOptimisticPlayerVolumeState(card._state.players[0]);
    expect(restored.state).toBe("idle");
    expect(card._playPauseActionForPlayer(restored)).toBe("play");
  });
  it("rolls back a rejected command without leaving a playing icon",async()=>{
    const card=fixture();card._callHomeiiEnginePlayerCommand.mockRejectedValue(new Error("offline"));
    await card._togglePlay();
    expect(card._state.players[0].state).toBe("idle");
    expect(card._toastError).toHaveBeenCalledWith("offline");
  });
  it("sends exactly one play for repeated clicks while idle resume is pending",async()=>{
    const card=fixture();let finish;
    card.shadowRoot.innerHTML='<button id="btnPlay">Play</button>';
    card._callHomeiiEnginePlayerCommand.mockImplementation(()=>new Promise(resolve=>{finish=resolve;}));
    const first=card._togglePlay();const second=card._togglePlay();
    expect(card._callHomeiiEnginePlayerCommand).toHaveBeenCalledExactlyOnceWith("office","play");
    expect(card.shadowRoot.querySelector('button').getAttribute('aria-busy')).toBe('true');
    expect(card.shadowRoot.querySelector('button').disabled).toBe(true);
    finish(true);await Promise.all([first,second]);
    expect(card.shadowRoot.querySelector('button').disabled).toBe(false);
  });
  it("uses authoritative idle on the next press after optimistic play expires without a poll",async()=>{
    const card=fixture();
    await card._togglePlay();
    vi.advanceTimersByTime(5100);
    await card._togglePlay();
    expect(card._callHomeiiEnginePlayerCommand.mock.calls).toEqual([["office","play"],["office","play"]]);
  });
  it("times out without retrying or leaving synthetic playback behind",async()=>{
    const card=fixture();card._callHomeiiEnginePlayerCommand.mockImplementation(()=>new Promise(()=>{}));
    const pending=card._togglePlay();
    await vi.advanceTimersByTimeAsync(15000);await pending;
    expect(card._state.players[0].state).toBe("idle");
    expect(card._callHomeiiEnginePlayerCommand).toHaveBeenCalledOnce();
    expect(card._toastError).toHaveBeenCalledWith(expect.stringContaining("not confirmed"));
    expect(card._playbackCommandPending.size).toBe(0);
  });
  it("suspends hidden UI loops without stopping browser playback and resumes once",()=>{
    const card=fixture("playing");
    Object.defineProperty(card,"isConnected",{value:true});
    Object.assign(card,{_uiViewportVisible:false,toggleAttribute:vi.fn(),_updateNowPlayingState:vi.fn(),_tickProgress:vi.fn(),_stopLocalSendspin:vi.fn()});
    card._startLoops();vi.advanceTimersByTime(12000);
    expect(card._updateNowPlayingState).not.toHaveBeenCalled();
    expect(card._tickProgress).not.toHaveBeenCalled();
    expect(card._stopLocalSendspin).not.toHaveBeenCalled();
    card._uiViewportVisible=true;card._syncUiWorkState();card._syncUiWorkState();
    vi.advanceTimersByTime(2100);
    expect(card._updateNowPlayingState).toHaveBeenCalledOnce();
    expect(card._tickProgress).toHaveBeenCalledTimes(3);
    clearInterval(card._pollTimer);clearInterval(card._progressTimer);
  });
  it("does not run progress animation while paused but retains snapshot recovery",()=>{
    const card=fixture("paused");Object.defineProperty(card,"isConnected",{value:true});
    Object.assign(card,{toggleAttribute:vi.fn(),_updateNowPlayingState:vi.fn(),_tickProgress:vi.fn()});
    card._startLoops();vi.advanceTimersByTime(10100);
    expect(card._tickProgress).not.toHaveBeenCalled();
    expect(card._updateNowPlayingState).toHaveBeenCalledOnce();
    clearInterval(card._pollTimer);
  });
  it("refreshes a library invalidated in the background once when visibility returns",async()=>{
    const card=fixture("paused");
    Object.assign(card,{_uiLoopsStarted:true,_homeiiMaLibraryRefreshPending:true,
      _syncUiWorkState:vi.fn(),_uiWorkVisible:()=>true,hasAttribute:()=>true,
      _updateNowPlayingState:vi.fn(async()=>{}),_renderMobileMenu:vi.fn(async()=>{})});
    card._state.menuOpen=true;card._state.menuPage="library_playlists";
    card._startUiVisibilityTracking();
    card._uiVisibilityHandler();card._uiVisibilityHandler();
    await Promise.resolve();
    expect(card._renderMobileMenu).toHaveBeenCalledOnce();
    expect(card._homeiiMaLibraryRefreshPending).toBe(false);
    card._stopUiVisibilityTracking();
  });
  it("restarts polling after a language rebuild clears existing interval handles",()=>{
    const card=fixture("playing");Object.defineProperty(card,"isConnected",{value:true});
    Object.assign(card,{toggleAttribute:vi.fn(),_updateNowPlayingState:vi.fn(),_tickProgress:vi.fn()});
    card._startLoops();clearInterval(card._pollTimer);clearInterval(card._progressTimer);
    card._startLoops();vi.advanceTimersByTime(2100);
    expect(card._updateNowPlayingState).toHaveBeenCalledOnce();
    expect(card._tickProgress).toHaveBeenCalledTimes(3);
    clearInterval(card._pollTimer);clearInterval(card._progressTimer);
  });
});
