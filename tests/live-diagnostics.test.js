// @vitest-environment jsdom
import {it,expect,vi} from 'vitest';
import {liveDiagnosticRows,mountLiveDiagnostics} from '../src/core/media/live-diagnostics.js';
const {document}=globalThis;
it('does not report stale MA health as healthy when Engine is unavailable',()=>{
 const card={_state:{engineRequiredConnections:{music_assistant:{ok:true}}},_m:a=>a};
 const rows=liveDiagnosticRows(card,{available:false},true);
 expect(rows.find(row=>row.title==='Flow Engine').status).toBe('fail');
 expect(rows.find(row=>row.title==='Music Assistant').status).toBe('info');
});
it('loads on entry without a run button and stops polling after navigation',async()=>{
 vi.useFakeTimers();const body=document.createElement('div');document.body.append(body);
 const card={_state:{menuPage:'diagnostics'},_m:a=>a,_esc:String,_diagnosticRowHtml:row=>`<p>${row.title}</p>`,_refreshHomeiiEngineContext:vi.fn(async()=>({available:true}))};
 mountLiveDiagnostics(card,body);await Promise.resolve();await Promise.resolve();
 expect(card._refreshHomeiiEngineContext).toHaveBeenCalledOnce();expect(body.querySelector('[data-menu-action="run_diagnostics"]')).toBeNull();
 card._state.menuPage='players';await vi.advanceTimersByTimeAsync(16000);
 expect(card._refreshHomeiiEngineContext).toHaveBeenCalledOnce();card._stopLiveDiagnostics();body.remove();vi.useRealTimers();
});

it('provides a next step for failed connections without presenting unknown checks as failures',()=>{
 const card={_state:{},_m:a=>a,_redactDiagnosticText:value=>value};
 const rows=liveDiagnosticRows(card,{available:true,raw:{required_connections:{music_assistant:{ok:false,message:"Token rejected"},library_provider:{ok:false}}}},true);
 expect(rows.find(row=>row.title==='Music Assistant').detail).toContain('Engine connection');
 expect(rows.find(row=>row.title==='Music library').detail).toContain('native Music Assistant');
 expect(rows.find(row=>row.title==='Music search').status).toBe('info');
});
it('reports role restrictions and provider availability without exposing account identity',()=>{
 const card={_state:{maCapabilities:{server:{version:'2.11.0rc1'},discovery:{commands:true,permissions:true,providers:true},user:{role:'guest',username:'secret-user',token:'secret-token'},commands:{'player_queues/play':{available:true,permitted:false}},providers:[{available:true,name:'secret-name'},{available:false}]},maQueueState:{queue_id:'q',items:3,crossfade_available:false}},_m:a=>a,_getSelectedPlayer:()=>({state:'idle',attributes:{playback_method:'flow'}})};
 const rows=liveDiagnosticRows(card,{available:true},true);
 expect(rows.find(row=>row.title==='Music Assistant permissions').status).toBe('warn');
 expect(rows.find(row=>row.title==='Music Assistant permissions').detail).toContain('guest');
 expect(rows.find(row=>row.title==='Music providers').status).toBe('warn');
 expect(rows.find(row=>row.title==='Playback method').detail).toContain('flow');
 expect(JSON.stringify(rows)).not.toContain('secret-');
 expect(JSON.stringify(rows)).not.toContain('administrator');
});
it('does not turn stale capability and connection metadata green after a degraded refresh',()=>{
 const card={_state:{engineStatus:'degraded',maCapabilities:{discovery:{commands:true,permissions:true,providers:true},user:{role:'member'},providers:[{available:true}]},engineRequiredConnections:{music_assistant:{ok:true}}},_m:a=>a};
 const rows=liveDiagnosticRows(card,{available:true},true);
 expect(rows.find(row=>row.title==='Flow Engine').status).toBe('warn');
 expect(rows.find(row=>row.title==='Music Assistant').status).toBe('info');
 expect(rows.find(row=>row.title==='Music providers').status).toBe('info');
});
it('reports server-granted legacy guest permissions without inferring a restriction from the role name',()=>{
 const card={_state:{maCapabilities:{discovery:{permissions:true},user:{role:'guest'},commands:{'players/cmd/play':{available:true,permitted:true}}}},_m:a=>a};
 const row=liveDiagnosticRows(card,{available:true},true).find(row=>row.title==='Music Assistant permissions');
 expect(row.status).toBe('ok');
 expect(row.detail).toContain('guest');
});
it.each(['user','service'])('preserves the MA 2.10 %s role name',role=>{
 const card={_state:{maCapabilities:{discovery:{permissions:true},user:{role},commands:{}}},_m:a=>a};
 const row=liveDiagnosticRows(card,{available:true},true).find(row=>row.title==='Music Assistant permissions');
 expect(row.detail).toContain(role);
 expect(row.detail).not.toContain('Unknown');
});
