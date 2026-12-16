// Device pins stay in the original browser keys. Engine lists are intentionally
// independent: selecting global must never upload someone's private pins.
export function shortcutScope(card) {
  const value = card._config?.shortcut_scope;
  return ["user","global"].includes(value) ? value : "device";
}

function identity(card) {
  return JSON.stringify([shortcutScope(card),card._config?.card_id || "",card._hass?.user?.id,
    card._state.engineInstanceId,card._state.engineProfileId]);
}

function cache(card) {
  const key = identity(card);
  if (card._shortcutCache?.key !== key) card._shortcutCache = {key};
  return card._shortcutCache;
}

export function syncedItems(card, kind) {
  if (shortcutScope(card) === "device") return null;
  return cache(card).data?.[kind] || [];
}

export function scopeLabel(card) {
  switch (shortcutScope(card)) {
    case "global": return card._m("Shared · admins can edit","משותף לבית · עריכה למנהלים");
    case "user": return card._m("My devices","המכשירים שלי");
    default: return card._m("Saved on this device","נשמר במכשיר זה");
  }
}

export async function refreshShortcuts(card, force=false) {
  const scope = shortcutScope(card);
  if (scope === "device" || !card._state.engineCapabilities?.media_shortcuts || !card._hass?.user?.id) return;
  const state = cache(card);
  if (state.pending || state.saving || (!force && Date.now()-state.loaded < 15000)) return state.pending;
  state.pending = (async()=>{
    try {
      const result = await card._homeiiEngineCommand("shortcuts/get",{scope});
      if (cache(card)!==state || !result || !Array.isArray(result.radio) || !Array.isArray(result.picks)) return;
      const changed = state.data?.revision !== result.revision;
      state.data=result;
      state.loaded=Date.now();
      if (changed) card._refreshShortcutDock?.();
    } catch { state.loaded=0; }
    finally { state.pending=null; }
  })();
  return state.pending;
}

export async function saveShortcuts(card,kind,items) {
  const state=cache(card), scope=shortcutScope(card);
  if (scope==="global" && !card._hass?.user?.is_admin) {
    card._toastError(card._m("Only admins can edit shared pins","רק מנהלים יכולים לערוך נעיצות משותפות"));
    return false;
  }
  if (scope==="device" || !card._state.engineCapabilities?.media_shortcuts || !state.data || state.pending || state.saving) {
    card._toastError(card._m("Sync not ready. Check the Engine and try again.","הסנכרון אינו זמין כרגע. בדקו את המנוע ונסו שוב."));
    void refreshShortcuts(card,true);
    return false;
  }
  state.saving=true;
  try {
    const result=await card._homeiiEngineCommand("shortcuts/set",{scope,kind,items,revision:state.data.revision});
    if (cache(card)!==state) return false;
    if (!result || !Array.isArray(result[kind])) throw new Error();
    state.data=result;
    state.loaded=Date.now();
    card._refreshShortcutDock?.();
    return true;
  } catch {
    if(cache(card)===state) card._toastError(card._m("Not saved. Check the latest pins and retry.","לא נשמר. בדקו את הרשימה העדכנית ונסו שוב."));
    state.loaded=0;
    return false;
  } finally {
    state.saving=false;
    if (!state.loaded && cache(card)===state) void refreshShortcuts(card,true);
  }
}

export function watchShortcuts(card, redraw) {
  clearInterval(card._shortcutTimer);
  card._refreshShortcutDock=()=>redraw(card);
  if (shortcutScope(card)==="device") return;
  void refreshShortcuts(card);
  card._shortcutTimer=setInterval(()=>{
    if (card.isConnected===false) {clearInterval(card._shortcutTimer);return;}
    if (!globalThis.document?.hidden) void refreshShortcuts(card);
  },20000);
}
