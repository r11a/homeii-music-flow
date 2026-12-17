import { getProviderLibraryItems } from "./library-provider.js";
import { maCommandAvailable, maCommandSupports } from "./ma-capabilities.js";

// A library URI and its exact provider mapping represent one search result.
// Provider IDs can be case sensitive. Keep alternate recordings and releases.
export function acceptSearchItem(seen, item, group, fallback) {
  const uri = String(item?.uri || item?.media_item?.uri || "").trim();
  const ids = new Set([group + ":" + (uri || fallback)]);
  const mappings = item?.provider_mappings || item?.media_item?.provider_mappings;
  const type = (item?.media_type || group.replace(/s$/, "")).toLowerCase();
  for (const mapping of Array.isArray(mappings) ? mappings : []) {
    const provider = mapping.provider_instance || mapping.provider_domain || mapping.provider;
    if (provider && mapping.item_id != null) ids.add(`${group}:${provider}://${type}/${mapping.item_id}`);
    if (mapping.uri) ids.add(group + ":" + mapping.uri);
  }
  for (const key of ids) if (seen.has(key)) return false;
  for (const key of ids) seen.add(key);
  return true;
}

// Filtering uses the two already loaded result sets. Switching source never
// repeats provider calls, and library cards stay in place as results arrive.
export function showSearchResults(card, host, search, options) {
  const {all, library, providers} = search;
  if (options.openDetails && card._hasSearchResults(library) && card._hasSearchResults(providers)) {
    let nav = host.querySelector(".catalog-search-sources");
    if (!nav) {
      nav = document.createElement("div");
      nav.className = "catalog-search-sources";
      for (const [key,label] of [["all",card._m("All results", "כל התוצאות")], ["library",card._m("In library", "בספרייה")], ["providers",card._m("Content providers", "ספקי תוכן")]]) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.dataset.searchSource = key;
        button.onclick = event => {
          event.stopPropagation();
          if (key === search.source) return;
          search.source = key;
          host.querySelector(".media-results")?.remove();
          showSearchResults(card, host, search, options);
        };
        nav.append(button);
      }
      // Install after the initial list so an empty host can still be replaced.
      if (!host.querySelector(".media-results")) appendSearchResults(card, host, search[search.source], options);
      host.prepend(nav);
    }
    for (const button of nav.children) button.setAttribute("aria-pressed", String(button.dataset.searchSource === search.source));
    if (!host.querySelector(".media-results")) {
      nav.insertAdjacentHTML("afterend", card._mediaSearchSectionsHtml(search[search.source], options));
      card._hydrateImages(host);
      return;
    }
  }
  appendSearchResults(card, host, options.openDetails ? search[search.source] : all, options);
}


// Retain pages only as long as the first page is alive in the existing cache.
const pages = new WeakMap();

export function libraryWindow(card, first, key, meta, order, query, favorite, provider, limit) {
  let state = pages.get(first);
  if (!state || state.key !== key) {
    state = { key, items:first, done:first.length < limit, offset:first.length, inflight:null, snapshot:{} };
    pages.set(first, state);
  }
  const albumArtistsOnly = meta.type === "artist" && card._state.albumArtistsOnly === true;
  const page = offset => provider ? getProviderLibraryItems(card, meta, order, limit, query, favorite, offset)
    : card._fetchLibrary(meta.type, order, limit, favorite, query, {
      offset, strict:true, albumArtistsOnly, snapshot:state.snapshot,
    });
  const next = async () => {
    const batch = await page(state.offset);
    const seen = new Set(state.items.map(item=>card._libraryItemStableKey(item,meta.type)));
    const additions = batch.filter(item=>{
      const id = card._libraryItemStableKey(item,meta.type);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
    state.offset += batch.length;
    state.done = batch.length < limit || !additions.length;
    if (additions.length) state.items = [...state.items,...additions];
  };
  const jump = async offset => {
    if (state.inflight) await state.inflight;
    state.inflight = (async () => {
      const batch = offset === 0 ? first : await page(offset);
      if (!batch.length) throw new Error(card._m("Library changed while loading. Try again.", "הספרייה השתנתה בזמן הטעינה. נסה שוב."));
      Object.assign(state, {items:batch, offset:offset + batch.length, done:batch.length < limit, jumpOffset:offset});
    })().finally(() => { state.inflight = null; });
    return state.inflight;
  };
  const filters = meta.type === "artist" && !query && order === "sort_name" ? {
    ...(provider ? {provider} : {}), ...(favorite ? {favorite:true} : {}), ...(albumArtistsOnly ? {album_artists_only:true} : {}),
  } : null;
  return { state, filters, jump, more:()=>state.inflight ||= next().finally(()=>{ state.inflight=null; }) };
}

// MA reports offsets into this exact artist listing. Skip the index if a
// selected filter cannot also be sent to the index endpoint.
async function mountLetterIndex(card, list, window, current, refresh) {
  const command = "music/artists/letter_index";
  const {state, filters} = window;
  const sort = card._state.mobileLibrarySort || "name_asc";
  if (!filters || sort !== "name_asc" || !maCommandAvailable(card, command)
    || Object.keys(filters).some(key => !maCommandSupports(card, command, key))) return;
  const params = {...filters};
  if (maCommandSupports(card, command, "sort_field")) params.sort_field = "sort_name";
  if (maCommandSupports(card, command, "sort_direction")) params.sort_direction = "asc";
  const raw = state.letters ?? await card._callEngineMaCommand(command, params);
  if (!current() || !list.parentElement) return;
  const letters = Array.isArray(raw) ? raw : raw?.items;
  if (!Array.isArray(letters) || letters.length < 2) return;
  state.letters = letters;
  const label = card._m("Jump to letter", "מעבר לאות");
  const picker = document.createElement("select");
  picker.className = "media-sort-select catalog-letter-index";
  picker.setAttribute("aria-label", label);
  picker.add(new globalThis.Option(label, ""));
  for (const item of letters) {
    if (!item.letter || !Number.isSafeInteger(item.offset) || item.offset < 0) continue;
    picker.add(new globalThis.Option(item.letter, String(item.offset), false, state.jumpOffset === item.offset));
  }
  if (picker.options.length < 3) return;
  picker.onchange = async event => {
    event.stopPropagation();
    if (picker.value === "" || !current() || picker.disabled) return;
    const offset = Number(picker.value);
    picker.disabled = true;
    try {
      await window.jump(offset);
      if (!current()) return;
      card._mediaVirtualStarts.set(card._mediaVirtualPageKey(), 0);
      refresh();
      list.scrollTop = 0;
      const scroller = list.closest(".library-body");
      if (scroller) scroller.scrollTop = 0;
    } catch (error) {
      if (!current()) return;
      picker.value = state.jumpOffset == null ? "" : String(state.jumpOffset);
      card._toastError(error?.message || card._i18n("ui.search_failed"));
    } finally { picker.disabled = false; }
  };
  const filtersRow = list.closest(".library-body")?.querySelector(".library-refine");
  if (filtersRow) {
    const field = document.createElement("label");
    field.className = "library-letter";
    field.append(picker);
    filtersRow.append(field);
  } else list.before(picker);
}


// Use actual card geometry for virtual scrolling. The same list can be two
// columns on a phone or a different density inside the side panel.
export function measureMediaWindow(card, list) {
  const total = Number(list?.dataset?.homeiiVirtualTotal);
  if (!total || !list.classList.contains("media-items-list")) return;
  const entries = list.querySelectorAll(".media-entry");
  const first = entries[0];
  if (!first?.offsetHeight) return;
  const columns = Array.prototype.findIndex.call(entries, row => row.offsetTop !== first.offsetTop);
  if (columns <= 0) return;
  const gap = parseFloat(globalThis.getComputedStyle(list).rowGap) || 0;
  const rowHeight = first.getBoundingClientRect().height + gap;
  if (!rowHeight) return;
  const layout = list.classList.contains("layout-grid") ? "grid" : "list";
  const width = card.$("mobileMenuBody")?.clientWidth || card.clientWidth;
  card._mediaWindowSize = { width, layout, columns, rowHeight };
  list.dataset.virtualColumns = String(columns);
  list.dataset.virtualRowHeight = String(rowHeight);
  const start = Number(list.dataset.virtualStart || 0);
  const top = list.querySelector(".virtual-list-spacer.top");
  const bottom = list.querySelector(".virtual-list-spacer.bottom");
  if (top) top.style.height = Math.max(0, Math.floor(start / columns) * rowHeight - gap) + "px";
  if (bottom) bottom.style.height = Math.max(0, (Math.ceil(total / columns) - Math.floor(start / columns) - Math.ceil(entries.length / columns)) * rowHeight - gap) + "px";
}

// The outer scroller and its focus survive pagination and virtual window changes.
export function mountLibraryWindow(card, body, window, meta, current, sortedItems) {
  const more = body.querySelector("[data-library-load-more]");
  const list = body.querySelector(".media-items-list");
  if (!list || (!window && (!sortedItems || !Number(list.dataset.homeiiVirtualTotal)))) return;
  // A single large result can also come from an Engine without pagination.
  // Update its rows in place instead of rebuilding the menu on each swipe.
  const state = window?.state;
  let ordered = sortedItems ?? card._sortLibraryItemsLocally(state.items);
  const update = () => {
    if (!current() || !body.contains(list)) return;
    const template = globalThis.document.createElement("template");
    template.innerHTML = card._mediaItemsListHtml(ordered,meta.type,{librarySkin:true});
    const next = template.content.firstElementChild;
    if (!next?.matches(".media-items-list")) return;
    const key = row => row.querySelector("[data-media-play]")?.dataset.mediaPlay;
    const scroller = list.scrollTop ? list : list.closest(".library-body") || body;
    const offset = scroller.scrollTop;
    const previous = new Map([...list.querySelectorAll(".media-entry")].map(row=>[key(row),row]));
    // Reuse loaded covers and buttons for the overlapping region.
    for (const row of next.querySelectorAll(".media-entry")) {
      const id=key(row);
      if (id && previous.has(id)) row.replaceWith(previous.get(id));
    }
    Object.assign(list.dataset,next.dataset);
    list.replaceChildren(...next.childNodes);
    measureMediaWindow(card, list);
    // WebKit can clamp the offset while replacing spacer nodes. Only repair
    // an actual jump, synchronously, so later momentum events remain native.
    if (scroller.scrollTop !== offset) scroller.scrollTop = offset;
    card._hydrateImages(list);
  };
  list._refreshWindow = update;
  if (!window) return;
  if (window.filters && (state.letters || !state.done || state.items.length >= 24)) {
    void mountLetterIndex(card, list, window, current, () => {
      ordered = card._sortLibraryItemsLocally(state.items);
      update();
      if (more) more.hidden = state.done;
    }).catch(error => card._debugLog?.("debug", "[HOMEii library] Letter index unavailable", error));
  }
  if (!more) return;
  more.hidden = state.done;
  more._loadPage = async () => {
    if (!current() || more.disabled || state.done) return;
    more.disabled=true;
    more.setAttribute("aria-busy","true");
    try {
      await window.more();
      if (!current() || !body.contains(more)) return;
      const scroll = list.scrollHeight > list.clientHeight && list.scrollTop ? list : list.closest(".library-body") || body;
      const top = scroll.getBoundingClientRect().top;
      const entries = [...list.querySelectorAll(".media-entry")];
      const anchor = entries.find(row=>row.getBoundingClientRect().bottom > top);
      const oldY = anchor?.getBoundingClientRect().top;
      const uri = anchor?.querySelector("[data-media-play]")?.dataset.mediaPlay;
      ordered = card._sortLibraryItemsLocally(state.items);
      const index = uri ? ordered.findIndex(item=>item.uri === uri) : -1;
      if (index >= 0 && anchor) {
        const columns = Number(list.dataset.virtualColumns) || 1;
        card._mediaVirtualStarts.set(card._mediaVirtualPageKey(), Math.max(0,index - 4*columns));
      }
      update();
      if (anchor && list.contains(anchor)) scroll.scrollTop += anchor.getBoundingClientRect().top-oldY;
      if (state.done && window.filters) more.hidden = true;
      else if (state.done) more.remove();
    } catch (error) {
      if (current() && body.contains(more)) {
        more.dataset.manualRetry = "1";
        more.textContent = card._m("Retry loading more","נסה לטעון עוד");
        card._toastError(error?.message || card._i18n("ui.search_failed"));
      }
    } finally {
      more.removeAttribute("aria-busy");
      more.disabled=false;
    }
  };
}

export function appendSearchResults(card, host, results, options) {
  const template = globalThis.document.createElement("template");
  template.innerHTML = card._mediaSearchSectionsHtml(results,options);
  const groups = host.querySelector(".media-results");
  if (!groups) host.replaceChildren(template.content);
  else for (const group of template.content.querySelectorAll("[data-result-group]")) {
    const list = groups.querySelector(`[data-result-group="${group.dataset.resultGroup}"] .media-items-list`);
    if (!list) { groups.append(group); continue; }
    const known = new Set([...list.querySelectorAll("[data-media-play]")].map(item=>item.dataset.mediaPlay));
    for (const row of group.querySelectorAll(".media-entry")) {
      const id = row.querySelector("[data-media-play]")?.dataset.mediaPlay;
      if (id && !known.has(id) && list.childElementCount < 8) { list.append(row); known.add(id); }
    }
  }
  card._hydrateImages(host);
}
