import { hasRelay, canMix, mixButton, visualOptions, setMode, visualStatus } from "./listening-visuals.js";
import { maCommandAvailable, refreshMaCapabilities } from "./ma-capabilities.js";

export function mountMix(card,body,detail){
  if(!canMix(card,detail?.uri))return;
  const root=body.querySelector(".media-detail-toolbar, .media-detail-hero, [data-artist-highlights]");
  if(root)root.append(mixButton(card,detail.uri,detail.name));
}

// Static miniatures show where the effect appears without another live stream.
function effectPreview(mode,art){
  const scene=document.createElement("span");
  scene.className="effect-preview";
  scene.setAttribute("aria-hidden","true");
  if(mode.startsWith("milk")){
    const trails=Array.from({length:18},(_,i)=>
      '<path d="M-10 '+(30+i*2)+' Q32 '+(105-i*5)+' 90 44 T202 '+(6+i*3)+'" fill="none" stroke="hsl('+(172+i*7)+' 91% 78% / .64)" stroke-width="1.1"/>').join("");
    scene.innerHTML='<svg viewBox="0 0 190 88" preserveAspectRatio="none">'+trails+'</svg>';
    if(mode==="milk")return scene;
  }
  const cover=document.createElement("span");
  cover.className="effect-cover";
  if(art){
    const image=document.createElement("img");
    image.alt="";image.src=art;image.onerror=()=>image.remove();cover.append(image);
  }
  if(mode==="wave"){
    const wave=document.createElement("span");wave.className="effect-bars";
    for(let i=0;i<23;i++){
      const bar=document.createElement("i");
      bar.style.height=(22+Math.abs(Math.sin(i*.87)*Math.cos(i*.31))*78)+"%";
      wave.append(bar);
    }
    cover.append(wave);
  }
  scene.append(cover);
  return scene;
}

export function milkDropSetupUrl(card){
  const panels=Object.keys(card._hass?.panels || {}).filter(id=>/^[a-z0-9]+_music_assistant(?:_beta|_nightly)?$/i.test(id));
  if(card._hass?.user?.is_admin && panels.length===1)return "/"+panels[0]+"/settings/marketplace?types=plugin";
  return "https://www.music-assistant.io/plugins/milkdrop-visualizer/";
}

export function mountVisualMenu(card,body,current){
  const t=(en,he)=>card._m(en,he);
  const root=document.createElement("div");
  root.className="flow-visuals";
  root.innerHTML=`<style>
  .flow-visuals{width:min(100%,540px);margin:auto;display:grid;gap:12px;padding:10px 0 24px;--tint:var(--pan-accent,color-mix(in srgb,var(--ma-accent) 40%,currentColor))}
  .flow-visuals .choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .flow-visuals button{position:relative;cursor:pointer;min-height:44px;color:inherit;font:inherit;font-size:.94em;font-weight:600;border:1px solid var(--homeii-surface-border,#ffffff28);background:var(--pan-tile,#ffffff0b);border-radius:17px;padding:10px 14px;transition:background .2s,border-color .2s}
  .flow-visuals button:hover,.flow-visuals [aria-pressed=true]{background:color-mix(in srgb,var(--tint) 11%,transparent);border-color:var(--tint)}
  .flow-visuals button:disabled{opacity:.6;cursor:default}
  .flow-visuals button:focus-visible{outline:2px solid var(--tint);outline-offset:2px}
  .flow-visuals [data-effect]{display:flex;flex-direction:column;align-items:center;gap:4px;overflow:hidden;padding:5px 5px 12px}
  .flow-visuals .effect-preview{width:100%;height:clamp(70px,10dvh,104px);position:relative;display:grid;place-items:center;overflow:hidden;border-radius:12px;background:linear-gradient(145deg,#334052,#101b2a);margin-bottom:5px}
  .flow-visuals .effect-preview>svg{position:absolute;inset:0;width:100%;height:100%}
  .flow-visuals .effect-cover{position:relative;height:73%;aspect-ratio:1;border-radius:14%;overflow:hidden;background:radial-gradient(circle at 65% 38%,#fff5ca 0 9%,transparent 10%),linear-gradient(160deg,#69569f,#fc9988 58%,#3d4169 59%,#191e46);box-shadow:0 5px 15px #030d1c80,0 0 0 1px #ffffff30}
  .flow-visuals .effect-cover img{display:block;width:100%;height:100%;object-fit:cover}
  .flow-visuals [data-effect=ambient] .effect-preview{background:radial-gradient(ellipse at 25% 30%,#85f6de,#388996 28%,transparent 65%),radial-gradient(ellipse at 75% 70%,#ffa483,#ae508a 27%,transparent 66%),#182841}
  .flow-visuals [data-effect^=milk] .effect-preview{background:radial-gradient(ellipse at 18% 58%,#00999b,transparent 50%),radial-gradient(ellipse at 70% 44%,#983cdc,transparent 55%),#080e2d}
  .flow-visuals .effect-bars{position:absolute;inset:auto 0 0;display:flex;height:35%;align-items:center;gap:1px;justify-content:center;background:linear-gradient(transparent,#000b);padding:2px 7%}
  .flow-visuals .effect-bars i{flex:1;border-radius:3px;background:#b1fff0;box-shadow:0 0 2px #001}
  .flow-visuals small{font-size:.85em;opacity:.76;font-weight:450;line-height:1.3;white-space:normal}
  .flow-visuals [aria-pressed=true]::after{content:"✓";position:absolute;inset-block-start:10px;inset-inline-end:10px;width:22px;line-height:22px;background:color-mix(in srgb,var(--tint) 60%,white);color:#141822;border-radius:50%;font-size:14px}
  .flow-visuals button[data-effect=milk]{grid-column:1/-1;flex-direction:row;padding:6px 12px 6px 6px;gap:12px;text-align:start}
  .flow-visuals [data-effect=milk] .effect-preview{height:52px;width:29%;margin:0;flex-shrink:0}
  .flow-visuals [data-effect=milk] .expand-icon{margin-inline-start:auto;display:grid;place-items:center;flex:0 0 22px}
  .flow-visuals .expand-icon svg{width:22px;height:22px}
  .flow-visuals .line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .flow-visuals .line strong{margin-inline-end:auto;overflow-wrap:anywhere}
  .flow-visuals output{font-size:.86em;opacity:.82;text-align:center}
  .flow-visuals :is(output,[data-cast]):empty{display:none}
  .flow-visuals .effect-links{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}
  .flow-visuals .effect-links button{font-size:.9em;border-radius:24px;font-weight:500}
  .flow-visuals .setup:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:14px}
  .flow-visuals .setup a{color:inherit;text-underline-offset:4px}
  .flow-visuals .setup button{border-radius:24px;font-size:.9em}
  .flow-visuals .effect-links>button{color:var(--tint)}
  </style><div class="choices"></div><output aria-live="polite"></output><div class="setup" hidden></div><div class="effect-links"><div data-cast></div></div>`;
  body.replaceChildren(root);
  const status=root.querySelector("output");
  const button=(parent,name,run)=>{
    const b=document.createElement("button");b.type="button";b.textContent=name;
    b.onclick=async e=>{
      e.stopPropagation();b.disabled=true;
      try{await run();}catch{status.textContent=t("Action unavailable","הפעולה אינה זמינה");}
      finally{b.disabled=false;}
    };
    parent.append(b);return b;
  };
  const choices=root.querySelector(".choices");
  const descriptions={
    classic:t("Original artwork","העטיפה והרקע הרגילים"),
    ambient:t("Lights drift to the music","אורות נעים ברקע לפי המוזיקה"),
    wave:t("Sound wave on the cover","גל קול על העטיפה"),
    "milk-bg":t("Animation behind the player","אנימציה ברקע הנגן"),
  };
  const cover=card.$("npArt")?.querySelector(".art-stack-slide.center img, .art-stack-card.center img, :scope > img");
  const art=cover?.currentSrc||cover?.src||card._currentArtworkUrl?.(card._getSelectedPlayer(),card._state.maQueueState?.current_item,160);
  const setup=root.querySelector(".setup");
  const link=document.createElement("a");
  link.href=milkDropSetupUrl(card);
  link.target="_blank";
  link.rel="noopener noreferrer";
  link.textContent=card._i18n("ui.milkdrop_setup");
  setup.append(link);
  const checkProvider=async()=>{
    delete status.dataset.notice;
    await refreshMaCapabilities(card,true);
    if(root.isConnected && current())draw();
  };
  const retry=button(setup,card._i18n("ui.refresh"),checkProvider);
  function draw(){
    const available=!!hasRelay(card);
    setup.hidden=available;
    const mode=available?card._visualMode:"classic";
    for(const b of choices.children){
      b.disabled=!available && b.dataset.effect!=="classic";
      if(b.dataset.effect!=="milk")b.setAttribute("aria-pressed",String(b.dataset.effect===(mode==="milk"?card._beforeMilk:mode)));
      else b.disabled=!available || card._getSelectedPlayer()?.state!=="playing";
    }
    if(!status.dataset.notice){
      const message=visualStatus(card);
      if(status.textContent!==message)status.textContent=message;
    }
  }
  for(const [mode,name] of visualOptions(card)){
    const full=mode==="milk";
    const label=full?t("MilkDrop in full screen","MilkDrop במסך מלא"):name;
    const b=button(choices,label,()=>{
      delete status.dataset.notice;
      setMode(card,mode);
      draw();
    });
    b.dataset.effect=mode;
    b.prepend(effectPreview(mode,art));
    if(full)b.insertAdjacentHTML("beforeend",'<span class="expand-icon" aria-hidden="true">'+card._iconSvg("fullscreen")+'</span>');
    else{
      const subtitle=document.createElement("small");
      subtitle.textContent=descriptions[mode];
      b.append(subtitle);
    }
  }
  button(root.querySelector(".effect-links"),t("Back to player","חזרה לנגן"),()=>card._closeMobileMenu());
  draw();
  if(!hasRelay(card)){
    retry.disabled=true;
    checkProvider().catch(()=>{}).finally(()=>{retry.disabled=false;});
  }
  const refresh=()=>{
    if(!root.isConnected || !current())return;
    draw();
    setTimeout(refresh,1200);
  };
  setTimeout(refresh,1200);
  if(!card._hass?.user?.is_admin||!maCommandAvailable(card,"dashboard/dashboards"))return;
  const cast=root.querySelector("[data-cast]");
  const call=(action,extra={})=>card._callHomeAssistantWs(card._homeiiEngineMessage("displays",
    {action,selected_player:card._state.selectedPlayer||"",...extra}),{timeoutMs:15000});
  let pending=false;
  button(cast,t("Show on a display","הצג על מסך"),async()=>{
    status.dataset.notice="true";status.textContent="";
    const targets=await call("list");
    if(!current()||!root.isConnected)return;
    if(!targets?.length){status.textContent=t("No displays connected","אין מסכים מחוברים");return;}
    cast.replaceChildren();
    for(const device of targets){
      const row=document.createElement("div");row.className="line";
      const label=document.createElement("strong");label.textContent=device.name;row.append(label);cast.append(row);
      for(const mode of [...device.modes,"hide"]){
        const action=mode==="hide"?"hide":"show";
        if(!maCommandAvailable(card,"dashboard/"+action))continue;
        button(row,mode==="hide"?t("Stop display","סגירת תצוגה"):mode==="party"?t("Party","מסיבה"):t("Now playing","מתנגן כעת"),async()=>{
          if(pending)return;
          pending=true;
          try{await call(action,{target:device.id,...(mode==="hide"?{}:{mode})});status.textContent=t("Sent","נשלח");}
          finally{pending=false;}
        });
      }
    }
  });
}
