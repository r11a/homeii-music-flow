// Runtime API discovery is authoritative. Unknown is distinct from unsupported.
export function maCommandAvailable(card, command, {allowUnknown = false} = {}) {
  const capability = card._state?.maCapabilities?.commands?.[command];
  if (!capability) return allowUnknown && card._state?.maCapabilities?.discovery?.commands !== true;
  return capability.available === true && capability.permitted !== false;
}

export function maCommandSupports(card, command, parameter) {
  return maCommandAvailable(card, command)
    && card._state.maCapabilities.commands[command].parameters?.includes(parameter) === true;
}

export async function refreshMaCapabilities(card, force = false) {
  if (card._maCapabilitiesRead) return card._maCapabilitiesRead;
  if (!force && card._state.maCapabilities && Date.now() - (card._maCapabilitiesReadAt || 0) < 60000) return card._state.maCapabilities;
  const scope = card._state.engineFamilyScope;
  const instance = card._state.engineInstanceId;
  const profile = card._state.engineProfileId;
  card._maCapabilitiesRead = card._homeiiEngineCommand("capabilities/get", {refresh:force})
    .then(snapshot => {
      if (scope === card._state.engineFamilyScope && card._state.engineInstanceId === instance && card._state.engineProfileId === profile) {
        card._state.maCapabilities = snapshot;
        card._maCapabilitiesReadAt = Date.now();
      }
      return snapshot;
    }).finally(() => { card._maCapabilitiesRead = null; });
  return card._maCapabilitiesRead;
}

export function maTargetId(card) {
  const player = card._getSelectedPlayer?.();
  const id = player?.attributes?.mass_player_id || player?.attributes?.music_assistant_player_id
    || player?.attributes?.player_id || player?.player_id;
  // HA-provider MA players can themselves have media_player.* native IDs.
  // Only the explicit MA mapping is trusted, never the entity_id fallback.
  return id ? String(id) : "";
}

export function mediaReference(item) {
  const match = /^([^:/]+):\/\/([^/]+)\/(.+)$/.exec(String(item?.uri || ""));
  if (!match || ["http", "https"].includes(match[1])) return null;
  return {provider:match[1],media_type:match[2],item_id:match[3]};
}

// The Endless Mix provider can be returned directly or as a library mapping.
export function isEndlessMix(item) {
  if (typeof item === "string") return /^(?:radio_playlist$|radio_playlist:\/\/)/i.test(item.trim());
  if (!item || typeof item !== "object") return false;
  return [item.uri, item.provider, item.provider_domain, item.provider_instance].some(isEndlessMix)
    || (Array.isArray(item.provider_mappings) && item.provider_mappings.some(isEndlessMix))
    || Boolean(item.media_item && isEndlessMix(item.media_item));
}

export function safeWebUrl(value) {
  try { const url = new URL(value); return ["http:","https:"].includes(url.protocol) && !url.username && !url.password ? url.href : ""; }
  catch { return ""; }
}
