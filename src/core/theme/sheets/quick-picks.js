export const quickPickStyles = `
[data-pick-trigger]{touch-action:none;-webkit-touch-callout:none;user-select:none}
.card .pick-overlay {position:absolute;inset:0;z-index:2000;isolation:isolate;background:linear-gradient(transparent,#0004);color:var(--homeii-surface-text,white);touch-action:none}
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
.card .short .pick-fan output {display:none}
.card.performance-lite .pick-fan {backdrop-filter:none;-webkit-backdrop-filter:none;background:var(--homeii-surface-solid,#202226);animation:none}
@keyframes pick-in {from{opacity:0;translate:0 7px}to{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:reduce){.card .pick-fan{animation:none}.card .pick-arc button>span{transition:none}}
.card .pick-mix-row {display:grid;grid-template-columns:minmax(0,1fr) 42px;align-items:center}
.card .pick-mix-row > [aria-pressed]{background:none;border:0;color:inherit;min-height:42px}
.card .pick-mix-row > [aria-pressed=true]{color:var(--ma-accent)}
`;
