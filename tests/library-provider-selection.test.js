// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { libraryProviderSelectorHtml, getProviderLibraryItems } from "../src/core/media/library-provider.js";

const command = "music/playlists/library_items";
function context(selected = "spotify--family") {
  return {
    _config: {}, _cache: { library: new Map() }, _libraryLoadPromises: new Map(),
    _state: { libraryProviderInstance: selected, maCapabilities: {
      commands: { [command]: { available: true, permitted: true, parameters: ["provider", "order_by", "limit", "offset", "search", "favorite"] } },
      providers: [
        { instance_id: "spotify--family", domain: "spotify", name: "Spotify", type: "music", available: true },
        { instance_id: "spotify--work", domain: "spotify", name: "Spotify", type: "music", available: true },
        { instance_id: "mcp--one", domain: "mcp", name: "Assistant", type: "plugin", available: true },
      ],
    } },
    _m: text => text, _esc: text => String(text).replaceAll('"', "&quot;"),
    _normalizeSearchItem: (item, type) => ({ ...item, media_type: type }),
    _callEngineMaCommand: vi.fn(async (_command, args) => [{ uri: `library://playlist/${args.provider}`, name: args.provider }]),
  };
}
describe("exact Library provider selection", () => {
  it("keeps mapped music folders selectable separately with no fallback or playback", async () => {
    const c = context("filesystem_local--second");
    const cmd = "music/albums/library_items";
    c._state.maCapabilities.commands[cmd] = c._state.maCapabilities.commands[command];
    c._state.maCapabilities.providers = ["first", "second"].map(id => ({
      domain:"filesystem_local", name:"NAS", instance_id:"filesystem_local--"+id, available:true,
    }));
    const element = globalThis.document.createElement("div");
    element.innerHTML = libraryProviderSelectorHtml(c, "album");
    expect(element.querySelector("select")?.value).toBe("filesystem_local--second");
    expect(element.textContent).toContain("NAS · filesystem_local--first");
    await getProviderLibraryItems(c,{type:"album"},"sort_name",20);
    expect(c._callEngineMaCommand).toHaveBeenCalledExactlyOnceWith(cmd, expect.objectContaining({ provider:"filesystem_local--second" }));
  });
  it("offers merged library by default and distinguishes same-name instances", () => {
    const c = context(""); const body = globalThis.document.createElement("div");
    body.innerHTML = libraryProviderSelectorHtml(c, "playlist");
    const select = body.querySelector("select");
    expect(select.value).toBe("");
    expect([...select.options].map(o => o.value)).toEqual(["", "spotify--family", "spotify--work"]);
    expect(select.options[1].textContent).not.toBe(select.options[2].textContent);
  });
  it("sends the exact selected provider, preserving search and favorites", async () => {
    const c = context();
    await getProviderLibraryItems(c, { type: "playlist" }, "sort_name", 60, "evening", true);
    expect(c._callEngineMaCommand).toHaveBeenCalledExactlyOnceWith(command, {
      provider: "spotify--family", order_by: "sort_name", limit: 60, offset: 0, search: "evening", favorite: true,
    });
  });
  it("never sends favorite false, which means dislikes on newer MA", async () => {
    const c = context(); await getProviderLibraryItems(c, { type: "playlist" }, "sort_name", 60, "", false);
    expect(c._callEngineMaCommand.mock.calls[0][1]).not.toHaveProperty("favorite");
  });
  it("isolates caches and in-flight work by exact provider instance", async () => {
    const c = context();
    const first = await getProviderLibraryItems(c, { type: "playlist" }, "sort_name", 60);
    expect(await getProviderLibraryItems(c, { type: "playlist" }, "sort_name", 60)).toEqual(first);
    c._state.libraryProviderInstance = "spotify--work";
    const second = await getProviderLibraryItems(c, { type: "playlist" }, "sort_name", 60);
    expect(first[0].name).toBe("spotify--family"); expect(second[0].name).toBe("spotify--work");
    expect(c._callEngineMaCommand).toHaveBeenCalledTimes(2);
  });
  it("does not broaden an empty selected library to another provider", async () => {
    const c = context(); c._callEngineMaCommand.mockResolvedValue([]);
    expect(await getProviderLibraryItems(c, { type: "playlist" }, "sort_name", 60)).toEqual([]);
    expect(c._callEngineMaCommand).toHaveBeenCalledTimes(1);
  });
  it.each(["offline", "removed", "unsupported", "denied"])("reports %s selection without falling back to All", async problem => {
    const c = context();
    if (problem === "offline") c._state.maCapabilities.providers[0].available = false;
    if (problem === "removed") c._state.maCapabilities.providers.shift();
    if (problem === "unsupported") c._state.maCapabilities.commands[command].parameters = [];
    if (problem === "denied") c._state.maCapabilities.commands[command].permitted = false;
    await expect(getProviderLibraryItems(c, { type: "playlist" }, "sort_name", 60)).rejects.toThrow();
    expect(c._callEngineMaCommand).not.toHaveBeenCalled();
    const body = globalThis.document.createElement("div"); body.innerHTML = libraryProviderSelectorHtml(c, "playlist");
    expect(body.querySelector("select").value).toBe("spotify--family");
    expect(body.querySelector('option[value=""]')).not.toBeNull();
  });
  it("keeps older or unknown MA on the existing merged library path", () => {
    const c = context(""); c._state.maCapabilities = null;
    expect(libraryProviderSelectorHtml(c, "playlist")).toBe("");
  });
  it("preserves native paging beyond a 500 item page", async () => {
    const c = context();
    c._callEngineMaCommand.mockImplementation(async (_command, args) => Array.from({ length: args.limit }, (_, n) => ({ uri: `library://playlist/${n + args.offset}` })));
    const items = await getProviderLibraryItems(c, { type: "playlist" }, "sort_name", 550);
    expect(items).toHaveLength(550);
    expect(c._callEngineMaCommand.mock.calls.map(([, args]) => [args.offset, args.limit])).toEqual([[0, 500], [500, 50]]);
  });
});
