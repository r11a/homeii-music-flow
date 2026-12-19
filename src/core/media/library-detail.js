// Paged collections remain server-owned. A cached page is never a complete playlist.
import { maCommandAvailable, maCommandSupports } from "./ma-capabilities.js";
import { readCatalog } from "./library-catalog.js";
export const DETAIL_PAGE_SIZE = 100;

function detailScopeKey(card) {
  return JSON.stringify([card._state?.engineFamilyScope || "", card._state?.engineInstanceId || "", card._state?.engineProfileId || ""]);
}

function pageKey(card, detail, offset) {
  return `media-detail-page:${detail.media_type}:${detail.uri}:${detail.sort_field || ""}:${detail.sort_direction || ""}:${offset}:${detailScopeKey(card)}`;
}

function sortKey(card, detail) {
  return `media-detail-sort:${detailScopeKey(card)}:${detail.media_type}:${detail.uri}`;
}

export function previousPlaylistPage(card, detail) {
  if (detail.media_type !== "playlist" || !maCommandAvailable(card, "music/playlists/playlist_tracks", {allowUnknown:true})) return null;
  const cached = card._cache.library.get(pageKey(card, detail, 0));
  // Never mix identities, sorts, pages or edits. This is a labelled read-only
  // preview of the last successful first page, never a fresh list of positions.
  if (!cached?.page?.items?.length || Date.now() - cached.ts > 3600000) return null;
  return cached;
}

export function detailDelayed(error) {
  return error?.code === "ma_rate_limited" || /rate.?limit|retry.after|429|timed?\s*out|timeout|respond in time|לא החזיר תשובה בזמן/i.test(String(error?.message || error));
}

export function detailErrorMessage(card, error) {
  return detailDelayed(error)
    ? card._m("The music provider is taking longer to respond. Try again shortly.", "ספק המוזיקה מתעכב בתגובה. אפשר לנסות שוב בעוד מעט.")
    : error?.message || String(error);
}

// Only use exact library IDs. A provider listing can include additional releases,
// so this preview never supplies a page cursor or replaces the complete cache entry.
export async function libraryPreview(card, detail) {
  const type = detail.media_type;
  if (type !== "artist" && type !== "album") return [];
  const source = card._libraryMediaDetailCommandArgsList(detail, type)[0];
  if (source?.provider !== "library") return [];
  const command = type === "artist" ? "music/artists/artist_albums" : "music/albums/album_tracks";
  if (!maCommandAvailable(card, command)) return [];
  const only = maCommandSupports(card, command, "in_library_only");
  if (!only && (type === "album" || !maCommandSupports(card, command, "provider_filter"))) return [];
  const args = {item_id:source.item_id, provider_instance_id_or_domain:"library", ...(only ? {in_library_only:true} : {})};
  const raw = await readCatalog(card, command, args);
  return type === "artist" ? card._libraryMediaItemsFromPayload(raw, "album")
    : card._libraryMediaDetailTracksFromPayload(raw, {forceTrackItems:true, preserveDuplicates:true});
}

function supportsDetailSort(card, detail) {
  const command = detail.media_type === "playlist" ? "music/playlists/playlist_tracks" : "music/albums/album_tracks";
  return [command,"player_queues/play_media"].every(endpoint=>["sort_field","sort_direction"].every(parameter=>maCommandSupports(card,endpoint,parameter)));
}

export async function loadDetailPage(card, detail, offset = 0, {force = false} = {}) {
  const type = detail.media_type || detail.type || "album";
  const command = type === "playlist" ? "music/playlists/playlist_tracks" : "music/albums/album_tracks";
  const key = pageKey(card, detail, offset);
  const cached = card._cache.library.get(key);
  // Coalesce pointer-down and click even for empty lists, but expire them quickly.
  const ttl = Number(card._config.cache_ttl || 300000);
  if (!force && cached && Date.now() - cached.ts < (cached.page.items.length ? ttl : Math.min(ttl, 5000))) return cached.page;
  const pending = card._libraryDetailLoadPromises.get(key);
  if (pending) return pending;
  const request = (async () => {
    let lastError;
    const candidates = detail.trackPage?.source ? [detail.trackPage.source] : card._libraryMediaDetailCommandArgsList(detail, type);
    for (const source of candidates) {
      const base = {item_id:source.item_id, provider_instance_id_or_domain:source.provider,
        ...(type === "playlist" ? {force_refresh:force} : {in_library_only:false})};
      const params = card._state?.maCapabilities?.commands?.[command]?.parameters;
      const parametersKnown = Array.isArray(params);
      let legacy = !parametersKnown || !params.includes("limit") || !params.includes("offset");
      if (legacy && offset) throw new Error("This Music Assistant version does not support paged collection details.");
      // MA 2.10 silently ignores unknown arguments. With no schema, limit=0 gets
      // a complete response on both APIs rather than mistaking it for page one.
      const args = {...base, ...(!parametersKnown ? {limit:0} : !legacy ? {limit:DETAIL_PAGE_SIZE, offset,
        ...(detail.sort_field && params.includes("sort_field") && params.includes("sort_direction") ? {sort_field:detail.sort_field, sort_direction:detail.sort_direction || "asc"} : {})} : {})};
      try {
        let raw;
        try { raw = await card._callEngineMaCommand(command, args); }
        catch (error) {
          // Only an explicit schema rejection can select the old, unpaged API.
          if (offset || detail.sort_field || !/unexpected keyword|unknown argument|unexpected argument|invalid parameter|extra inputs.*permitted/i.test(String(error?.message))) throw error;
          raw = await card._callEngineMaCommand(command, base);
          legacy = true;
        }
        const items = card._libraryMediaDetailTracksFromPayload(raw, {forceTrackItems:true,preserveDuplicates:true});
        const payload = raw?.result ?? raw?.response ?? raw;
        const rawItems = Array.isArray(payload) ? payload : payload?.items || payload?.tracks;
        const count = Array.isArray(rawItems) ? rawItems.length : items.length;
        const ordered = legacy && type === "album" ? card._sortLibraryDetailTracks(items) : items;
        const totalValue = raw?.total ?? raw?.result?.total ?? raw?.response?.total;
        const total = Number.isFinite(Number(totalValue)) && totalValue != null ? Number(totalValue) : null;
        const nextOffset = offset + count;
        const hasMore = !legacy && count > 0 && (total !== null ? nextOffset < total : count >= DETAIL_PAGE_SIZE);
        const page = {items:ordered, offset:nextOffset, total, hasMore, complete:!hasMore, source, legacy};
        card._cache.library.set(key, {ts:Date.now(), page});
        return page;
      } catch (error) {
        lastError = error;
        // Retrying a denied or throttled request with another mapping hides the actual error.
        if (detailDelayed(error) || /permission|forbidden|unauthorized|403|401/i.test(String(error?.message || error))) throw error;
      }
    }
    throw lastError || new Error(card._m("Could not resolve this collection.", "לא ניתן לזהות את הרשימה."));
  })();
  card._libraryDetailLoadPromises.set(key, request);
  try { return await request; }
  finally { if (card._libraryDetailLoadPromises.get(key) === request) card._libraryDetailLoadPromises.delete(key); }
}

export async function loadDetailTracks(card, detail) {
  if (!detail.sort_field && supportsDetailSort(card, detail)) {
    const savedSort = card._state.libraryDetailSorts?.get(sortKey(card, detail));
    if (savedSort) Object.assign(detail, savedSort);
  }
  const page = await loadDetailPage(card, detail);
  detail.trackPage = {...page, items:undefined};
  return page.items;
}

export async function loadMoreDetailTracks(card, detail) {
  if (!detail.trackPage?.hasMore || detail.loadingMore || detail.loading) return detail.tracks || [];
  const sortRequest=detail.sortRequest;
  detail.loadingMore = true;
  detail.pageError = "";
  try {
    const page = await loadDetailPage(card, detail, detail.trackPage.offset);
    if (detail.sortRequest!==sortRequest) return detail.tracks || [];
    detail.tracks = [...(detail.tracks || []), ...page.items];
    detail.trackPage = {...page, items:undefined};
    return detail.tracks;
  } catch (error) {
    if (detail.sortRequest!==sortRequest) return detail.tracks || [];
    detail.pageError = error?.message || String(error);
    throw error;
  } finally { detail.loadingMore = false; }
}

export function detailSortOptions(card, detail) {
  const type = detail.media_type;
  if (!supportsDetailSort(card, detail)) return [];
  const option = (field, direction, en, he) => ({field, direction, label:card._m(en, he)});
  const options = [
    option(type === "playlist" ? "position" : "track_number", "asc", "Original order", "סדר מקורי"),
    option(type === "playlist" ? "position" : "track_number", "desc", "Reverse order", "סדר הפוך"),
    option("name", "asc", "Title A–Z", "שם א–ת"), option("name", "desc", "Title Z–A", "שם ת–א"),
    option("artist_name", "asc", "Artist", "אמן"), option("duration", "desc", "Longest first", "הארוכים תחילה"),
  ];
  // Position is not a date. Only advertise date ordering if actual dates exist.
  if (type === "playlist" && detail.tracks?.some(track => track.date_added && Number.isFinite(Date.parse(track.date_added)))) {
    options.push(option("timestamp_added", "desc", "Date added: newest first", "תאריך הוספה: החדש תחילה"), option("timestamp_added", "asc", "Date added: oldest first", "תאריך הוספה: הישן תחילה"));
  }
  return options;
}

export async function playDetailFromHere(card, detail, track = null, sourceEl = null) {
  if (track?.available === false) {
    card._toastError(card._m("This item is unavailable from its provider.", "הפריט אינו זמין אצל הספק."));
    return false;
  }
  if (track && !maCommandSupports(card, "player_queues/play_media", "start_item")) {
    return card._playMedia(track.uri, track.media_type || "track", "play", {label:track.name, sourceEl});
  }
  if (track && detail.tracks?.filter(item => item.uri === track.uri).length > 1) {
    card._toast?.(card._m("This track repeats. Music Assistant starts at its first matching occurrence in this order.", "השיר מופיע כמה פעמים. Music Assistant יתחיל במופע הראשון בסדר הזה."), "info");
  }
  return card._playMedia(detail.uri, detail.media_type, "play", {
    label:track?.name || detail.name, sourceEl,
    ...(track ? {start_item:track.uri} : {}),
    ...(detail.sort_field && ["sort_field","sort_direction"].every(parameter=>maCommandSupports(card,"player_queues/play_media",parameter)) ? {sort_field:detail.sort_field,sort_direction:detail.sort_direction || "asc"} : {}),
  });
}

export function invalidateDetailPages(card, detail) {
  const prefix = `media-detail-page:${detail.media_type}:${detail.uri}:`;
  for (const key of card._cache.library.keys()) if (key.startsWith(prefix)) card._cache.library.delete(key);
}

export function mountLibraryDetailControls(card, body, detail) {
  if (!["playlist", "album"].includes(detail.media_type)) return;
  const shell = body.querySelector(".media-detail-shell");
  const toolbar = body.querySelector(".media-detail-toolbar");
  if (!shell || !toolbar) return;
  const current = () => body.isConnected && card._state.menuPage === "media_detail" && card._state.mobileLibraryDetail === detail;
  const rerender = () => { if (current()) return card._renderMobileMenu(); };
  const scroller = () => body.querySelector(".library-body") || body;
  body._flowDetailScroll?.abort();
  const controls = document.createElement("div"); controls.className = "library-detail-controls";
  toolbar.append(controls);
  const status = document.createElement("p"); status.className = "library-detail-status"; status.setAttribute("role", "status");
  shell.append(status);
  const notes = [];
  if (detail.trackPage?.hasMore) notes.push(card._m(`${detail.tracks?.length || 0} loaded — more tracks available`, `${detail.tracks?.length || 0} נטענו — יש שירים נוספים`));
  if (detail.sort_field === "timestamp_added") notes.push(card._m("Items without a date are treated as oldest by Music Assistant.", "Music Assistant ממיין פריטים ללא תאריך כישנים ביותר."));
  if (card._state.maQueueState?.shuffle_enabled) notes.push(card._m("Shuffle is enabled for this queue.", "ערבוב פעיל בתור הזה."));
  status.textContent = detail.pageError || notes.join(" · ");
  const retryPage = detail.pageError && detail.trackPage?.hasMore && detail.failedPage === detail.trackPage && !detail.error;
  if ((detail.error || detail.pageError) && !retryPage && !detail.loading) {
    const retry=document.createElement("button");retry.type="button";retry.className="chip-btn";retry.dataset.detailRetry="";
    retry.textContent=card._m("Retry loading tracks", "נסה לטעון שירים שוב");controls.append(retry);
    retry.onclick=async event=>{
      event.stopPropagation();if (!current()) return;retry.disabled=true;detail.loading=true;
      try {
        if (detail.error) card._cache.library.delete(pageKey(card, detail, 0));
        const tracks=await loadDetailTracks(card,detail);
        if (current()) Object.assign(detail,{tracks,libraryPreview:false,previewTimestamp:null,error:tracks.length ? "" : card._m("No tracks were returned. You can still play it.", "לא נטענו שירים. עדיין אפשר לנגן."),pageError:""});
      } catch(error) { if (current()) {
          if (detail.libraryPreview && !detailDelayed(error)) Object.assign(detail,{tracks:[],libraryPreview:false,previewTimestamp:null});
          detail.error=detailErrorMessage(card,error);
          detail.pageError="";
        } }
      finally { detail.loading=false;await rerender(); }
    };
  }
  const sorts = detail.libraryPreview ? [] : detailSortOptions(card, detail);
  if (sorts.length) {
    const label = document.createElement("label"); label.textContent = card._m("Sort", "מיון");
    const select = document.createElement("select"); select.setAttribute("aria-label", label.textContent); select.className = "media-sort-select";
    sorts.forEach((sort, index) => { const option=document.createElement("option");option.value=String(index);option.textContent=sort.label;option.selected=(detail.sort_field || sorts[0].field)===sort.field && (detail.sort_direction || "asc")===sort.direction;select.append(option); });
    label.append(select);controls.append(label);select.disabled=!!detail.loading;
    select.onchange = async event => {
      event.stopPropagation();const sort=sorts[Number(select.value)];if (!sort || !current()) return;
      const token = Symbol("sort");detail.sortRequest=token;detail.loading=true;select.disabled=true;
      const preferenceKey=sortKey(card,detail);
      const requested={...detail, sort_field:sort.field,sort_direction:sort.direction,trackPage:null};
      try {
        const items=await loadDetailTracks(card,requested);
        if (current() && detail.sortRequest===token && sortKey(card,detail)===preferenceKey) {
          Object.assign(detail,{tracks:items,trackPage:requested.trackPage,sort_field:sort.field,sort_direction:sort.direction,error:"",pageError:""});
          // Session preferences survive favorite/sort cache invalidation. Page
          // responses remain disposable and retain their Engine identity scope.
          card._state.libraryDetailSorts ||= new Map();
          card._state.libraryDetailSorts.set(preferenceKey,{sort_field:sort.field,sort_direction:sort.direction});
        }
      } catch(error) { if (current() && detail.sortRequest===token && sortKey(card,detail)===preferenceKey) detail.pageError=error.message || String(error); }
      finally { if (detail.sortRequest===token) detail.loading=false;await rerender(); }
    };
  }
  if (detail.trackPage?.hasMore) {
    const button=document.createElement("button");button.type="button";button.className="chip-btn library-detail-more";button.dataset.detailLoadMore="";
    button.textContent=card._m("Load more tracks", "טעינת שירים נוספים");button.disabled=!!detail.loadingMore;
    if (retryPage) button.textContent=card._m("Retry loading tracks", "נסה לטעון שירים שוב");
    const list=scroller();
    const load = async () => {
      if (button.disabled || !current() || !button.isConnected || detail.loading || detail.loadingMore) return;
      button.disabled=true;
      const page=detail.trackPage;
      delete detail.failedPage;
      try { await card._loadMoreLibraryDetailTracks(detail); }
      catch(error){ detail.failedPage=page;detail.pageError=error.message || String(error); }
      finally {
        const top=list.scrollTop;
        await rerender();
        if(current() && top>0) scroller().scrollTop=top;
      }
    };
    button.onclick=event=>{event.stopPropagation();void load();};
    if (!detail.pageError && typeof globalThis.AbortController==="function" && list.addEventListener) {
      const controller=body._flowDetailScroll=new globalThis.AbortController();
      list.addEventListener("scroll",()=>{
        if(!current()||!button.isConnected){controller.abort();return;}
        if(list.scrollTop>0 && list.scrollHeight-list.scrollTop-list.clientHeight<320)void load();
      },{passive:true,signal:controller.signal});
    }
    shell.append(button);
  }
  if (!detail.libraryPreview && maCommandSupports(card,"player_queues/play_media","start_item")) {
    body.querySelectorAll(".media-detail-track-row").forEach((row,index)=>{
      const track=detail.tracks?.[index], button=row.querySelector('[data-media-detail-action="play"]');if (!track || !button) return;
      button.title=card._m("Play from here", "נגן מכאן");button.setAttribute("aria-label", `${button.title}: ${track.name || ""}`);button.disabled=track.available===false;
      button.onclick=event=>{event.preventDefault();event.stopPropagation();void playDetailFromHere(card,detail,track,button).catch(error=>card._toastError(error.message));};
    });
  }
  const play=body.querySelector('.media-detail-hero [data-media-detail-action="play"]');
  if (play && detail.sort_field) play.onclick=event=>{event.preventDefault();event.stopPropagation();void playDetailFromHere(card,detail,null,play).catch(error=>card._toastError(error.message));};
  if (!detail.libraryPreview && !detail.loading && detail.media_type === "playlist" && (maCommandAvailable(card,"music/playlists/remove_playlist_tracks") || maCommandAvailable(card,"music/playlists/migrate_playlist"))) {
    const edit=document.createElement("button");edit.type="button";edit.className="chip-btn";edit.textContent=card._m("Manage playlist", "ניהול פלייליסט");controls.append(edit);
    edit.onclick=async event=>{event.stopPropagation();edit.disabled=true;try {const {mountPlaylistEditor}=await import("./playlist-actions.js");if(current()) await mountPlaylistEditor(card,shell,detail);}catch(error){status.textContent=error.message || String(error);}finally{edit.disabled=false;}};
  }
}
