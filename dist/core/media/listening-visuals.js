import { maCommandAvailable } from "./ma-capabilities.js";

const storageKey = card => JSON.stringify(["flow-visuals",card._hass?.user?.id,card._state.engineFamilyScope,
  card._state.engineInstanceId,card._state.engineProfileId,card._config?.card_id]);
export const hasRelay = card => card._state.engineCapabilities?.listening_visuals &&
  (card._state.maCapabilities?.providers?.some(p=>p.domain==="milkdrop_visualizer" && p.available)
   || maCommandAvailable(card,"milkdrop_visualizer/report_capability"));

export function canMix(card, uri) {
  return /^(?!radio_playlist:)[^:/]+:\/\/(artist|track|album|playlist|genre)\/.+/.test(uri || "")
    && card._state.engineCapabilities?.listening_visuals && !card._isHotelMode?.()
    && card._state.maCapabilities?.providers?.some(p=>p.domain==="radio_playlist" && p.available)
    && maCommandAvailable(card,"player_queues/play_media");
}

export function visualOptions(card){
  const mode=hasRelay(card) ? preference(card) : "classic";
  return [["classic",card._m("Classic","קלאסי")],
    ["ambient","Ambient"],["wave","Live Wave"],["milk-bg","MilkDrop"],["milk","MilkDrop"]]
    .map(([id,name])=>[id,name,id===mode]);
}

export function visualStatus(card){
  if(card._liveVisual?.issue)return card._m("Visuals unavailable on this device","התצוגה אינה זמינה במכשיר הזה");
  if(!hasRelay(card))return card._m("Live effects require the MilkDrop provider in Music Assistant.","לתצוגה חיה יש להפעיל את ספק MilkDrop ב־Music Assistant.");
  if(card._visualMode==="classic")return "";
  if(card._getSelectedPlayer()?.state!=="playing")return card._m("Effects start when music plays","האפקטים יופיעו כשהמוזיקה תתנגן");
  return card._liveVisual?.live?card._selectedPlayerName():card._m("Waiting for live audio","ממתין לנתוני שמע חיים");
}

export function setMode(card,mode){
  if(mode!=="classic" && !hasRelay(card))return;
  if(mode===preference(card) && !card._liveVisual?.issue)return;
  if(mode==="milk" && card._visualMode!=="milk")card._beforeMilk=card._visualMode;
  choose(card,mode);
}

export function mixButton(card,uri,name){
  const button=document.createElement("button");button.type="button";button.className="chip-btn";
  button.textContent=card._m("Endless Mix","מיקס מתמשך");
  button.title=name||"";
  button.onclick=e=>{ e.stopPropagation(); return startMix(card,uri); };
  return button;
}

export async function startMix(card,uri){
    if(card._mixStarting||!canMix(card,uri))return;
    card._mixStarting=true;
    try{
      const result=await card._homeiiEnginePlayMedia({player:card._state.selectedPlayer,
        media_id:"radio_playlist://playlist/"+uri,media_type:"playlist",enqueue:"play",verify_playback:true},true);
      if(!result?.ok)throw Error(card._m("Mix unavailable","המיקס אינו זמין"));
      card._scheduleQueueRefreshAfterMutation(500);
      card._toast?.(card._m("Endless Mix","מיקס מתמשך"),"info");
    }catch(error){card._toastError(error.message);}
    finally{card._mixStarting=false;}
}

export function stopVisuals(card) {
  const state=card._liveVisual;
  if (!state) return;
  card._liveVisual=null;
  state.stop();
}

// Limit the pixels processed by each WebGL pass, independently of device DPR.
export function milkSize(width,height,compact,low=false) {
  const budget=compact ? 420000 : 950000;
  const scale=Math.min((compact?640:960)/width,Math.sqrt(budget/(width*height))) * (low?.75:1);
  return [Math.max(2,Math.round(width*scale/2)*2),Math.max(2,Math.round(height*scale/2)*2)];
}

// MA audio events may arrive in batches. Paint the newest sample on the display
// clock and bridge short gaps, without replaying a backlog or animating silence.
export function milkFrames(draw,reduce,fail,background=false) {
  const samples=new Uint8Array(1024);
  let raf=null, pending=null, downbeat=false, received=0, due=0, previous=0;
  let frames=0, late=0, reduced=false, period=background?50:1000/30;
  function tick(now){
    raf=null;
    if(now-received>190){pending=null;downbeat=false;previous=due=0;return;}
    if(now>=due-1){
      try{
        if(pending){
          const bytes=globalThis.atob(pending);
          pending=null;
          if(bytes.length!==samples.length)throw Error("Invalid visual sample");
          for(let i=0;i<bytes.length;i++)samples[i]=bytes.charCodeAt(0);
        }
        const start=performance.now();
        draw(samples,downbeat);
        downbeat=false;
        if(previous && (now-previous>period*1.55 || performance.now()-start>period*.8))late++;
        if(++frames===24){
          if(late>=5){
            if(!reduced){reduce();reduced=true;}
            else period=background?1000/15:50;
          }
          frames=late=0;
        }
        previous=now;
        due=(due && now-due<period*.5?due:now)+period;
      }catch{fail();return;}
    }
    raf=requestAnimationFrame(tick);
  }
  return {
    push(data,down){
      pending=data;
      downbeat ||= down;
      received=performance.now();
      if(raf===null)raf=requestAnimationFrame(tick);
    },
    clear(){
      if(raf!==null)cancelAnimationFrame(raf);
      raf=pending=null;
      downbeat=false;
      previous=due=0;
    }
  };
}

async function milk(canvas, current, compact, backdrop) {
  const moduleUrl=new URL(/* @vite-ignore */ "./flow-milkdrop-650.js", import.meta.url).href;
  const {default:engine,presets}=await import(/* @vite-ignore */ moduleUrl);
  if (!current()) return;
  const ctx=new globalThis.AudioContext();
  let visual,low=false,resizeTimer,watch,presetTimer;
  const resize=()=>{
    const width=backdrop?.clientWidth || globalThis.innerWidth;
    const height=backdrop?.clientHeight || globalThis.innerHeight;
    let [w,h]=milkSize(width,height,compact,low);
    if(backdrop){ w=Math.round(w*.76); h=Math.round(h*.76); }
    if(canvas.width===w && canvas.height===h)return;
    canvas.width=w;canvas.height=h;
    visual?.setRendererSize(w,h);
  };
  const scheduleResize=()=>{
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(resize,160);
  };
  resize();
  const dispose=()=>{
    clearTimeout(resizeTimer);
    clearTimeout(presetTimer);
    watch?.disconnect();
    globalThis.removeEventListener("resize",scheduleResize);
    // Butterchurn owns an internal WebGL context. The output canvas is 2D.
    visual?.gl?.getExtension("WEBGL_lose_context")?.loseContext();
    ctx.close().catch(()=>{});
  };
  try {
    await ctx.suspend();
    if(!current()){dispose();return;}
    visual=engine.createVisualizer(ctx,canvas,{width:canvas.width,height:canvas.height,
      meshWidth:compact?24:32,meshHeight:compact?18:24,maxBlurPasses:compact||backdrop?1:3,
      pixelRatio:1,textureRatio:1,onlyUseWASM:true});
    await visual.loadPreset(presets[1],0);
    if(!current()){dispose();return;}
    if(backdrop && globalThis.ResizeObserver){
      watch=new globalThis.ResizeObserver(scheduleResize);
      watch.observe(backdrop);
    }else globalThis.addEventListener("resize",scheduleResize);
    let index=1, last=performance.now(), busy=false;
    return {dispose,reduce(){low=true;resize();},draw(samples,down){
      const now=performance.now();
      if(!busy && now-last>18000 && (down || now-last>26000)){
        last=now;busy=true;
        // Keep shader compilation out of the frame that received the beat.
        presetTimer=setTimeout(()=>{
          if(!current())return;
          const blend=low || (compact && backdrop) ? 0 : compact ? .4 : 1.2;
          visual.loadPreset(presets[++index%presets.length],blend).catch(()=>{}).finally(()=>{busy=false;});
        },0);
      }
      visual.render({audioLevels:{timeByteArray:samples,timeByteArrayL:samples,timeByteArrayR:samples}});
    }};
  } catch(error){dispose();throw error;}
}

function preference(card){
  const key=storageKey(card);
  if(card._visualKey!==key){
    card._visualKey=key;
    try{const saved=globalThis.localStorage.getItem(key);card._visualMode=["wave","ambient","milk-bg"].includes(saved)?saved:"classic";}catch{card._visualMode="classic";}
  }
  return card._visualMode;
}

function choose(card,mode){
  card._visualMode=mode;
  if(mode!=="milk")try{globalThis.localStorage.setItem(storageKey(card),mode);}catch{ /* private browsing */ }
  stopVisuals(card);
  syncVisuals(card);
}

// A broad light field behind the player. Only the opacity and transform
// follow the music. Repaint the gradient only when MA changes its palette.
export function ambientLight(node){
  let level=.25,last=0,hue="";
  return (wave,rgb,pulse,now=performance.now())=>{
    if(last && now-last<90)return;
    // The relay gives 64 signed peaks. Smooth neighbouring samples to
    // favour bass over sharp transients without requesting full PCM.
    let low=0,sum=0;
    for(const sample of wave){
      low+=(sample-low)*.32;
      sum+=Math.abs(low);
    }
    const target=Math.min(1,sum/(52*wave.length)+pulse*.24);
    const elapsed=Math.min(250,now-last);
    level+=(target-level)*(1-Math.exp(-elapsed/(target>level?360:950)));
    last=now;
    const tint=rgb.join(" ");
    if(tint!==hue){
      hue=tint;
      node.style.setProperty("--ambient-color",tint);
    }
    node.style.opacity=(.49+level*.38).toFixed(2);
    node.style.transform="scale("+(1+level*.13).toFixed(2)+")";
  };
}

export function syncVisuals(card){
  if(!card.ownerDocument || !card.isConnected){stopVisuals(card);return;}
  const mode=preference(card);
  if(mode==="classic"){stopVisuals(card);return;}
  const player=card._state.selectedPlayer;
  if(mode==="milk"&&card._liveVisual&&card._liveVisual.player!==player){choose(card,card._beforeMilk||"classic");return;}
  const doc=card.ownerDocument;
  const saver=card._state.screensaverOpen;
  const art=card.$(saver?"screensaverArt":"npArt");
  const ambient=mode==="ambient";
  const background=ambient || mode==="milk-bg";
  const layer=background && (saver?card.$("screensaverBackdrop")?.querySelector(".screensaver-bg"):card.$("mobileBg"));
  const host=background?layer?.parentElement:art?.parentElement;
  const connection=card._hass?.connection;
  const fullscreen=mode==="milk";
  const full=fullscreen || mode==="milk-bg";
  const key=storageKey(card);
  if(!host || !player || !card.isConnected || doc.hidden || card._isHotelMode?.() ||
      mode==="classic" || (!hasRelay(card)||!connection?.subscribeMessage) ||
      card._getSelectedPlayer()?.state!=="playing") {
    stopVisuals(card);return;
  }
  const old=card._liveVisual;
  if(old?.key===key && old.player===player && old.host===host && old.mode===mode &&
    old.connection===connection && old.generation===card._engineSessionGeneration) return;
  stopVisuals(card);
  const node=doc.createElement(ambient?"div":"canvas");
  node.setAttribute("aria-hidden","true");
  const state={key,mode,player,host,connection,generation:card._engineSessionGeneration};
  card._liveVisual=state;
  const current=()=>card._liveVisual===state;
  let unsubscribe,renderer,timer,dialog,observer,retry,frames;
  const cleanup=()=>stopVisuals(card);
  const releaseRenderer=()=>{
    frames?.clear();frames=null;
    renderer?.dispose();renderer=null;
  };
  const release=fn=>{try{Promise.resolve(fn?.()).catch(()=>{});}catch{ /* disconnected */ }};
  const visible=()=>{if(doc.hidden) cleanup();};
  state.stop=()=>{
    clearTimeout(timer);clearTimeout(retry);
    doc.removeEventListener("visibilitychange",visible);
    observer?.disconnect();
    release(unsubscribe);
    releaseRenderer();
    node.remove();
    dialog?.remove();
  };
  doc.addEventListener("visibilitychange",visible);
  if(globalThis.IntersectionObserver){
    observer=new globalThis.IntersectionObserver(entries=>{
      if(current()&&!entries[entries.length-1].isIntersecting&&!dialog?.open) {
        clearTimeout(timer);clearTimeout(retry);
        releaseRenderer();state.live=false;
        node.style.opacity="0";release(unsubscribe);unsubscribe=null;
        state.sleep=true;
      }else if(current()&&state.sleep){cleanup();syncVisuals(card);}
    });
    observer.observe(card);
  }
  node.className="flow-effect flow-effect-"+mode;
  if(background){
    // Some layouts shade the artwork almost completely below the title.
    const shade=!saver && host.querySelector(":scope > .shade");
    (shade || layer).after(node);
  }
  const small=Math.min(globalThis.innerWidth,globalThis.innerHeight)<=500 || (globalThis.navigator?.hardwareConcurrency||4)<=4;
  if(mode==="wave"){node.width=node.height=480;host.append(node);}
  const ctx=mode==="wave"?node.getContext("2d"):null;
  const gradient=ctx?.createLinearGradient(0,360,0,480);
  gradient?.addColorStop(0,"transparent");gradient?.addColorStop(1,"#081024bc");
  const illuminate=ambient?ambientLight(node):null;
  let rgb=[117,223,208],pulse=0,down=false,loading=false;
  const fade=()=>{frames?.clear();down=false;node.style.opacity="0";dialog?.close();state.live=false;};
  const fail=()=>{if(!current()||state.sleep||state.issue)return;state.issue=true;fade();releaseRenderer();release(unsubscribe);unsubscribe=null;};
  let lastFrame=0;
  const checkSilence=()=>{
    timer=null;
    if(!current()||state.sleep||state.issue)return;
    const remaining=1450-(performance.now()-lastFrame);
    if(remaining>0)timer=setTimeout(checkSilence,Math.ceil(remaining));
    else fade();
  };
  const receive=event=>{
    if(!current()||state.sleep||state.issue)return;
    const frame=event.data||event;
    if(frame.ended){
      fail();
      retry=setTimeout(()=>{if(current()){cleanup();syncVisuals(card);}},15000);
      return;
    }
    if(frame.clear){fade();return;}
    if(frame.color){rgb=frame.color;return;}
    if(frame.beat){pulse=frame.down?1:.55;down=down||frame.down;return;}
    if(!frame.wave&&!frame.samples)return;
    if(full&&!renderer){
      if(loading)return;
      loading=true;
      const active=()=>current()&&!state.sleep&&!state.issue;
      milk(node,active,small,background?host:null).then(instance=>{
        if(!active()||!instance){instance?.dispose();return;}
        renderer=instance;
        frames=milkFrames((samples,beat)=>{
          renderer.draw(samples,beat);
          if(dialog&&!dialog.open)dialog.showModal();
          if(!state.live){
            state.live=true;
            node.style.opacity=background?"var(--flow-milk-opacity,.43)":"1";
          }
        },renderer.reduce,fail,background);
        if(!fullscreen)return;
        dialog=doc.createElement("dialog");
        dialog.style.cssText="border:0;padding:0;background:#08090f;max-width:none;max-height:none;width:100dvw;height:100dvh;margin:0";
        const exit=doc.createElement("button");
        exit.setAttribute("aria-label",card._m("Close","סגירה"));
        exit.textContent="×";exit.style.cssText="position:absolute;top:20px;right:20px;z-index:3;background:#12131b88;color:white;border:1px solid #fff4;border-radius:50%;width:48px;height:48px;font-size:28px;cursor:pointer";
        dialog.append(node,exit);card.shadowRoot.append(dialog);
        exit.onclick=dialog.oncancel=e=>{e.preventDefault();choose(card,card._beforeMilk||"classic");};
      }).catch(fail);
      return;
    }
    try{
      if(full){
        frames.push(frame.samples,down);down=false;
      }else{
        const a=frame.wave;
        if(ambient){
          illuminate(a,rgb,pulse);
        }else{
          ctx.clearRect(0,360,480,120);
          ctx.fillStyle=gradient;ctx.fillRect(0,360,480,120);
          ctx.lineCap="round";ctx.lineWidth=3;ctx.strokeStyle="rgb("+rgb.join(",")+")";
          ctx.beginPath();
          a.forEach((v,i)=>{const x=28+i*424/(a.length-1),h=1+Math.abs(v)*.28;ctx.moveTo(x,429-h);ctx.lineTo(x,429+h);});
          ctx.stroke();
        }
        pulse*=ambient ? .92 : .76;
        if(!ambient&&!state.live)node.style.opacity="1";
        state.live=true;
      }
      lastFrame=performance.now();
      if(!timer)timer=setTimeout(checkSilence,1450);
    }catch{fail();}
  };
  connection.subscribeMessage(receive,card._homeiiEngineMessage("visuals",{selected_player:player,full}))
    .then(fn=>{if(current()&&!state.sleep&&!state.issue)unsubscribe=fn;else release(fn);}).catch(fail);
}
