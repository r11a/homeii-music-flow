import { getProviderLibraryItems } from "./library-provider.js";

// Retain pages only as long as the first page is alive in the existing cache.
const pages = new WeakMap();

export function libraryWindow(card, first, key, meta, order, query, favorite, provider, limit) {
  let state = pages.get(first);
  if (!state || state.key !== key) {
    state = { key, items:first, done:first.length < limit, offset:first.length, inflight:null, snapshot:{} };
    pages.set(first, state);
  }
  const albumArtistsOnly = meta.type === "artist" && card._state.albumArtistsOnly === true;
  const next = async () => {
    const offset = state.offset;
    const batch = provider ? await getProviderLibraryItems(card, meta, order, limit, query, favorite, offset)
      : await card._fetchLibrary(meta.type, order, limit, favorite, query, {
        offset, strict:true, albumArtistsOnly, snapshot:state.snapshot,
      });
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
  return { state, more:()=>state.inflight ||= next().finally(()=>{ state.inflight=null; }) };
}

// The outer scroller and its focus survive pagination and virtual window changes.
export function mountLibraryWindow(card, body, window, meta, current) {
  const more = body.querySelector("[data-library-load-more]");
  const list = body.querySelector(".media-items-list");
  if (!list || !window) return;
  const {state} = window;
  let ordered = card._sortLibraryItemsLocally(state.items);
  const update = () => {
    if (!current() || !body.contains(list)) return;
    const template = globalThis.document.createElement("template");
    template.innerHTML = card._mediaItemsListHtml(ordered,meta.type,{librarySkin:true});
    const next = template.content.firstElementChild;
    if (!next?.matches(".media-items-list")) return;
    const key = row => row.querySelector("[data-media-play]")?.dataset.mediaPlay;
    const previous = new Map([...list.querySelectorAll(".media-entry")].map(row=>[key(row),row]));
    // Reuse loaded covers and buttons for the overlapping region.
    for (const row of next.querySelectorAll(".media-entry")) {
      const id=key(row);
      if (id && previous.has(id)) row.replaceWith(previous.get(id));
    }
    Object.assign(list.dataset,next.dataset);
    list.replaceChildren(...next.childNodes);
    card._hydrateImages(list);
  };
  list._refreshWindow = update;
  if (!more) return;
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
      if (state.done) more.remove();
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
