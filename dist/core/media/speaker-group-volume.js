import { groupAverageVolume, playerVolumeValue } from "../state/players.js";
import { maCommandSupports } from "./ma-capabilities.js";

function groupTargets(card, entityId) {
  const players = card._state.players || [];
  const find = id => players.find(player => player.entity_id === id) || card._hass?.states?.[id];
  const leader = card._currentSpeakerGroupOwnerId?.(entityId) || entityId;
  const ids = card._currentSpeakerGroupMemberIds?.(entityId) || card._playerGroupMemberIds(find(entityId));
  const members = [...new Set(ids.length ? ids : [entityId])].filter(id => id && !card._isStaticGroupPlayer(find(id)));
  const { engineInstanceId, engineProfileId, engineFamilyScope } = card._state;
  const identity = JSON.stringify([engineInstanceId, engineProfileId, engineFamilyScope, leader, [...members].sort()]);
  return { leader, members, find, identity };
}

function groupControlDenied(card, action) {
  if (card._state.maCapabilities?.commands?.["players/cmd/" + action]?.permitted !== false) return false;
  // A denied group action must not fall through to individual writes.
  card._toastError(card._m("Your Music Assistant account cannot perform this action.", "לחשבון Music Assistant שלך אין הרשאה לפעולה הזאת."));
  return true;
}

function nativeControl(card, action) {
  const command = "players/cmd/" + action;
  return card._state.engineCapabilities?.group_volume_commands === true
    && maCommandSupports(card, command, "player_id")
    && maCommandSupports(card, command, action === "group_volume" ? "volume_level" : "muted");
}

export function speakerGroupVolumePercent(card, player) {
  if (!player || !nativeControl(card, "group_volume")) return groupAverageVolume(player, card._state.players);
  const { leader, members, find, identity } = groupTargets(card, player.entity_id);
  const pending = card._groupVolumeRequests?.get("group_volume:" + identity);
  if (pending) return Math.round(pending.target * 100);
  const level = find(leader)?.attributes?.group_volume;
  if (Number.isFinite(level)) return Math.round(Math.max(0, Math.min(1, level)) * 100);
  // MA defines group volume as the loudest member. Missing levels remain unknown.
  const levels = members.map(id => playerVolumeValue(find(id)));
  return levels.length && levels.every(Number.isFinite) ? Math.round(Math.max(...levels) * 100) : null;
}

function sendGroupControl(card, group, action, target) {
  const { leader, members } = group;
  const key = action + ":" + group.identity;
  const isCurrent = () => groupTargets(card, leader).identity === group.identity;
  card._groupVolumeRequests ||= new Map();
  const pending = card._groupVolumeRequests.get(key);
  if (pending) {
    pending.target = target;
    return pending.promise;
  }
  const request = { target };
  card._groupVolumeRequests.set(key, request);
  const mute = action === "group_volume_mute";
  request.promise = (async () => {
    try {
      let applied;
      do {
        applied = request.target;
        if (!isCurrent()) return false;
        await card._callHomeiiEnginePlayerCommand(leader, action,
          mute ? { is_volume_muted: applied } : { volume_level: applied });
        if (!isCurrent()) return false;
        // MA retains the relative levels of the group. Let its next snapshot
        // supply the individual volumes instead of inventing identical values.
        if (mute) {
          for (const id of members) {
            const level = playerVolumeValue(card._playerByEntityId(id));
            if (level !== null) card._setPlayerVolumeOptimistic(id, level, applied);
          }
        } else {
          for (const id of members) card._optimisticVolumeByPlayer?.delete(id);
          await new Promise(resolve => setTimeout(resolve, 120));
        }
      } while (request.target !== applied);
      return true;
    } catch (error) {
      // An uncertain MA mutation must never be replayed through individual speakers.
      if (!isCurrent()) return false;
      card._schedulePlayerStateRefresh(0);
      card._toastError(card._mediaControlFailureMessage(error));
      return false;
    } finally {
      card._groupVolumeRequests.delete(key);
    }
  })();
  return request.promise;
}

export function applySpeakerGroupVolume(card, entityId, level) {
  const group = groupTargets(card, entityId);
  if (groupControlDenied(card, "group_volume")) return Promise.resolve(false);
  const target = Math.max(0, Math.min(1, Number(level) || 0));
  if (group.members.length > 1 && nativeControl(card, "group_volume")) {
    return sendGroupControl(card, group, "group_volume", target);
  }
  return card._runControlRoomPlayerBatch(group.members, id => card._setPlayerVolumeFor(id, target, { preserveMute: true }));
}

export async function toggleSpeakerGroupMute(card, entityId) {
  if (!entityId) return false;
  const group = groupTargets(card, entityId);
  if (groupControlDenied(card, "group_volume_mute")) return false;
  const pending = card._groupVolumeRequests?.get("group_volume_mute:" + group.identity);
  const shouldMute = pending ? !pending.target : group.members.some(id =>
    !(card._muteTargetsByPlayer?.get(id) ?? card._isMuted(group.find(id))));
  const result = group.members.length > 1 && nativeControl(card, "group_volume_mute")
    ? await sendGroupControl(card, group, "group_volume_mute", shouldMute)
    : await card._runControlRoomPlayerBatch(group.members, id => card._setPlayerMutedFor(id, shouldMute));
  if (card._state.menuOpen) setTimeout(() => card._renderMobileMenu(), 120);
  return result;
}
