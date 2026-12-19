export const quickPickStyles = `
[data-pick-trigger]{touch-action:none;-webkit-touch-callout:none;user-select:none}
.card .pick-overlay {position:absolute;inset:0;z-index:2000;isolation:isolate;background:linear-gradient(transparent,#0004);color:var(--homeii-surface-text,white);touch-action:manipulation}
.card .pick-fan {position:absolute;left:var(--pick-left);bottom:var(--pick-bottom);box-sizing:border-box;width:var(--pick-width);max-height:96%;display:grid;gap:10px;padding:9px 13px 14px;border-radius:26px;
 background:var(--flow-premium-glass,var(--homeii-surface-solid,#202226));border:1px solid var(--flow-premium-edge,#fff3);box-shadow:var(--flow-premium-shadow,0 12px 38px #0003);backdrop-filter:blur(30px) saturate(1.32);-webkit-backdrop-filter:blur(30px) saturate(1.32);animation:pick-in .115s ease-out}
.card .pick-fan header {display:flex;gap:10px;align-items:center;padding-inline-start:4px;font-size:14px;min-width:0}
.card .pick-fan button {appearance:none;background:none;border:0;box-shadow:none;color:inherit;font:inherit;padding:0;cursor:pointer;min-width:0;min-height:36px}
.card .pick-fan header strong {white-space:nowrap;font-weight:600}
.card .pick-fan header bdi,.card .pick-fan output {flex:1;min-width:0;font-size:13px;opacity:.84;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.card .pick-fan header button {min-width:34px;font-size:13px}
.card .pick-fan header [data-close] {display:grid;place-items:center;border-radius:50%;background:color-mix(in srgb,currentColor 8%,transparent)}
.card .pick-arc {display:flex;justify-content:center;gap:3px;padding-top:20px}
.card .pick-arc button {width:100%;max-width:100px;display:flex;align-items:center;flex-direction:column;gap:9px;padding:0 3px}
.card .pick-arc button>span {width:100%;aspect-ratio:1;display:grid;place-items:center;position:relative;transform:translateY(calc(-1 * var(--rise))) rotate(var(--tilt));border-radius:19%;background:color-mix(in srgb,var(--ma-accent) 20%,var(--homeii-surface-solid,#222));box-shadow:0 6px 12px #0003;transition:transform .14s var(--flow-ease,ease),box-shadow .14s}
.card .pick-arc button>span>svg,.card .pick-result span:first-child>svg {width:53%;height:53%}
.card .pick-arc button>span img {position:absolute;inset:0;object-fit:cover;width:100%;height:100%;border-radius:inherit}
.card .pick-arc button i {position:absolute;bottom:-3px;inset-inline-end:-3px;background:#141519df;border-radius:50%;display:grid;place-items:center;width:19px;height:19px;color:white}
.card .pick-arc button i svg {width:12px;height:12px}
.card .pick-arc button bdi {font-size:12px;max-width:100%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;line-height:1.4}
.card .pick-arc button:is(.aim,:focus-visible,:active)>span {z-index:2;transform:translateY(calc(-10px - var(--rise))) scale(1.12);box-shadow:0 0 0 2px var(--homeii-surface-text),0 7px 24px #0005}
.card .pick-fan output {text-align:center;line-height:1.5}
.card .editing .pick-arc i {background:#a42f42}
.card .editing .pick-arc i:before {content:"−";font-style:normal}
.card .editing .pick-arc i svg {display:none}
.card .pick-overlay.short .pick-fan {gap:3px;padding:4px 10px}
.card .short .pick-arc {padding-top:8px}
.card .short .pick-arc button {max-width:65px}
.card .short .pick-fan:not(.replacing) output {display:none}
.card .short .replacing .pick-arc button bdi{display:none}
.card.performance-lite .pick-fan {backdrop-filter:none;-webkit-backdrop-filter:none;background:var(--homeii-surface-solid,#202226);animation:none}
.card .pick-fan {grid-template-columns:minmax(0,1fr);max-height:calc(100% - var(--pick-bottom) - 5px);touch-action:pan-y}
.card .pick-fan header {gap:7px}
.card .pick-fan header :is([data-add],[data-close],[data-back]) {display:grid;place-items:center;flex:0 0 40px;height:40px;border-radius:50%;font-size:24px;line-height:1;background:color-mix(in srgb,currentColor 10%,transparent)}
.card .pick-fan header [data-add],.card .pick-types [aria-pressed=true]{background:var(--pan-accent,#bde5da);color:#10161d}
.card .pick-arc {min-width:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
.card .pick-arc button {box-sizing:border-box;justify-self:center}
.card .pick-fan.picking {height:min(480px,82%);grid-template-rows:auto auto auto minmax(0,1fr);overflow:auto;overscroll-behavior:contain}
.card .pick-types {display:flex;gap:3px;overflow:auto;scrollbar-width:none}
.card .pick-types button {flex:1 0 auto;padding:0 4px;border-radius:18px;font-size:13px}
.card .pick-fan input {box-sizing:border-box;width:100%;min-width:0;padding:9px 15px;font:inherit;text-align:match-parent;font-size:16px;background:#0002;color:inherit;border:1px solid #ffffff24;border-radius:22px}
.card .pick-results {overflow:auto;overscroll-behavior:contain;min-height:65px;scrollbar-width:thin}
.card .pick-results button {width:100%;min-height:44px}
.card .pick-results .pick-result {display:grid;grid-template-columns:44px minmax(0,1fr) 30px;align-items:center;gap:10px;padding:6px 2px;text-align:start;border-bottom:1px solid #ffffff14;font-size:15px}
.card .pick-result :is(bdi,small) {display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.card .pick-result small {opacity:.72}
.card .pick-result span:first-child,.card .pick-result img {width:44px;height:44px;border-radius:10px;object-fit:cover;display:grid;place-items:center;background:#ffffff0e}
.card .pick-result span:last-child {font-size:21px;text-align:center}
.card .pick-result:disabled {opacity:.6}
.card .pick-result:is(:active,:focus-visible) {background:#ffffff14}
@keyframes pick-in {from{opacity:0;translate:0 7px}to{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:reduce){.card .pick-fan{animation:none}.card .pick-arc button>span{transition:none}}
.card .pick-mix-row {display:grid;grid-template-columns:minmax(0,1fr) 42px;align-items:center}
.card .pick-mix-row > [aria-pressed]{background:none;border:0;color:inherit;min-height:42px}
.card .pick-mix-row > [aria-pressed=true]{color:var(--ma-accent)}
`;
