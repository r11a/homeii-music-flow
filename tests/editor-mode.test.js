// @vitest-environment jsdom
import { afterAll, expect, it, vi } from "vitest";
import "../src/homeii-music-flow.js";
vi.hoisted(()=>{vi.useFakeTimers();});
afterAll(()=>{vi.clearAllTimers();vi.useRealTimers();});
it("keeps basic settings first and preserves advanced values when switching editor modes",()=>{
 const Editor=globalThis.customElements.get("homeii-music-flow-editor");
 const editor=new Editor();editor.connectedCallback();
 editor.setConfig({type:"custom:homeii-music-flow",homeii_engine_timeout_ms:17500,player_design:"immersive",mobile_volume_mode:"button"});
 expect(editor.shadowRoot.querySelector('#editorMode')).not.toBeNull();
 expect(editor.shadowRoot.querySelector('#editorMode').value).toBe('basic');
 expect(editor.shadowRoot.querySelector('#editorSection').textContent).not.toContain('Engine & advanced');
 const mode=editor.shadowRoot.querySelector('#editorMode');mode.value='advanced';mode.dispatchEvent(new globalThis.Event('change'));
 expect(editor.shadowRoot.querySelector('#editorSection').textContent).toContain('Engine & advanced');
 expect(editor._config.homeii_engine_timeout_ms).toBe(17500);
 expect(editor._config.mobile_volume_mode).toBe('button');
 expect(JSON.stringify(editor._withDynamicEditorSchema(editor._currentBaseEditorSchema()))).not.toContain('"name":"mobile_volume_mode"');
});
