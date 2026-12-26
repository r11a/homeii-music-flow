import { maCommandSupports } from "./ma-capabilities.js";

const roots = { playlist: "playlists", artist: "artists", album: "albums", track: "tracks", radio: "radios", podcast: "podcasts" };
const libraryCommand = type => roots[type] ? `music/${roots[type]}/library_items` : "";
export const selectedLibraryProvider = card => String(card._state?.libraryProviderInstance || "");

function musicProviders(card) {
  return (card._state.maCapabilities?.providers || []).filter(provider => provider?.instance_id
    && (provider.type === "music"
      || (!provider.type && provider.domain === "filesystem_local")
      || provider.supported_features?.some(feature => typeof feature === "string" && feature.startsWith("library_"))));
}

export function libraryProviderSelectorHtml(card, type) {
  const command = libraryCommand(type);
  if (!command) return "";
  const selected = selectedLibraryProvider(card), providers = musicProviders(card);
  const supported = maCommandSupports(card, command, "provider");
  if (!selected && (!supported || !providers.length)) return "";
  const t = (en, he) => card._esc(card._m(en, he));
  const options = providers.map(provider => {
    const name = provider.name || provider.instance_id;
    const duplicateName = providers.filter(other => (other.name || other.instance_id) === name).length > 1;
    const unavailable = provider.available === false || !supported;
    const label = `${name}${duplicateName ? ` · ${provider.instance_id}` : ""}`;
    return `<option value="${card._esc(provider.instance_id)}" ${provider.instance_id === selected ? "selected" : ""} ${unavailable ? "disabled" : ""}>${card._esc(label)}${unavailable ? ` (${t("Unavailable", "לא זמין")})` : ""}</option>`;
  });
  if (selected && !providers.some(provider => provider.instance_id === selected)) {
    options.push(`<option value="${card._esc(selected)}" selected disabled>${card._esc(selected)} (${t("Unavailable", "לא זמין")})</option>`);
  }
  return `<label class="library-source${selected ? " is-filtered" : ""}" title="${t("Library source", "מקור הספרייה")}"><span class="library-source-pulse" aria-hidden="true"></span><select class="media-sort-select settings-select" id="libraryProviderSelect" aria-label="${t("Library source", "מקור הספרייה")}"><option value="" ${!selected ? "selected" : ""}>${t("All music services", "כל שירותי המוזיקה")}</option>${options.join("")}</select></label>`;
}

export async function getProviderLibraryItems(card, meta, orderBy = "sort_name", limit = 250, query = "", favoritesOnly = false, start = 0) {
  const provider = selectedLibraryProvider(card), type = meta.type, command = libraryCommand(type);
  const source = musicProviders(card).find(item => item.instance_id === provider);
  if (!provider || !source || source.available === false || !maCommandSupports(card, command, "provider")) {
    throw new Error(card._m("This library source is unavailable. Choose All music services or another source.", "מקור הספרייה אינו זמין. בחר בכל שירותי המוזיקה או במקור אחר."));
  }
  const albumArtistsOnly = type === "artist" && card._state.albumArtistsOnly === true;
  if (albumArtistsOnly && !maCommandSupports(card, command, "album_artists_only")) {
    throw new Error(card._m("Album artist filtering is unavailable for this source.", "סינון אמני אלבומים אינו זמין למקור זה."));
  }
  const key = `provider-library:${JSON.stringify([card._state.engineInstanceId, card._state.engineProfileId, provider, type, orderBy, limit, query, favoritesOnly, albumArtistsOnly, start])}`;
  const cached = card._cache.library.get(key);
  if (cached && Date.now() - cached.ts < Number(card._config.cache_ttl || 300000)) return cached.items;
  const pending = card._libraryLoadPromises.get(key);
  if (pending) return pending;
  const request = (async () => {
    const items = [], seen = new Set();
    for (let offset = 0; offset < limit; offset += 500) {
      const pageLimit = Math.min(500, limit - offset);
      const raw = await card._callEngineMaCommand(command, {
        provider, order_by: orderBy, limit: pageLimit, offset: start + offset,
        ...(query ? { search: query } : {}), ...(favoritesOnly ? { favorite: true } : {}),
        ...(albumArtistsOnly ? { album_artists_only: true } : {}),
      });
      const page = Array.isArray(raw) ? raw : raw?.items;
      if (!Array.isArray(page)) throw new Error(card._m("Could not load this library source.", "לא ניתן לטעון את מקור הספרייה."));
      for (const item of page) {
        const id = item.uri || item.item_id;
        if (id && seen.has(id)) throw new Error(card._m("Library changed while loading. Try again.", "הספרייה השתנתה בזמן הטעינה. נסה שוב."));
        if (id) seen.add(id);
        items.push(card._normalizeSearchItem(item, type));
      }
      if (page.length < pageLimit) break;
    }
    card._cache.library.set(key, { ts: Date.now(), items });
    return items;
  })().finally(() => { if (card._libraryLoadPromises.get(key) === request) card._libraryLoadPromises.delete(key); });
  card._libraryLoadPromises.set(key, request);
  return request;
}
