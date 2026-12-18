import { maCommandAvailable, maCommandSupports, safeWebUrl } from "./ma-capabilities.js";
import { extractCurrentLyricsRawText } from "./presentation.js";

const preview = "music/tracks/preview";
const lyrics = "metadata/get_track_lyrics";
const lookup = "music/item_by_uri";
const scope = card => JSON.stringify([card._state.engineFamilyScope, card._state.engineInstanceId, card._state.engineProfileId]);

// Read only the advertised endpoint. Missing or failed optional sections never
// hold up a collection's normal load, sort controls or playback actions.
export function catalogArgs(card, detail, command, limit) {
  if (!maCommandAvailable(card, command)) return null;
  const refs = card._libraryMediaDetailCommandArgsList(detail, detail.media_type);
  const source = command === preview ? refs.find(ref => ref.provider !== "library") || refs[0] : refs[0];
  if (!source) return null;
  const args = {item_id:source.item_id, provider_instance_id_or_domain:source.provider};
  if (limit && maCommandSupports(card, command, "limit")) args.limit = limit;
  return args;
}

export async function readCatalog(card, command, args) {
  const key = `catalog:${scope(card)}:${command}:${JSON.stringify(args)}`;
  const cached = card._cache.library.get(key);
  if (cached && Date.now() - cached.ts < Number(card._config.cache_ttl || 300000)) return cached.value;
  const pending = card._libraryDetailLoadPromises.get(key);
  if (pending) return pending;
  const request = card._callEngineMaCommand(command, args).then(raw => {
    const value = raw?.result ?? raw?.response ?? raw;
    if (!Array.isArray(value) || value.length) card._cache.library.set(key, {ts:Date.now(), value});
    return value;
  });
  card._libraryDetailLoadPromises.set(key, request);
  try { return await request; }
  finally { if (card._libraryDetailLoadPromises.get(key) === request) card._libraryDetailLoadPromises.delete(key); }
}

export function catalogSection(card, title, items, type, {versions = false, list = false} = {}) {
  if (!items?.length) return "";
  return `<section class="catalog-section ${list ? "catalog-list" : "catalog-shelf"}">
    <h3 class="media-section-title">${card._esc(title)}</h3>
    ${card._mediaItemsListHtml(items, type, {layout:list ? "list" : "grid", virtual:false, versions})}
  </section>`;
}

export function versionCaption(card, item) {
  const provider = item.provider_instance || item.provider_domain || item.provider;
  const providers = card._state.maCapabilities?.providers || [];
  const source = providers.find(candidate => candidate.instance_id === provider)
    || providers.find(candidate => candidate.domain === provider);
  const name = source?.name || (provider === "library" ? card._m("In library", "בספרייה") : provider);
  return [item.version, card._mediaDateLabel(item), name, item.duration && card._fmtDur(item.duration)].filter(Boolean).join(" · ");
}

function detailFacts(card, item) {
  const metadata = item.metadata || {};
  const genres = Array.isArray(metadata.genres) ? metadata.genres.slice(0, 3) : [];
  const facts = [item.version, card._mediaDateLabel(item), item.duration && card._fmtDur(item.duration), ...genres];
  if (item.media_type === "track") {
    const bpm = item.bpm ?? metadata.bpm;
    const key = item.musical_key || metadata.musical_key || metadata.camelot_key || item.key || metadata.key;
    const energyLevel = item.energy_level ?? metadata.energy_level;
    const energy = item.energy ?? metadata.energy;
    if (Number(bpm) > 0 && Number.isFinite(Number(bpm))) facts.push(`${Number(bpm)} BPM`);
    if (typeof key === "string" && key.trim()) facts.push(`${card._m("Key", "סולם")} ${key}`);
    if (Number.isInteger(energyLevel) && energyLevel >= 1 && energyLevel <= 10) {
      facts.push(`${card._m("Energy", "אנרגיה")} ${energyLevel}/10`);
    } else if (energy != null && energy !== "" && Number.isFinite(Number(energy)) && energy >= 0 && energy <= 100) {
      facts.push(`${card._m("Energy", "אנרגיה")} ${Math.round(energy <= 1 ? energy * 100 : energy)}%`);
    }
  }
  return [...new Set(facts.filter(Boolean))].map(fact=>`<span dir="auto">${card._esc(fact)}</span>`).join("");
}

function relatedLinks(card, item) {
  const links = [];
  const add = (value, type, fallback) => {
    const normalized = typeof value === "object" && value ? card._normalizeSearchItem(value, type) : null;
    const name = normalized?.name || (typeof value === "string" ? value : fallback);
    if (!name) return;
    if (!normalized?.uri || normalized.uri === item.uri) links.push(`<bdi>${card._esc(name)}</bdi>`);
    else links.push(`<button type="button" class="catalog-link" data-media-open="${card._esc(normalized.uri)}" data-media-name="${card._esc(name)}" data-media-type="${type}" data-media-image="${card._esc(card._artUrl(normalized, {size:512}))}"><bdi>${card._esc(name)}</bdi></button>`);
  };
  if (item.artists?.length && Array.isArray(item.artists)) item.artists.forEach(artist => add(artist, "artist"));
  else add(item.artist, "artist", item.artist_str);
  if (item.media_type === "track") add(item.album, "album");
  return links.join(" · ");
}

export function stopCatalogPreview(body) {
  const audio = body?.querySelector?.("[data-track-preview-audio]");
  if (!audio) return;
  audio.onerror = null;
  audio.pause();
  audio.removeAttribute("src");
  audio.remove();
}

function mountTrackTools(card, host, item, current) {
  const embedded = extractCurrentLyricsRawText({media_item:item});
  const canFetchLyrics = item.item_id && maCommandAvailable(card, lyrics);
  const args = catalogArgs(card, item, preview);
  host.innerHTML = `${args ? `<button type="button" data-track-preview class="chip-btn">${card._esc(card._m("Preview", "האזנה מקדימה"))}</button>` : ""}
    ${embedded || canFetchLyrics ? `<details class="catalog-lyrics"><summary>${card._esc(card._i18n("ui.lyrics"))}</summary><pre dir="auto"></pre></details>` : ""}`;
  const panel = host.querySelector("details");
  if (panel) {
    const text = panel.querySelector("pre");
    text.textContent = embedded ? card._stripLyricsTimestamps(embedded) : card._i18n("ui.loading_lyrics");
    panel.ontoggle = async () => {
      if (!panel.open || embedded || !current() || panel.dataset.loaded) return;
      panel.dataset.loaded = "1";
      try {
        const result = await card._callEngineMaCommand(lyrics, {track:item});
        const raw = Array.isArray(result) ? result[1] || result[0] : card._coerceLyricsRawText(result);
        if (current()) text.textContent = raw ? card._stripLyricsTimestamps(raw) : card._i18n("ui.no_lyrics_found");
      } catch {
        if (current()) text.textContent = card._i18n("ui.lyrics_unavailable_right_now");
        delete panel.dataset.loaded;
      }
    };
  }
  const button = host.querySelector("[data-track-preview]");
  if (!button) return;
  const unavailable = () => {
    if (!current()) return;
    stopCatalogPreview(host);
    button.disabled = false;
    button.hidden = false;
    card._toastError(card._m("Preview unavailable", "אין אפשרות להאזנה מקדימה"));
  };
  button.onclick = async event => {
    event.stopPropagation();
    if (!current() || button.disabled) return;
    button.disabled = true;
    try {
      const result = await card._callEngineMaCommand(preview, args);
      if (!current()) return;
      const url = safeWebUrl(result?.url || result);
      if (!url.startsWith("https://")) return unavailable();
      // Never send HA credentials or touch a player queue. Native controls
      // require a second explicit play gesture and keep a local stop control.
      const audio = document.createElement("audio");
      audio.dataset.trackPreviewAudio = "";
      audio.controls = true;
      audio.preload = "none";
      audio.setAttribute("aria-label", button.textContent);
      audio.onerror = unavailable;
      audio.src = url;
      button.hidden = true;
      button.after(audio);
      audio.focus();
    } catch { unavailable(); }
  };
}

export function mountLibraryCatalog(card, body, detail) {
  const type = detail.media_type;
  // Optional provider lookups should never compete with the primary listing.
  if (detail.loading || detail.error || !["album", "track", "artist"].includes(type)) return;
  const shell = body.querySelector(".media-detail-shell");
  if (!shell) return;
  const identity = scope(card);
  const current = () => body.contains(shell) && card._state.menuOpen && card._state.menuPage === "media_detail"
    && card._state.mobileLibraryDetail === detail && scope(card) === identity;
  const sections = type === "artist" ? [
    ["music/artists/top_tracks", "track", card._m("Top tracks", "שירים מובילים"), 6],
    ["music/artists/top_albums", "album", card._m("Top albums", "אלבומים מובילים"), 10],
    ["music/artists/similar_artists", "artist", card._m("Similar artists", "אמנים דומים"), 12],
  ] : type === "album" ? [
    ["music/albums/album_versions", "album", card._m("Album versions", "גרסאות האלבום"), 20],
  ] : [
    ["music/tracks/track_versions", "track", card._m("Track versions", "גרסאות השיר"), 20],
    ["music/tracks/similar_tracks", "track", card._m("Similar tracks", "שירים דומים"), 12],
  ];
  if (type !== "artist") {
    const showMetadata = item => {
      if (!current()) return;
      const links = shell.querySelector("[data-catalog-links]");
      if (links) links.innerHTML = relatedLinks(card, item);
      const facts = shell.querySelector("[data-catalog-facts]");
      if (facts) facts.innerHTML = detailFacts(card, item);
      const art = card._artUrl(item, {size:card._performanceModeEnabled() ? 384 : 768});
      const cover = shell.querySelector(".media-detail-art");
      if (cover && art && cover.querySelector("img")?.dataset.homeiiArtSrc !== art) {
        cover.innerHTML = card._imgHtml(art, "", {fallbackIcon:type === "track" ? "tracks" : "album", loading:"eager"});
        card._hydrateImages(cover);
        const menu = card.$("mobileMenu");
        if (menu) {
          menu.style.setProperty("--menu-dynamic-art", `url(${JSON.stringify(art)})`);
          card._applyMenuDetailTheme(menu, art, item);
        }
      }
      const tools = shell.querySelector("[data-catalog-tools]");
      if (type === "track" && tools) mountTrackTools(card, tools, item, current);
    };
    if (maCommandAvailable(card, lookup, {allowUnknown:true})) {
      const args = {uri:detail.uri, ...(maCommandSupports(card, lookup, "allow_update_metadata") ? {allow_update_metadata:false} : {})};
      readCatalog(card, lookup, args).then(raw => {
        const item = raw?.media_item || raw?.item || raw;
        showMetadata(item && typeof item === "object" && !Array.isArray(item) && (!item.media_type || item.media_type === type)
          ? {media_type:type, uri:detail.uri, ...item} : detail);
      }, () => showMetadata(detail));
    } else showMetadata(detail);
  }
  for (const [command, kind, title, limit] of sections) {
    const args = catalogArgs(card, detail, command, limit);
    if (!args) continue;
    const slot = document.createElement("div");
    slot.className = "catalog-slot";
    const target = command.includes("/top_") ? shell.querySelector("[data-artist-highlights]") : shell;
    (target || shell).append(slot);
    readCatalog(card, command, args).then(raw => {
      if (!current()) return;
      const items = card._libraryMediaItemsFromPayload(raw, kind)
        .filter(item => item.uri && item.uri !== detail.uri).slice(0, limit);
      if (!items.length) return;
      slot.innerHTML = catalogSection(card, title, items, kind, {versions:command.endsWith("_versions"), list:command.endsWith("/top_tracks")});
      card._hydrateImages(slot);
    }).catch(error => card._debugLog?.("debug", "[HOMEii library]", command, error));
  }
}
