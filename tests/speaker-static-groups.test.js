import {it,expect,vi} from "vitest";
import * as speakerGroups from "../src/core/media/speaker-groups.js";
import {_currentSpeakerGroupMemberIds,_currentSpeakerGroupOwnerId} from "../src/core/media/speaker-groups.js";
import {playerGroupMemberIds,isStaticGroupPlayer} from "../src/core/state/players.js";
it("uses the server coordinator instead of the first member for a pre-existing Sonos group",()=>{
 const child={entity_id:"media_player.child",attributes:{mass_player_id:"sonos-child",synced_to:"sonos-leader",group_members:["media_player.child","media_player.leader"]}};
 const leader={entity_id:"media_player.leader",attributes:{mass_player_id:"sonos-leader",group_members:["media_player.child","media_player.leader"]}};
 const card={_state:{players:[child,leader],selectedPlayer:child.entity_id},_playerByEntityId:id=>[child,leader].find(p=>p.entity_id===id),_playerGroupMemberIds:playerGroupMemberIds};
 expect(_currentSpeakerGroupOwnerId.call(card)).toBe(leader.entity_id);
 expect(_currentSpeakerGroupMemberIds.call(card)).toEqual([leader.entity_id,child.entity_id]);
 expect(_currentSpeakerGroupOwnerId.call(card,leader.entity_id)).toBe(leader.entity_id);
});
it("includes all Sonos followers even when only their sync target is available",()=>{
 const leader={entity_id:"living",attributes:{mass_player_id:"sonos-1",mass_player_type:"player"}};
 const children=["kitchen","balcony"].map(entity_id=>({entity_id,attributes:{synced_to:"sonos-1",mass_player_type:"player"}}));
 const players=[...children,leader,{entity_id:"all",attributes:{mass_player_type:"group",group_members:["all","living"]}}];
 const card={_state:{players},_playerByEntityId:id=>players.find(p=>p.entity_id===id),_playerGroupMemberIds:playerGroupMemberIds};
 for (const id of ["living","kitchen","balcony"]) {
   expect(_currentSpeakerGroupOwnerId.call(card,id)).toBe("living");
   expect(_currentSpeakerGroupMemberIds.call(card,id)).toEqual(["living","kitchen","balcony"]);
 }
});
it("does not mistake configured static membership for an active sync group",()=>{
 const kitchen={entity_id:"kitchen",attributes:{mass_player_type:"player"}};
 const center={entity_id:"center",attributes:{mass_player_type:"player"}};
 const all={entity_id:"all",attributes:{mass_player_type:"group",group_members:["all","kitchen","center"]}};
 const card={_state:{players:[all,kitchen,center],selectedPlayer:"kitchen"},_playerByEntityId:id=>[all,kitchen,center].find(p=>p.entity_id===id),_playerGroupMemberIds:playerGroupMemberIds,_isStaticGroupPlayer:isStaticGroupPlayer};
 expect(_currentSpeakerGroupMemberIds.call(card)).toEqual(["kitchen"]);
 expect(_currentSpeakerGroupOwnerId.call(card)).toBe("kitchen");
 kitchen.attributes.group_members=["kitchen","center"];
 expect(_currentSpeakerGroupOwnerId.call(card,"center")).toBe("kitchen");
 expect(_currentSpeakerGroupMemberIds.call(card,"center")).toEqual(["kitchen","center"]);
});
it("recognizes a typed MA group without relying on an English room name",()=>{
 expect(isStaticGroupPlayer({entity_id:"media_player.house",attributes:{mass_player_type:"group"}})).toBe(true);
 expect(isStaticGroupPlayer({entity_id:"media_player.party",attributes:{mass_player_type:"player",group_members:["media_player.party","member"]}})).toBe(false);
});

it.each(["player", "group"])("accepts an unchanged existing %s group without issuing a mutation", async type => {
 const leader={entity_id:"leader",attributes:{mass_player_type:type,group_members:["leader","child"]}};
 const child={entity_id:"child",attributes:{mass_player_type:"player"}};
 const card={...speakerGroups,_state:{players:[leader,child],selectedPlayer:"leader"},
  _playerByEntityId:id=>[leader,child].find(player=>player.entity_id===id),
  _playerGroupMemberIds:playerGroupMemberIds,_homeiiEngineApplyGroup:vi.fn(),_callHaMediaPlayerService:vi.fn()};
 expect(await card._applySpeakerGroupFor("leader",["child"])).toBe(true);
 expect(card._homeiiEngineApplyGroup).not.toHaveBeenCalled();
 expect(card._callHaMediaPlayerService).not.toHaveBeenCalled();
});
