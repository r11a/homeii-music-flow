// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";
vi.hoisted(() => { vi.useFakeTimers(); });

const prototype = globalThis.customElements.get("homeii-music-flow").prototype;
const originalSocket = globalThis.window.WebSocket;
let socket;
class FakeSocket {
  constructor(url) { this.url = url; this.send = vi.fn(); this.close = vi.fn(); socket = this; }
}
afterEach(() => { globalThis.window.WebSocket = originalSocket; vi.clearAllTimers(); vi.useRealTimers(); });

function context(bridge = true) {
  globalThis.window.WebSocket = FakeSocket;
  return {
    _state: { engineCapabilities: { sendspin_bridge: bridge } },
    _hass: { hassUrl: () => "https://home.example/" },
    _callHomeAssistantWs: vi.fn(async () => ({ path: "/api/homeii_flow/sendspin/device?authSig=short-lived" })),
    _localSendspinWsUrl: () => "ws://ma.example/sendspin",
    _maToken: "test-ma-token",
    _debugLog: vi.fn(), _localText: (english) => english,
  };
}

describe("Sendspin authenticated transport", () => {
  it("signs the selected Engine instance into the local playback route", async () => {
    const card = context();
    card._state.engineInstanceId = "family";
    const pending = prototype._openAuthenticatedSendspinSocket.call(card, "device");
    await Promise.resolve();
    expect(card._callHomeAssistantWs).toHaveBeenCalledWith({ type: "auth/sign_path", path: "/api/homeii_flow/sendspin/device?instance_id=family", expires: 30 });
    socket.onmessage({ data: '{"type":"auth_ok"}' });
    await pending;
  });
  it("uses the signed HA path and waits for explicit auth_ok without sending MA credentials", async () => {
    const card = context();
    const pending = prototype._openAuthenticatedSendspinSocket.call(card, "device");
    await Promise.resolve();
    socket.onopen();
    expect(socket.url).toBe("wss://home.example/api/homeii_flow/sendspin/device?authSig=short-lived");
    expect(card._callHomeAssistantWs).toHaveBeenCalledWith({ type: "auth/sign_path", path: "/api/homeii_flow/sendspin/device?instance_id=", expires: 30 });
    expect(socket.send).not.toHaveBeenCalled();
    let resolved = false;
    pending.then(() => { resolved = true; });
    socket.onmessage({ data: '{"type":"unrelated"}' });
    await Promise.resolve();
    expect(resolved).toBe(false);
    socket.onmessage({ data: '{"type":"auth_ok"}' });
    await expect(pending).resolves.toBe(socket);
    expect(JSON.stringify(card._debugLog.mock.calls)).not.toContain("short-lived");
  });

  it("rejects failed authentication and closes the socket", async () => {
    const pending = prototype._openAuthenticatedSendspinSocket.call(context(), "device");
    const rejected = expect(pending).rejects.toThrow("rejected");
    await Promise.resolve();
    socket.onmessage({ data: '{"type":"auth_invalid"}' });
    await rejected;
    expect(socket.close).toHaveBeenCalledOnce();
  });

  it("preserves direct MA authentication when the Engine has no bridge", async () => {
    const pending = prototype._openAuthenticatedSendspinSocket.call(context(false), "device");
    socket.onopen();
    expect(JSON.parse(socket.send.mock.calls[0][0])).toEqual({ type: "auth", token: "test-ma-token", client_id: "device" });
    socket.onmessage({ data: '{"type":"auth_ok"}' });
    await pending;
  });

  it("closes an unacknowledged connection on timeout", async () => {
    vi.useFakeTimers();
    const pending = prototype._openAuthenticatedSendspinSocket.call(context(), "device");
    const rejected = expect(pending).rejects.toThrow("Timed out");
    await Promise.resolve();
    await vi.advanceTimersByTimeAsync(10000);
    await rejected;
    expect(socket.close).toHaveBeenCalledOnce();
  });
});

describe("this-device foreground selection", () => {
  it("keeps a later manual selection and discovers the new local speaker without refocusing", async () => {
    let finish;
    const catalog = new Promise(resolve => { finish = resolve; });
    const card = Object.assign(Object.create(prototype), {
      _state: { players: [], selectedPlayer: "living" },
      _attachLocalSendspinLifecycleListeners: vi.fn(), _getSelectedPlayer: () => null,
      _isExternalBrowserPlayer: () => false, _rememberThisDevicePlayer: vi.fn(),
      _getBrowserPlayers: () => [], _focusConnectedThisDevicePlayer: vi.fn(() => false),
      _startLocalSendspinPlayer: vi.fn(async () => { card._localSendspinConnected = true; }),
      _homeiiEngineRequired: () => true, _refreshEnginePlayers: vi.fn(() => catalog),
      _scheduleThisDevicePlayerDiscovery: vi.fn(),
    });
    const pending = card._connectThisDevicePlayer();
    await Promise.resolve();
    expect(card._refreshEnginePlayers).toHaveBeenCalledWith({force:true,requireFresh:true});
    // _selectPlayer advances this generation when the user picks a network speaker.
    card._deviceFocusGeneration++;
    card._state.selectedPlayer = "kitchen";
    card._state.awaitingThisDevicePlayer = false;
    finish([]);
    expect(await pending).toBe(false);
    expect(card._state.selectedPlayer).toBe("kitchen");
    expect(card._focusConnectedThisDevicePlayer).toHaveBeenCalledOnce();
    expect(card._scheduleThisDevicePlayerDiscovery).toHaveBeenCalledOnce();
  });
  it("keeps the open players menu visible and renders the new row after selection", () => {
    const local = {entity_id:"media_player.local"};
    const card = Object.assign(Object.create(prototype), {
      _state:{players:[local],menuOpen:true,menuPage:"players"},
      _adoptLocalSendspinGlobalSession:vi.fn(), _localSendspinConnected:true,
      _getThisDevicePlayer:()=>local, _isLocalSendspinPlayer:()=>true,
      _isAvailableThisDevicePlayer:()=>true, _revealControlRoomThisDevicePlayer:vi.fn(),
      _selectPlayer:id=>{card._state.selectedPlayer = id;}, _closeMobileMenu:vi.fn(),
      _renderMobileMenu:vi.fn(async()=>{}),
    });
    expect(card._focusConnectedThisDevicePlayer()).toBe(true);
    expect(card._renderMobileMenu).toHaveBeenCalledOnce();
    expect(card._closeMobileMenu).not.toHaveBeenCalled();
  });
  it("refreshes an open player list through the Engine after automatic discovery", async () => {
    vi.useFakeTimers();
    const card = Object.assign(Object.create(prototype), {
      _state: { menuOpen: true, menuPage: "players", players: [] },
      _localSendspinConnected: true, _homeiiEngineRequired: () => true,
      _getThisDevicePlayer: () => card._state.players[0],
      _isLocalSendspinPlayer: p => !!p,
      _refreshEnginePlayers: vi.fn(async () => { card._state.enginePlayers = [{entity_id:"media_player.local"}]; }),
      _loadPlayers: () => { card._state.players = card._state.enginePlayers || []; },
      _renderMobileMenu: vi.fn(async () => card._state.players.length),
      _refreshDirectMaPlayers: vi.fn(async () => []),
    });
    card._scheduleThisDevicePlayerDiscovery();
    await vi.advanceTimersByTimeAsync(11000);
    expect(card._refreshEnginePlayers).toHaveBeenCalledTimes(1);
    expect(card._refreshDirectMaPlayers).not.toHaveBeenCalled();
    expect(await card._renderMobileMenu.mock.results[0].value).toBe(1);
  });
  it("identifies a renamed local player only by its exact native client ID", () => {
    const card = { _peekLocalSendspinPlayerId: () => "homeii_ma_phone" };
    const match = mass_player_id => prototype._isLocalSendspinPlayer.call(card, {
      attributes: { mass_player_id, friendly_name: "Kitchen iPad" },
    });
    expect(match("homeii_ma_phone")).toBe(true);
    expect(match("other_homeii_ma_phone")).toBe(false);
  });
  it("selects the connected local player manually and closes the menu", () => {
    const player = { entity_id: "media_player.local" };
    const card = {
      _state: { players: [player], selectedPlayer: "media_player.computer" },
      _adoptLocalSendspinGlobalSession: vi.fn(), _localSendspinConnected: true,
      _getThisDevicePlayer: () => player, _isLocalSendspinPlayer: () => true,
      _isAvailableThisDevicePlayer: () => true,
      _selectPlayer: vi.fn((id) => { card._state.selectedPlayer = id; }),
      _revealControlRoomThisDevicePlayer: vi.fn(), _closeMobileMenu: vi.fn(),
    };
    expect(prototype._focusConnectedThisDevicePlayer.call(card)).toBe(true);
    expect(card._selectPlayer).toHaveBeenCalledWith(player.entity_id, true);
    expect(card._closeMobileMenu).toHaveBeenCalledOnce();
  });
  it("does not change selection before the local connection is ready", () => {
    const card = { _adoptLocalSendspinGlobalSession: vi.fn(), _localSendspinConnected:false, _selectPlayer:vi.fn() };
    expect(prototype._focusConnectedThisDevicePlayer.call(card)).toBe(false);
    expect(card._selectPlayer).not.toHaveBeenCalled();
  });
});
