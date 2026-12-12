// One presentation contract for the immersive interface, including compact cards.
// Playback and wheel positioning stay in their existing controllers.
export const premiumStyles = `
.card.player-design-immersive {
  --flow-premium-glass:color-mix(in srgb,var(--ma-accent,#64748b) 7%,rgba(19,22,28,.76));
  --flow-premium-edge:color-mix(in srgb,var(--homeii-surface-text) 15%,transparent);
  --flow-premium-shadow:0 16px 44px #0003,inset 0 1px 0 #ffffff16;
  --flow-control-size:40px;
}
.card.player-design-immersive.theme-light {
  --flow-premium-glass:color-mix(in srgb,var(--ma-accent,#64748b) 5%,rgba(250,251,253,.80));
  --flow-premium-shadow:0 12px 36px #18283814,inset 0 1px 0 #ffffff80;
}
.card.player-design-immersive :is(.immersive-fan,.volume-wheel-popover) {
  --fan-glass-base:var(--flow-premium-glass);
  border:1px solid var(--flow-premium-edge);
  background:var(--flow-premium-glass)!important;
  backdrop-filter:blur(28px) saturate(1.25);
  -webkit-backdrop-filter:blur(28px) saturate(1.25);
  box-shadow:var(--flow-premium-shadow);
}
.card.player-design-immersive[data-fan-theme="dark"] :is(.immersive-fan,.volume-wheel-popover) { background:rgba(19,22,28,.91)!important; }
.card.player-design-immersive[data-fan-theme="light"] :is(.immersive-fan,.volume-wheel-popover) { background:rgba(250,251,253,.93)!important; }
.card.player-design-immersive .immersive-fan-actions button {
  font:500 12px/1.3 var(--homeii-font-family); letter-spacing:0;
  -webkit-tap-highlight-color:transparent;
}
.card.player-design-immersive .immersive-fan-actions button > .ui-ic { width:26px; height:26px; padding:6px; box-sizing:content-box; border-radius:50%; }
.card.player-design-immersive .immersive-fan-actions button[aria-pressed="true"] { background:transparent!important; box-shadow:none!important; }
.card.player-design-immersive .immersive-fan-actions button[aria-pressed="true"] > :is(.ui-ic,.fan-player-art) { outline:2px solid var(--ma-accent); outline-offset:3px; }
.card.player-design-immersive :is(button,a,input,select):focus-visible { outline:2px solid var(--ma-accent); outline-offset:3px; }
.card.player-design-immersive :is(.menu-title-text,.fan-catalogue header h2,.screen-all-actions h2) { font:600 clamp(18px,2.4cqi,23px)/1.35 var(--homeii-font-family)!important; letter-spacing:0; }
.card.player-design-immersive :is(.menu-header,.fan-catalogue header) { gap:12px; padding-block:12px; }
.card.player-design-immersive :is(.screen-dock,.footer-nav) { gap:8px; }
.card.player-design-immersive .history-drawer .screen-dock { background:color-mix(in srgb,var(--homeii-surface-text) 7%,var(--flow-premium-glass))!important; border-top:1px solid var(--flow-premium-edge); }
.card.player-design-immersive #mobileMenu .media-entry.grid {
  padding:10px!important; gap:10px; align-content:start;
  border-radius:18px!important;
}
.card.player-design-immersive #mobileMenu .media-entry.grid .menu-thumb {
  width:100%; max-width:none; height:auto; min-height:0; aspect-ratio:1;
  border-radius:12px!important; overflow:hidden;
}
.card.player-design-immersive #mobileMenu .media-entry.grid .menu-thumb img { aspect-ratio:1; object-fit:cover; }
.card.player-design-immersive #mobileMenu .media-entry.grid :is(.media-more-btn,.media-play-btn) {
  width:var(--flow-control-size); height:var(--flow-control-size); min-width:var(--flow-control-size); min-height:var(--flow-control-size);
  inset-block-start:18px; border-radius:50%; display:grid; place-items:center; padding:0;
  color:#fff; background:rgba(16,20,27,.62); border:1px solid #ffffff38; box-shadow:0 2px 8px #0002;
}
.card.player-design-immersive #mobileMenu .media-entry.grid .media-more-btn { inset-inline-start:18px; }
.card.player-design-immersive #mobileMenu .media-entry.grid .media-play-btn { inset-inline-end:18px; }
.card.player-design-immersive #mobileMenu .media-entry.grid :is(.media-more-btn,.media-play-btn) .ui-ic { width:19px; height:19px; }
.card.player-design-immersive #mobileMenu .media-entry.grid .menu-item-title { font:500 14px/1.4 var(--homeii-font-family); min-height:2.8em; margin:0; }
.card.player-design-immersive #mobileMenu .media-entry.grid .menu-item-sub { font:400 12px/1.4 var(--homeii-font-family); color:var(--homeii-surface-muted); }
.card.player-design-immersive #mobileMenu .library-nav-btn.active {
  background:color-mix(in srgb,var(--ma-accent) 16%,transparent)!important;
  color:var(--homeii-surface-text)!important;
  box-shadow:inset 0 -2px 0 var(--ma-accent)!important;
}
.card.player-design-immersive #mobileMenu .media-detail-title { font:600 clamp(23px,3.4cqi,38px)/1.2 var(--homeii-font-family)!important; letter-spacing:-.02em; overflow-wrap:anywhere; }
.card.player-design-immersive #mobileMenu .media-detail-kicker { font-size:12px; font-weight:500; letter-spacing:.04em; color:var(--homeii-surface-muted); }
.card.player-design-immersive #mobileMenu .media-detail-hero { gap:clamp(16px,3cqi,32px); }
.card.player-design-immersive #mobileMenu .media-detail-art { border-radius:18px; overflow:hidden; box-shadow:0 12px 32px #0003; }
.card.player-design-immersive #mobileMenu :is(.media-detail-track-row,.queue-row) { min-height:56px; column-gap:12px; }
.card.player-design-immersive .fan-catalogue-list { gap:12px; }
.card.player-design-immersive .fan-catalogue-category { margin:24px 0 2px; padding-block-end:8px; border-bottom:1px solid var(--flow-premium-edge); font-size:13px; font-weight:500; }
.card.player-design-immersive .fan-catalogue-list article { min-height:100px; }
.card.player-design-immersive .fan-catalogue-list [data-catalogue-action] { display:flex; flex-direction:column; justify-content:center; align-items:center; gap:10px; padding:16px 12px; font:500 14px/1.4 var(--homeii-font-family); text-align:center; }
.card.player-design-immersive .fan-catalogue-list [data-catalogue-action] .ui-ic { width:26px; height:26px; }
.card.player-design-immersive .fan-catalogue.is-editing .fan-catalogue-list article { min-height:58px; }
.card.player-design-immersive .fan-catalogue.is-editing [data-catalogue-action] { flex-direction:row; justify-content:flex-start; text-align:start; }
.card.player-design-immersive .immersive-metadata #npSub { opacity:.85; }
.card.player-design-immersive .toast { border-radius:18px; font:500 14px/1.45 var(--homeii-font-family); box-shadow:var(--flow-premium-shadow); }
@media(hover:hover) and (prefers-reduced-motion:no-preference) {
  .card.player-design-immersive:not(.performance-lite) #mobileMenu .media-entry.grid:hover { translate:0 -2px; }
}
@media(prefers-reduced-motion:no-preference) {
  .card.player-design-immersive:not(.performance-lite) :is(.media-entry.grid,.media-action-btn,.fan-catalogue-list article) { transition:translate .18s var(--flow-ease),background-color .16s ease,border-color .16s ease; }
  .card.player-design-immersive:not(.performance-lite) :is(.media-play-btn,.media-more-btn,[data-catalogue-action]):active { scale:.96; }
}
.card.player-design-immersive.performance-lite :is(.immersive-fan,.volume-wheel-popover) { background:var(--homeii-surface-solid,#202226)!important; backdrop-filter:none; -webkit-backdrop-filter:none; box-shadow:none; }
.card.player-design-immersive.performance-lite.theme-light :is(.immersive-fan,.volume-wheel-popover),
.card.player-design-immersive.performance-lite[data-fan-theme="light"] :is(.immersive-fan,.volume-wheel-popover) { background:#f8fafc!important; }
@media(max-width:420px) {
  .card.player-design-immersive { --flow-control-size:36px; }
  .card.player-design-immersive #mobileMenu .media-entry.grid { padding:8px!important; }
  .card.player-design-immersive #mobileMenu .media-entry.grid :is(.media-more-btn,.media-play-btn) { inset-block-start:14px; }
  .card.player-design-immersive #mobileMenu .media-entry.grid .media-more-btn { inset-inline-start:14px; }
  .card.player-design-immersive #mobileMenu .media-entry.grid .media-play-btn { inset-inline-end:14px; }
}
`;

export const premiumContentStyles = `
:host([ui-suspended]) *, :host([ui-suspended]) *::before, :host([ui-suspended]) *::after { animation-play-state:paused!important; }
:host([ui-motion-paused]) :is(.bg,.cover-aura,.immersive-art-glow,.dynamic-bg) { animation-play-state:paused!important; }
.card .ma-feature-page { display:grid; gap:20px; min-width:0; width:100%; max-width:960px; margin-inline:auto; color:var(--homeii-surface-text); }
.card .ma-feature-page > .smart-settings { display:grid; grid-template-columns:minmax(0,1fr); gap:18px; width:100%; max-width:none; margin:0; padding:18px; box-sizing:border-box; border:1px solid var(--homeii-surface-border); border-radius:18px; background:var(--flow-raised); }
.card .ma-feature-page > .smart-settings > * { grid-column:1 / -1; min-width:0; }
.card .ma-feature-page > form.smart-settings:has([data-mix-preview]) { grid-template-columns:repeat(2,minmax(0,1fr)); }
.card .ma-feature-page > form.smart-settings:has([data-mix-preview]) > label:first-of-type,
.card .ma-feature-page > form.smart-settings:has([data-mix-preview]) > label:nth-of-type(2) { grid-column:auto; }
.card .ma-feature-page .smart-settings label { display:flex; flex-direction:column; align-items:stretch; gap:8px; margin:0; min-width:0; }
.card .ma-feature-page .smart-settings label:has(input[type="checkbox"]) { flex-direction:row; align-items:center; justify-content:flex-start; padding:0; border:0; background:none; }
.card .ma-feature-page .smart-settings :is(h3,p) { margin:0; line-height:1.6; }
.card .ma-feature-page .smart-settings .ma-feature-toolbar { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); align-items:start; }
.card .ma-feature-page .smart-settings :is(input:not([type="checkbox"]),select,textarea) { width:100%; min-width:0; box-sizing:border-box; }
.card .ma-feature-page textarea { resize:vertical; min-height:96px; }
.card .ma-feature-page :is(input,textarea)::placeholder { color:var(--homeii-surface-muted); opacity:.85; }
.card .ma-feature-page .ma-feature-actions { justify-content:flex-start; }
.card .ma-feature-page [data-mix-play] { display:grid; gap:6px; text-align:start; padding:18px; }
.card .ma-feature-page [data-mix-play] > strong { font-size:16px; }
.card .ma-feature-page [data-mix-play] > :not(strong) { font-size:13px; opacity:.8; }
@container (max-width:520px) { .card .ma-feature-page > form.smart-settings:has([data-mix-preview]) { grid-template-columns:minmax(0,1fr); } .card .ma-feature-page .smart-settings .ma-feature-toolbar { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:520px) { .card .ma-feature-page > form.smart-settings:has([data-mix-preview]) { grid-template-columns:minmax(0,1fr); } .card .ma-feature-page .smart-settings .ma-feature-toolbar { grid-template-columns:repeat(2,minmax(0,1fr)); } }
.card .ma-feature-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; min-width:0; }
.card :is(.ma-feature-toolbar,.ma-feature-actions) { display:flex; flex-wrap:wrap; align-items:center; gap:10px; min-width:0; }
.card .ma-feature-row { display:flex; align-items:center; gap:12px; padding:12px; min-width:0; border:1px solid var(--homeii-surface-border); border-radius:14px; background:var(--flow-raised); }
.card .ma-feature-row > :not(button) { min-width:0; overflow-wrap:anywhere; }
.card :is(.ma-feature-note,.ma-feature-status) { margin:0; padding:12px 14px; font-size:13px; line-height:1.6; color:var(--homeii-surface-muted); overflow-wrap:anywhere; }
.card .ma-feature-status[role="alert"] { color:var(--error-color,#d94747); }
.card .ma-mcp-health { display:flex; align-items:center; gap:10px; font-size:13px; line-height:1.5; }
.card .ma-mcp-health::before { content:""; width:8px; height:8px; border-radius:50%; flex-shrink:0; background:var(--homeii-surface-muted); }
.card .ma-mcp-health[data-state="ready"]::before { background:#56b98b; }
.card .ma-mcp-health[data-state="warning"]::before { background:#d3a457; }
.card .ma-feature-page :is(button,select,input:not([type="checkbox"]):not([type="radio"])) { min-height:44px; max-width:100%; box-sizing:border-box; font:inherit; color:var(--homeii-surface-text); border:1px solid var(--homeii-surface-border); border-radius:12px; background:var(--flow-raised); padding:10px 12px; }
.card .ma-feature-page :is(button,select) { cursor:pointer; }
.card .ma-feature-page input:is([type="checkbox"],[type="radio"]) { width:22px; height:22px; }
.card :is(.ma-feature-page,.library-detail-controls,.playlist-editor) :is(button,select,input):focus-visible { outline:2px solid var(--ma-accent); outline-offset:3px; }
.card :is(.ma-feature-page,.library-detail-controls,.playlist-editor) button:disabled { opacity:.5; cursor:default; }
.card :is(.ma-feature-page,.library-detail-controls) button[aria-busy="true"] { opacity:.65; }
.card .live-mix-form { display:grid; gap:16px; min-width:0; margin:0; }
.card .live-mix-surface { position:relative; isolation:isolate; overflow:hidden; padding:24px; border-radius:24px; border:1px solid var(--homeii-surface-border); background:linear-gradient(145deg,color-mix(in srgb,var(--ma-accent) 8%,var(--flow-raised)),var(--flow-raised) 80%); }
.card .live-mix-ambience { position:absolute; z-index:-1; inset:0; overflow:hidden; pointer-events:none; opacity:.18; }
.card .live-mix-ambience img { width:100%; height:100%; object-fit:cover; filter:blur(32px) saturate(.8); transform:scale(1.15); }
.card .live-mix-ambience::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg,transparent 10%,var(--flow-raised) 100%); }
.card .live-mix-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.card .live-mix-eyebrow { display:block; font-size:10px; font-weight:600; letter-spacing:.12em; color:var(--homeii-surface-muted); line-height:1.5; }
.card .live-mix-heading h3 { margin:4px 0 0; font-size:clamp(26px,4cqi,34px); font-weight:600; letter-spacing:-.035em; line-height:1.25; }
.card .live-mix-native { flex-shrink:0; padding:6px 9px; border:1px solid var(--homeii-surface-border); border-radius:20px; font-size:10px; color:var(--homeii-surface-muted); background:color-mix(in srgb,var(--flow-raised) 70%,transparent); }
.card .live-mix-intro { margin:6px 0 0; font-size:13px; color:var(--homeii-surface-muted); line-height:1.6; }
.card .ma-feature-page .live-mix-refresh { display:grid; place-items:center; width:44px; height:44px; border-radius:50%; flex:0 0 44px; }
.card .live-mix-refresh .ui-ic { width:20px; height:20px; }
.card .live-mix-strip { display:grid; grid-auto-flow:column; grid-auto-columns:clamp(132px,calc((100% - 60px)/6),168px); justify-content:start; gap:12px; overflow-x:auto; overscroll-behavior-x:contain; scrollbar-width:none; padding:0 0 10px; margin-top:26px; min-height:142px; scroll-snap-type:x proximity; }
.card .live-mix-strip::-webkit-scrollbar { display:none; }
.card .live-mix-strip:empty { min-height:24px; }
.card .live-mix-strip:focus-visible { outline:2px solid var(--ma-accent); outline-offset:3px; }
.card .live-mix-tile { display:flex; flex-direction:column; gap:5px; min-width:0; scroll-snap-align:start; }
.card .live-mix-art { position:relative; display:grid; place-items:center; width:100%; aspect-ratio:1; overflow:hidden; border-radius:11px; background:color-mix(in srgb,var(--homeii-surface-text) 7%,var(--flow-raised)); border:1px solid var(--homeii-surface-border); box-sizing:border-box; box-shadow:0 5px 14px #0002; }
.card .live-mix-art > .ui-ic { width:28px; height:28px; color:var(--homeii-surface-muted); opacity:.55; }
.card .live-mix-art img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.card .live-mix-tile > :is(strong,span) { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; line-height:1.45; }
.card .live-mix-tile > strong { margin-top:3px; font-size:12px; font-weight:500; }
.card .live-mix-tile > span { font-size:11px; color:var(--homeii-surface-muted); }
.card .live-mix-tile.is-placeholder > span { height:7px; width:65%; margin-top:7px; border-radius:4px; background:color-mix(in srgb,var(--homeii-surface-text) 7%,transparent); }
.card .live-mix-strip[aria-busy="true"] .live-mix-tile:not(.is-placeholder) { opacity:.42; }
.card .live-mix-filters { display:flex; flex-wrap:wrap; gap:8px; margin:8px 0 0; }
.card .ma-feature-page .live-mix-filters button { display:inline-flex; align-items:center; gap:6px; min-height:40px; padding:8px 12px; border-radius:24px; font-size:12px; background:color-mix(in srgb,var(--flow-raised) 75%,transparent); }
.card .live-mix-filters .ui-ic { width:15px; height:15px; }
.card .ma-feature-page .live-mix-filters button[aria-pressed="true"] { border-color:color-mix(in srgb,var(--ma-accent) 65%,var(--homeii-surface-border)); background:color-mix(in srgb,var(--ma-accent) 17%,var(--flow-raised)); box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ma-accent) 20%,transparent); }
.card .live-mix-preview-status { min-height:1.5em; margin:12px 0 22px; font-size:11px; line-height:1.5; color:var(--homeii-surface-muted); }
.card .live-mix-listen { display:flex; align-items:center; flex-wrap:wrap; justify-content:space-between; gap:16px 24px; padding-top:20px; border-top:1px solid var(--homeii-surface-border); }
.card .ma-feature-page .live-mix-start { display:inline-flex; flex-shrink:0; align-items:center; justify-content:center; gap:9px; min-height:48px; padding:12px 22px; border-radius:25px; font-size:14px; font-weight:600; background:var(--homeii-surface-text); color:var(--homeii-surface-solid,#17181b); border-color:transparent; box-shadow:0 5px 16px #0002; }
.card .live-mix-start .ui-ic { width:18px; height:18px; }
.card .live-mix-target { display:flex; align-items:center; gap:7px; min-width:0; max-width:100%; font-size:12px; color:var(--homeii-surface-muted); }
.card .live-mix-target .ui-ic { width:16px; height:16px; flex-shrink:0; }
.card .live-mix-target > span { overflow-wrap:anywhere; }
.card .live-mix-tuning { border:1px solid var(--homeii-surface-border); border-radius:16px; background:var(--flow-raised); min-width:0; }
.card .live-mix-tuning > summary { display:flex; align-items:center; gap:10px; cursor:pointer; min-height:48px; padding:0 18px; font-size:13px; list-style:none; }
.card .live-mix-tuning > summary::-webkit-details-marker { display:none; }
.card .live-mix-tuning > summary::after { content:"+"; margin-inline-start:auto; font-size:20px; color:var(--homeii-surface-muted); }
.card .live-mix-tuning[open] > summary::after { content:"−"; }
.card .live-mix-tuning > summary .ui-ic { width:18px; height:18px; }
.card .live-mix-page .live-mix-fields { display:grid; gap:20px; max-width:none; margin:0; padding:18px; border:0; border-top:1px solid var(--homeii-surface-border); border-radius:0; background:transparent; }
.card .live-mix-saved { min-width:0; }
.card .live-mix-saved > h3 { margin:8px 0 14px; font-size:16px; font-weight:600; }
.card .live-mix-saved > .ma-feature-note { padding:8px 0 16px; }
.card .ma-feature-page .live-mix-saved-item { display:flex; align-items:center; gap:12px; min-height:70px; text-align:start; }
.card .live-mix-saved-item strong { flex:1; min-width:0; font-size:14px; font-weight:500; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.card .live-mix-saved-symbol { display:grid; place-items:center; width:38px; height:38px; flex-shrink:0; border-radius:12px; background:color-mix(in srgb,var(--ma-accent) 12%,transparent); }
.card .live-mix-saved [data-mix-play] .ui-ic { width:18px; height:18px; flex-shrink:0; }
.card .live-mix-saved-play { opacity:.8; }
.card .live-mix-page > .ma-feature-status:empty { display:none; }
.card.theme-light .live-mix-ambience { opacity:.13; }
.card.performance-lite .live-mix-ambience { display:none; }
.card.performance-lite :is(.live-mix-art,.live-mix-start) { box-shadow:none; }
@media(prefers-reduced-motion:no-preference) {
  .card:not(.performance-lite) .live-mix-tile { transition:opacity .18s ease; }
  .card:not(.performance-lite) .live-mix-filters button { transition:background-color .16s ease,border-color .16s ease; }
}
@container (max-width:520px) { .card .live-mix-surface { padding:20px 16px; } }
@media (max-width:520px) { .card .live-mix-surface { padding:20px 16px; } }
@container (max-width:520px) { .card .ma-feature-grid { grid-template-columns:minmax(0,1fr); } }
@media (max-width:520px) { .card .ma-feature-grid { grid-template-columns:minmax(0,1fr); } }
.card .scene-list { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr)); gap:14px; }
.card .scene-tile { display:flex; flex-direction:column; gap:16px; padding:20px; border:1px solid var(--flow-premium-edge,#ffffff30); border-radius:20px; background:var(--flow-raised,#ffffff0c); }
.card .scene-tile strong { font-size:18px; font-weight:600; }
.card .scene-tile p { font-size:13px; opacity:.8; }
.card .scene-tile small { overflow-wrap:anywhere; opacity:.7; }
.card .scene-actions { display:flex; flex-wrap:wrap; gap:8px; margin-block-start:auto; }
.card .scene-actions button { display:flex; align-items:center; gap:6px; min-height:44px; border-radius:14px; }
.card .scene-actions .ui-ic { width:20px; height:20px; }
.card .scene-editor { margin-block:20px; }
.card .scene-editor summary { padding:16px; cursor:pointer; }
.card .scene-editor fieldset { border:1px solid var(--flow-premium-edge,#ffffff30); border-radius:14px; }
.card .scene-editor .smart-settings { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); max-width:720px; margin-inline:auto; padding:0; gap:18px; align-items:start; }
.card .scene-editor .smart-settings > * { grid-column:1 / -1; }
.card .scene-editor .smart-settings > label:first-of-type,
.card .scene-editor .smart-settings > label:nth-of-type(2) { grid-column:auto; }
.card .scene-editor button { min-height:44px; padding:10px 18px; border-radius:14px; border:1px solid var(--flow-premium-edge,#ffffff30); color:inherit; background:rgba(255,255,255,.09); font:inherit; }
.card .scene-editor fieldset { display:flex; flex-wrap:wrap; gap:12px 20px; padding:16px; min-width:0; }
.card .scene-editor fieldset label { display:flex; flex-direction:row; align-items:center; gap:8px; }
.card .scene-editor input[type="checkbox"] { width:20px; height:20px; flex:0 0 auto; }
.card .scene-editor .smart-settings > label { display:flex; flex-direction:column; align-items:stretch; gap:8px; }
.card .scene-editor .smart-settings > button { background:color-mix(in srgb,var(--ma-accent) 10%,#ffffff12); }
.card .scene-editor .smart-settings > button[type="submit"] { background:color-mix(in srgb,var(--ma-accent) 23%,#ffffff18); }
.card .scene-editor input[name="media"] { direction:ltr; text-align:start; }
.card .scene-light-options { border-block-start:1px solid var(--flow-premium-edge,#ffffff30); }
.card .radio-shortcuts { display:flex; gap:8px; width:100%; min-width:0; overflow-x:auto; scrollbar-width:none; padding:8px 0; flex:0 0 auto; }
.card .radio-shortcuts::-webkit-scrollbar { display:none; }
.card .radio-shortcuts button { flex:1 0 92px; min-width:0; max-width:180px; min-height:44px; display:flex; align-items:center; justify-content:center; gap:6px; padding:8px 10px; border-radius:15px; border:1px solid var(--flow-premium-edge,#ffffff30); background:rgba(255,255,255,.08); color:inherit; font:inherit; font-size:12px; }
.card .radio-shortcuts button span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.card .radio-shortcuts svg { width:19px; height:19px; flex:0 0 auto; }
.card .radio-pin-editor { padding:14px; margin-block-end:18px; border:1px solid var(--flow-premium-edge,#ffffff30); border-radius:18px; }
.card .radio-pin-editor summary { cursor:pointer; min-height:32px; }
.card .radio-pin-editor > div { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; }
.card .radio-pin-editor label { display:flex; align-items:center; gap:8px; }
.card .radio-pin-editor input { width:20px; height:20px; }
.card .compact-radio-shortcuts { position:static; flex:0 0 44px; min-width:0; }
.card .compact-radio-shortcuts summary { display:flex; width:44px; min-height:44px; align-items:center; justify-content:center; cursor:pointer; list-style:none; border-radius:12px; }
.card .compact-radio-shortcuts summary::-webkit-details-marker { display:none; }
.card .compact-radio-shortcuts summary svg { width:22px; height:22px; }
.card .compact-radio-shortcuts summary:focus-visible { outline:2px solid var(--ma-accent); outline-offset:-2px; }
.card .compact-radio-shortcuts[open] { z-index:30; }
.card .compact-radio-shortcuts nav { position:absolute; inset-block-end:calc(100% + 8px); inset-inline:8px; display:grid; gap:6px; max-height:180px; overflow-y:auto; padding:10px; border:1px solid var(--homeii-surface-border); border-radius:16px; color:var(--homeii-surface-text); background:var(--homeii-surface); box-shadow:0 8px 22px #0003; }
.card .compact-radio-shortcuts nav button { min-height:44px; width:100%; padding:10px 12px; border:1px solid var(--homeii-surface-border); border-radius:10px; background:var(--flow-raised); color:inherit; font:inherit; text-align:start; overflow-wrap:anywhere; }
.card .compact-radio-shortcuts small { color:var(--homeii-surface-muted); font-size:11px; line-height:1.5; padding:4px; }
.card .radio-shortcuts button:focus-visible { outline:2px solid var(--ma-accent); outline-offset:-2px; }
.card .radio-shortcuts button[aria-busy="true"] { opacity:.6; }

.card.player-design-immersive :is(.library-toolbar input,.library-toolbar select,.library-tab-search input,.library-toolbar-search-inline input) { border-radius:14px; font:400 15px/1.4 var(--homeii-font-family); }
.card.player-design-immersive :is(.recommendation-home h2,.smart-hub h2,.media-detail-section-title) { font:600 clamp(18px,2.4cqi,24px)/1.35 var(--homeii-font-family); letter-spacing:0; margin-block:20px 12px; }
.card.player-design-immersive :is(.recommendation-card,.recommendation-shelf .recommendation-art) { border-radius:14px; }
.card.player-design-immersive .recommendation-shelf { gap:14px; scroll-padding-inline:16px; }
.card.player-design-immersive :is(.media-action-grid,.action-hub-grid) { gap:12px; }
.card.player-design-immersive .media-action-layout .media-action-btn { border-radius:16px; min-height:58px; font:500 14px/1.4 var(--homeii-font-family); }
.card.player-design-immersive .media-action-layout :is(.media-action-section-title,.media-action-secondary-title) { font:500 13px/1.4 var(--homeii-font-family); color:var(--homeii-surface-muted); margin-block:20px 10px; }
.card.player-design-immersive :is(.menu-empty,.library-empty,.library-error,.media-empty) { padding:24px 16px; text-align:center; font:400 15px/1.6 var(--homeii-font-family); color:var(--homeii-surface-muted); border-radius:18px; background:var(--flow-raised); }
.card.player-design-immersive:not(.compact-mode) .immersive-transport { column-gap:clamp(20px,5cqi,44px); }
.card.player-design-immersive:not(.compact-mode) .immersive-metadata { padding-inline:8px; }
.card.player-design-immersive :is(.immersive-dock,.screen-dock) > button { font-family:var(--homeii-font-family); }
.card.player-design-immersive .immersive-fan-actions button[aria-pressed="true"] > span:last-child { color:inherit; text-shadow:none; }
@supports not (backdrop-filter:blur(1px)) {
 .card.player-design-immersive :is(.immersive-fan,.volume-wheel-popover) { background:#202226!important; }
 .card.player-design-immersive.theme-light :is(.immersive-fan,.volume-wheel-popover) { background:#f8fafc!important; }
}
`;

/* Each alternate style owns its surface geometry; actions keep the shared controller. */
export const fanVariantStyles = `
.card .fan-ribbon-rail { display:none; }
.card.player-design-immersive .immersive-fan:is([data-fan-style="ribbon"],[data-fan-style="orbit"]) {
 height:208px; border:0!important; border-radius:24px; background:transparent!important; box-shadow:none!important;
 backdrop-filter:none!important; -webkit-backdrop-filter:none!important; overflow:visible;
 --lens-surface:linear-gradient(145deg,color-mix(in srgb,var(--ma-accent) 18%,rgba(255,255,255,.18)),rgba(25,28,35,.40));
 --lens-edge:rgba(255,255,255,.26);
}
.card.player-design-immersive .immersive-fan:is([data-fan-style="ribbon"],[data-fan-style="orbit"])::before,
.card.player-design-immersive .immersive-fan:is([data-fan-style="ribbon"],[data-fan-style="orbit"])::after { display:none!important; }
/* A feathered scrim separates controls behind the wheel without a solid panel. */
.card.player-design-immersive .immersive-fan:is([data-fan-style="ribbon"],[data-fan-style="orbit"])::before {
 display:block!important; content:""; position:absolute; inset:-18px; z-index:0; pointer-events:none;
 background:rgba(12,15,22,.70)!important; backdrop-filter:blur(22px); -webkit-backdrop-filter:blur(22px);
 mask-image:radial-gradient(ellipse at 50% 50%,#000 45%,transparent 74%);
}
.card.player-design-immersive.theme-light .immersive-fan:not([data-fan-style="classic"])::before { background:rgba(244,247,251,.72)!important; }
.card.player-design-immersive .immersive-fan:not([data-fan-style="classic"]) .immersive-fan-actions { bottom:54px; }
.card.player-design-immersive .immersive-fan:not([data-fan-style="classic"]) .immersive-fan-actions button {
 width:var(--fan-item-size,60px); min-height:86px; padding:0; gap:10px; background:transparent!important; overflow:visible; isolation:isolate;
}
.card.player-design-immersive .immersive-fan .fan-lens { display:grid!important; place-items:center; flex:none; width:52px!important; height:52px; max-width:none!important;
 border-radius:50%; background:var(--lens-surface); border:1px solid var(--lens-edge); box-sizing:border-box;
 box-shadow:inset 0 1px 1px #ffffff55,inset 0 -8px 16px #0002,0 8px 18px #0003;
 backdrop-filter:blur(20px) saturate(1.3); -webkit-backdrop-filter:blur(20px) saturate(1.3);
}
.card.player-design-immersive .immersive-fan .fan-lens > .ui-ic { padding:0; width:25px; height:25px; }
.card.player-design-immersive .immersive-fan .fan-lens :is(.fan-player-art,img) { width:100%!important; height:100%!important; border-radius:inherit; object-fit:cover; }
.card.player-design-immersive .immersive-fan .fan-lens .fan-player-art { overflow:hidden; }
.card.player-design-immersive .immersive-fan:not([data-fan-style="classic"]) .immersive-fan-actions button > span:last-child:not(.fan-lens) { font-size:11px; line-height:1.3; max-width:70px; color:var(--homeii-surface-text); text-shadow:0 1px 4px #0008; }
.card.player-design-immersive .immersive-fan .fan-center .fan-lens { border-color:color-mix(in srgb,var(--ma-accent) 55%,white); box-shadow:inset 0 1px 1px #ffffff66,0 0 0 2px color-mix(in srgb,var(--ma-accent) 18%,transparent),0 8px 24px #0004; }
.card.player-design-immersive .immersive-fan:not([data-fan-style="classic"]) [aria-pressed="true"]::after { display:none; }
.card.player-design-immersive .immersive-fan:not([data-fan-style="classic"]) [aria-pressed="true"] .fan-lens { outline:2px solid var(--ma-accent); outline-offset:3px; }
.card.player-design-immersive .immersive-fan[data-fan-style="ribbon"] .fan-ribbon-rail { display:block; position:absolute; inset:0 0 auto; width:100%; height:130px; overflow:visible; pointer-events:none; }
.card.player-design-immersive .fan-ribbon-rail path { fill:none; stroke:color-mix(in srgb,var(--ma-accent) 12%,#ffffff24); stroke-width:10; stroke-linecap:round; }
.card.player-design-immersive .immersive-fan[data-fan-style="orbit"] .fan-lens { width:60px!important; height:66px; border-radius:50%; }
.card.player-design-immersive .immersive-fan[data-fan-style="orbit"] .fan-center .fan-lens { outline:1px solid #ffffff55; outline-offset:3px; }
.card.player-design-immersive .immersive-fan:not([data-fan-style="classic"]) .immersive-fan-navigation {
 inset-inline:24px; bottom:0; border:1px solid #ffffff22; padding:2px 4px; border-radius:22px; background:var(--flow-premium-glass);
 backdrop-filter:blur(24px); -webkit-backdrop-filter:blur(24px); box-shadow:0 6px 20px #0002;
}
.card.player-design-immersive.theme-light .immersive-fan { --lens-surface:linear-gradient(145deg,#ffffffa0,color-mix(in srgb,var(--ma-accent) 16%,#ffffff90)); --lens-edge:#ffffffa0; }
.card.player-design-immersive[data-fan-theme="dark"] .immersive-fan { --lens-surface:linear-gradient(145deg,#555963a0,#171a22e0); }
.card.player-design-immersive[data-fan-theme="light"] .immersive-fan { --lens-surface:linear-gradient(145deg,#ffffffe0,#e8edf6c0); }
.card.player-design-immersive.performance-lite .immersive-fan .fan-lens { background:var(--homeii-surface-solid,#242832); backdrop-filter:none; -webkit-backdrop-filter:none; box-shadow:none; }
.card.compact-mode .immersive-fan:not([data-fan-style="classic"]) { height:164px; }
.card.compact-mode .immersive-fan:not([data-fan-style="classic"]) .fan-lens { width:44px!important; height:44px; }
.card.compact-mode .immersive-fan[data-fan-style="ribbon"] .fan-ribbon-rail { height:100px; }

/* The footer uses the same translucent glass in every wheel style. */
.card.player-design-immersive .immersive-fan .immersive-fan-navigation {
 background:linear-gradient(145deg,rgba(255,255,255,.16),color-mix(in srgb,var(--ma-accent) 9%,rgba(30,35,43,.34)))!important;
 border:1px solid rgba(255,255,255,.24); border-radius:22px;
 box-shadow:inset 0 1px 0 #ffffff30,0 6px 18px #0002;
 backdrop-filter:blur(28px) saturate(1.3)!important; -webkit-backdrop-filter:blur(28px) saturate(1.3)!important;
}
.card.player-design-immersive.theme-light .immersive-fan .immersive-fan-navigation,
.card.player-design-immersive[data-fan-theme="light"] .immersive-fan .immersive-fan-navigation {
 background:linear-gradient(145deg,#ffffff88,#f2f5fa66)!important; border-color:#ffffff99; box-shadow:inset 0 1px 0 #ffffffaa,0 6px 18px #0001;
}
.card.player-design-immersive .immersive-fan .immersive-fan-navigation button { font-weight:500; font-size:11px; }
.card.player-design-immersive .immersive-fan:not([data-fan-style="classic"]) .immersive-fan-actions button:focus-visible { outline:0; }
.card.player-design-immersive .immersive-fan .immersive-fan-actions button:focus-visible .fan-lens { outline:2px solid var(--ma-accent); outline-offset:4px; }
.card.player-design-immersive.performance-lite .immersive-fan .immersive-fan-navigation {
 background:var(--homeii-surface-solid,#30343c)!important; backdrop-filter:none!important; -webkit-backdrop-filter:none!important;
}
.card.player-design-immersive.performance-lite.theme-light .immersive-fan .immersive-fan-navigation { background:#f2f5fa!important; }
/* Give a spacious card a larger wheel without enlarging phone/compact controls.
   The controller derives scale from its actual width, including narrow drawers. */
@container (min-width:680px) and (min-height:480px) {
 .card.player-design-immersive:not(.compact-mode) .immersive-fan { width:min(560px,100%); }
}
.card.player-design-immersive .immersive-fan.fan-wide { height:calc(228px * var(--fan-scale)); }
.card.player-design-immersive .immersive-fan.fan-wide:not([data-fan-style="classic"]) { height:calc(190px * var(--fan-scale)); }
.card.player-design-immersive .immersive-fan.fan-wide .immersive-fan-actions button { gap:10px; min-height:calc(66px * var(--fan-scale)); font-size:13px; }
.card.player-design-immersive .immersive-fan.fan-wide:not([data-fan-style="classic"]) .immersive-fan-actions button { min-height:calc(86px * var(--fan-scale)); gap:calc(10px * var(--fan-scale)); }
.card.player-design-immersive .immersive-fan.fan-wide .immersive-fan-actions button > svg,
.card.player-design-immersive .immersive-fan.fan-wide .fan-lens > .ui-ic { width:calc(25px * var(--fan-scale)); height:calc(25px * var(--fan-scale)); }
.card.player-design-immersive .immersive-fan.fan-wide .immersive-fan-actions button > .fan-player-art { width:calc(46px * var(--fan-scale)); height:calc(46px * var(--fan-scale)); }
.card.player-design-immersive .immersive-fan.fan-wide .fan-lens { width:calc(52px * var(--fan-scale))!important; height:calc(52px * var(--fan-scale)); }
.card.player-design-immersive .immersive-fan.fan-wide[data-fan-style="orbit"] .fan-lens { width:calc(60px * var(--fan-scale))!important; height:calc(66px * var(--fan-scale)); }
.card.player-design-immersive .immersive-fan.fan-wide .immersive-fan-actions button > span:last-child:not(.fan-lens):not(.fan-player-art) { font-size:13px; max-width:92px; line-height:1.35; }
.card.player-design-immersive .immersive-fan.fan-wide[data-fan-style="ribbon"] .fan-ribbon-rail { height:calc(130px * var(--fan-scale)); }
.card.player-design-immersive .immersive-fan.fan-wide .fan-ribbon-rail path { stroke-width:5; stroke:color-mix(in srgb,var(--ma-accent) 18%,#ffffff28); }
.card.player-design-immersive .immersive-fan.fan-wide[data-fan-style="classic"] .immersive-fan-actions button:focus-visible { outline:0; }
.card.player-design-immersive .immersive-fan.fan-wide[data-fan-style="classic"] .immersive-fan-actions button:focus-visible > :is(.ui-ic,.fan-player-art) { outline:2px solid var(--ma-accent); outline-offset:4px; }
.card.player-design-immersive .immersive-fan.fan-wide .immersive-fan-navigation { inset-inline:calc(24px * var(--fan-scale)); bottom:4px; min-height:52px; padding:3px 6px; border-radius:28px; gap:6px; }
.card.player-design-immersive .immersive-fan.fan-wide .immersive-fan-navigation button { min-height:48px; font-size:12px; }
.card.player-design-immersive .immersive-fan.fan-wide .immersive-fan-navigation button svg { width:20px; height:20px; }
.card.player-design-immersive .immersive-fan.fan-wide .immersive-page-status { font-size:13px; gap:3px; }
.card.player-design-immersive .immersive-fan.fan-wide .immersive-page-status::after { font-size:11px; }
/* The expanded wheel occupies the volume row; don't show two glass bars or
   leave the obscured volume controls keyboard-focusable behind it. */
.card.player-design-immersive .immersive-layout:has(.immersive-dock > .immersive-fan.fan-wide:not([hidden])) .mobile-volume-inline { opacity:0; visibility:hidden; pointer-events:none; }
.listening-stats meter { inline-size:clamp(70px,24vw,180px); block-size:5px; border:0; border-radius:8px; background:color-mix(in srgb,currentColor 12%,transparent); }
.listening-stats meter::-webkit-meter-bar { background:color-mix(in srgb,currentColor 12%,transparent); border:0; border-radius:8px; }
.listening-stats meter::-webkit-meter-optimum-value { background:var(--ma-accent); border-radius:8px; }
.listening-stats meter::-moz-meter-bar { background:var(--ma-accent); border-radius:8px; }
`;
