export const myFlowStyles = `.card .mf {--mint:color-mix(in srgb,var(--pan-accent,var(--ma-accent,#89e9d5)) 65%,white);--line:color-mix(in srgb,currentColor 11%,transparent);width:min(100%,780px);margin:auto;padding:12px clamp(10px,3%,22px) 26px;box-sizing:border-box;text-align:start;color:var(--homeii-surface-text,white);container-type:inline-size}
.card .mf button {appearance:none;display:flex;align-items:center;justify-content:center;gap:6px;background:none;border:0;box-shadow:none;font:inherit;color:inherit;cursor:pointer;min-width:0;min-height:42px;padding:0 12px;border-radius:24px}
.card .mf button:focus-visible{outline:2px solid currentColor;outline-offset:1px}
.card .mf button:hover{background-color:var(--line)}
.card .mf button:disabled{opacity:.6}
.card .mf button svg{width:20px;height:20px}
.card .mf [hidden]{display:none!important}
.card .mf nav{width:min(100%,330px);margin:0 auto 16px;padding:4px;background:#0002;border:1px solid var(--line);border-radius:28px;display:flex;box-sizing:border-box}
.card .mf nav button{flex:1;font-size:14px;font-weight:600}
.card .mf button:is([aria-pressed=true],.mf-start){background:var(--mint);color:#111821;font-weight:700}
.card .mf .mf-hero{display:flex;align-items:center;gap:12px;justify-content:space-between;padding:18px;border-radius:24px;border:1px solid #fff2;color:white;background:radial-gradient(ellipse at 98% 120%,#40877b88,transparent 70%),linear-gradient(120deg,#141828ed,#303046dd);box-shadow:inset 0 1px #ffffff10;overflow:hidden}
.card .mf .mf-number{font-size:clamp(30px,9cqi,48px);line-height:1.1;font-weight:750;letter-spacing:-.04em;display:block;font-variant-numeric:tabular-nums;margin:6px 0}
.card .mf small{opacity:.78;display:block;line-height:1.45;font-size:12px;font-weight:450}
.card .mf .mf-chart{display:flex;align-items:end;gap:clamp(4px,1.5cqi,12px);width:49%;height:91px;flex-shrink:0}
.card .mf .mf-chart span{display:grid;flex:1;gap:7px;justify-items:center;font-size:11px;color:#fffd}
.card .mf .mf-chart i{width:85%;max-width:20px;min-height:3px;background:linear-gradient(#ffffffb0,#ffffff40);border-radius:12px}
.card .mf .mf-chart span:last-child i{background:var(--mint);box-shadow:0 0 15px color-mix(in srgb,var(--mint) 35%,transparent)}
.card .mf h3{font-size:17px;font-weight:650;margin:20px 2px 10px;line-height:1.4}
.card .mf .mf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:12px}
.card .mf .mf-tile{display:grid;text-align:start;padding:0;gap:0;position:relative;justify-content:stretch;isolation:isolate;overflow:hidden;min-height:151px;aspect-ratio:1.06;width:100%;border:1px solid #fff2;border-radius:22px;color:white;background:radial-gradient(ellipse at 24% 0%,hsl(var(--tone) 68% 64% / .76),transparent 87%),linear-gradient(155deg,hsl(var(--tone) 50% 34%),#12151fed 95%)}
.card .mf .mf-tile:hover{filter:brightness(1.1)}
.card .mf .mf-stack{position:absolute;inset:8% 0 auto;height:55%;display:flex;justify-content:center;direction:ltr}
.card .mf .mf-stack>span{position:absolute;height:94%;aspect-ratio:1;display:grid;place-items:center;border-radius:13%;overflow:hidden;background:linear-gradient(140deg,hsl(var(--tone) 65% 72%),hsl(var(--tone) 48% 29%));box-shadow:0 6px 16px #0005;outline:1px solid #fff3}
.card .mf .mf-stack>span:nth-child(2){transform:translate(-39%,8%) rotate(-15deg) scale(.86)}
.card .mf .mf-stack>span:nth-child(3){transform:translate(39%,8%) rotate(15deg) scale(.86)}
.card .mf .mf-stack>span:first-child{z-index:1}
.card .mf .mf-stack svg{width:45%;height:45%}
.card .mf .mf-stack img,.card .mf .mf-song img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
.card .mf .mf-caption{align-self:end;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:3px;padding:16px 11px 10px;font-size:15px;line-height:1.25;font-weight:700;background:linear-gradient(transparent,#0c102099)}
.card .mf .mf-caption small{color:#fff;opacity:.9;font-size:12px}
.card .mf .mf-song,.card .mf .mf-bar{width:100%;display:flex;align-items:center;gap:10px;text-align:start;justify-content:space-between;font-size:15px;padding:8px 1px}
.card .mf .mf-song{border-radius:0;border-bottom:1px solid var(--line)}
.card .mf .mf-song>span{position:relative;width:49px;height:49px;background:var(--line);display:grid;place-items:center;overflow:hidden;border-radius:12px}
.card .mf .mf-song bdi,.card .mf .mf-song small,.card .mf .mf-bar strong{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0;flex:1}
.card .mf .mf-bar button{flex-shrink:0;background-color:var(--line)}
.card .mf .mf-bar .mf-start{background:var(--mint)}
.card .mf .mf-foot{margin-top:18px;border-top:1px solid var(--line);padding:10px 2px}
.card .mf .mf-foot button{width:100%;justify-content:space-between;font-size:14px;padding:0}
.card .mf .mf-room{margin:12px 0;display:grid;gap:5px;font-size:14px}
.card .mf .mf-week{padding:18px;border-radius:24px;color:white;border:1px solid #fff2;background:radial-gradient(ellipse at 4% 0%,#904ddc65,transparent 65%),radial-gradient(ellipse at 95% 105%,#208e9766,transparent 60%),#11172ac9}
.card .mf .mf-spectrum{display:flex;align-items:end;gap:2px;margin-top:14px;background:repeating-linear-gradient(to top,transparent 0 27px,#fff1 27px 28px)}
.card .mf .mf-spectrum>div{display:grid;justify-items:center;gap:5px;flex:1;min-width:0;font-size:clamp(9px,3cqi,13px)}
.card .mf .mf-spectrum b,.card .mf .mf-room b{color:var(--ink);font-variant-numeric:tabular-nums}
.card .mf .mf-spectrum i{width:min(65%,34px);border-radius:12px 12px 5px 5px;background:linear-gradient(var(--ink),color-mix(in srgb,var(--ink) 38%,transparent));transform-origin:bottom}
.card .mf .mf-covers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(9px,3cqi,18px)}
.card .mf .mf-covers span{aspect-ratio:1;display:grid;place-items:center;position:relative;overflow:hidden;border-radius:16%;background:linear-gradient(145deg,hsl(var(--tone) 65% 65%),hsl(var(--tone) 58% 25%));box-shadow:0 5px 18px hsl(var(--tone) 80% 60% / .18);margin-bottom:9px}
.card .mf .mf-covers img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.card .mf .mf-covers bdi,.card .mf .mf-covers small{display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;text-align:center}
.card .mf .mf-covers bdi{font-weight:650;font-size:14px}
.card .mf .mf-room span{display:flex;justify-content:space-between;gap:6px}
.card .mf .mf-room>div{background:#ffffff12;border-radius:9px}
.card .mf .mf-room i{display:block;background:linear-gradient(100deg,var(--ink),#fff9),var(--ink);height:7px;border-radius:9px;transform-origin:left}
.card .mf:dir(rtl) .mf-room i{transform-origin:right}
.card .mf .listening-stats-summary>div:first-child strong{color:#68ebd8}
.card .mf .listening-stats-summary>div:nth-child(2) strong{color:#ffa6cf}
@media(prefers-reduced-motion:no-preference){
.card .mf .mf-spectrum i{animation:mfRise .48s var(--delay) ease-out backwards}
.card .mf .mf-covers>div{animation:mfReveal .42s var(--delay) ease-out backwards}
.card .mf .mf-room i{animation:mfSweep .65s ease-out backwards}
}
@keyframes mfRise{from{transform:scaleY(0)}}
@keyframes mfSweep{from{transform:scaleX(0)}}
@keyframes mfReveal{from{opacity:0;transform:translateY(9px)}}
.card .mf .listening-stats{padding:6px 0;background:none}
.card .mf .listening-stats-summary{margin:10px 0;gap:8px}
.card .mf .listening-stats-summary>div{padding:12px;border:1px solid var(--line);border-radius:18px;background:#ffffff0a}
.card .mf .listening-stats-row[style]{position:relative;gap:10px;padding-block:12px}
.card .mf .listening-stats-row[style] strong{flex:none;font-size:13px}
.card .mf .listening-stats-row[style]::after{content:"";position:absolute;bottom:0;inset-inline-start:0;background:var(--mint);opacity:.7;height:2px;width:var(--mf-rank);border-radius:4px}
.card .mf .listening-stats select{max-width:100%;border-radius:18px;padding:8px 14px}
@container (max-width:300px){.card .mf .mf-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.card .mf .mf-tile{aspect-ratio:auto}.card .mf .mf-caption{font-size:13px}.card .mf .mf-hero{padding:12px}}`;
