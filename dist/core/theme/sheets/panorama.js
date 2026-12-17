import { panoramaMenuStyles } from "./panorama-menus.js";

const embeddedPanorama = ':host(:is([data-beyond-native-screen-host],[style*="--beyond-ink:"][style*="--beyond-base:"])) .card.player-design-panorama';

export const panoramaStyles = `
.card.player-design-panorama {
  container-name:panorama;
  --pan-gap:clamp(10px,2.4cqi,26px);
  --pan-bar:66px;
  --pan-tile:color-mix(in srgb,var(--homeii-surface-text) 6%,transparent);
  --pan-inset:max(10px,env(safe-area-inset-top,0px));
  --pan-bottom:max(6px,env(safe-area-inset-bottom,0px));
  --pan-glass:rgba(15,15,20,.48);
  --pan-accent:color-mix(in srgb,var(--ma-accent) 42%,var(--homeii-surface-text));
  --pan-line:1px solid var(--homeii-surface-border);
  --pan-reflection:linear-gradient(148deg,rgb(255 255 255 / 9%),transparent 46%,rgb(255 255 255 / 2%));
  --pan-overlay:var(--pan-reflection),color-mix(in srgb,var(--homeii-surface) 72%,transparent);
  --pan-blur:blur(30px) saturate(145%);
}
.card.player-design-panorama.theme-light {
  --pan-glass:rgba(250,250,253,.68);
  --pan-overlay:var(--pan-reflection),color-mix(in srgb,var(--homeii-surface) 83%,transparent);
}
.card.player-design-panorama.performance-lite { --pan-overlay:var(--homeii-surface); --pan-blur:none; }
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))) {
  .card.player-design-panorama { --pan-overlay:var(--homeii-surface); }
}
.card.player-design-panorama:not(.compact-mode) .stage:has(#panoramaLayout) {
  padding:var(--pan-inset) var(--pan-gap) var(--pan-bottom)!important;
}
.card #panoramaLayout {
  display:grid!important; max-width:none!important; align-items:center; direction:ltr;
  grid-template-columns:minmax(0,1fr);
  grid-template-rows:44px minmax(0,1fr) auto auto auto var(--pan-bar);
  gap:clamp(4px,1.2cqh,14px) var(--pan-gap);
}
.card.rtl #panoramaLayout { direction:rtl; }
#panoramaLayout > :not(.panorama-dock) { grid-column:1; }
#panoramaLayout > :is(.panorama-head,.immersive-controls,.immersive-metadata,.radio-shortcuts) {
  width:100%; max-width:560px; justify-self:center; box-sizing:border-box;
}
#panoramaLayout .panorama-head { grid-row:1; display:flex; align-items:center; gap:4px; min-width:0; }
.card.compact-expanded #panoramaLayout .panorama-head { padding-inline-start:56px; }
.card.compact-expanded.player-design-panorama #compactCollapseBtn { top:var(--pan-inset)!important; inset-inline-start:var(--pan-gap)!important; inset-inline-end:auto!important; }
#panoramaLayout :is(.panorama-head button,#mobileLikeBtn,#panoramaPreview button),
#panoramaMini button {
  color:var(--homeii-surface-text); background:transparent; border:0; display:flex; align-items:center;
  justify-content:center; font:inherit; cursor:pointer; padding:0; min-width:0; min-height:44px; gap:10px;
}
#panoramaLayout .panorama-head button:not(#activePlayerChip), #panoramaMini button:not([data-panorama-page]) {
  flex:none; width:44px; height:44px; position:static!important; margin:0!important; border-radius:50%;
}
#panoramaLayout :is(.panorama-head,#mobileLikeBtn,#panoramaPreview) svg,#panoramaMini svg { width:21px; height:21px; flex:none; }
#panoramaLayout #activePlayerChip {
  position:static!important; margin-inline-end:auto!important; width:auto!important; max-width:60%!important;
  border:var(--pan-line)!important; border-radius:22px!important; padding:0 12px!important;
  gap:7px!important; background:color-mix(in srgb,var(--homeii-surface) 18%,transparent)!important;
}
#panoramaLayout #activePlayerChip:after { content:""; display:block!important; width:6px; height:6px; transform:rotate(45deg); border:solid currentColor; border-width:0 1.5px 1.5px 0; flex:none; }
#panoramaLayout #activePlayerChip #selectedPlayerTitle { font-size:15px!important; font-weight:600; }
#panoramaLayout #selectedPlayerTags { display:none!important; }
#panoramaLayout .immersive-art { grid-row:2; display:grid; }
#panoramaLayout #npArt { border-radius:21px; box-shadow:0 14px 28px -10px #0006; }
#panoramaLayout .immersive-metadata { grid-row:3; padding-inline:4px; }
#panoramaLayout #npTitle { font-size:clamp(23px,3.6cqh,34px)!important; font-weight:700!important; letter-spacing:-.025em; }
#panoramaLayout #npSub { font-size:15px!important; margin-top:4px!important; }
#panoramaLayout .immersive-controls { grid-row:4; padding-inline:2%; }
#panoramaLayout .immersive-controls .controls { justify-content:space-between!important; gap:0!important; width:100%; }
#panoramaLayout :is(#mobileShuffleBtn,#mobileRepeatBtn) { display:flex!important; justify-content:center; align-items:center; }
#panoramaLayout .controls button:not(#btnPlay) { width:44px!important; min-width:0!important; flex-shrink:1!important; }
#panoramaLayout .controls button.side-btn:not(.active) { background:none!important; box-shadow:none!important; border-color:transparent!important; }
#panoramaLayout .controls :is(#btnNext,#btnPrev) svg { width:31px!important; height:31px!important; }
#panoramaLayout .waveform-played { stroke:var(--pan-accent); }
#panoramaLayout .controls #btnPlay { width:clamp(48px,9cqh,72px)!important; height:clamp(48px,9cqh,72px)!important; min-width:0!important; }
#panoramaLayout .mobile-volume-inline { width:100%!important; box-shadow:none!important; background:none!important; border:0!important; padding-inline:4px!important; }
#panoramaLayout > .radio-shortcuts { grid-row:5; }
#panoramaLayout > .panorama-dock {
  grid-row:6; grid-column:1/-1; grid-template-columns:repeat(5,minmax(0,1fr)); height:var(--pan-bar)!important;
  border-radius:0; max-width:800px!important; color:var(--homeii-surface-text); background:transparent;
}
#panoramaLayout .panorama-dock > button {
  font-size:12px; font-weight:500; height:100%!important; min-height:0!important;
  width:100%; padding:0; gap:5px!important; color:var(--homeii-surface-muted);
}
#panoramaLayout .panorama-dock > button[aria-current] { color:var(--pan-accent); font-weight:700; }
#panoramaLayout .panorama-dock > button svg { width:22px; height:22px; }
#panoramaLayout #immersiveActionsToggle > svg {
  box-sizing:content-box; width:22px!important; height:22px!important; padding:6px 11px!important;
  border-radius:20px; border:var(--pan-line); background:color-mix(in srgb,currentColor 12%,transparent);
}
#panoramaLayout #immersiveActionsToggle[aria-expanded=false] > :nth-child(n+3),
#panoramaLayout #immersiveActionsToggle[aria-expanded=true] > :nth-child(-n+2) { display:none!important; }
#panoramaLayout #immersiveActionsToggle[aria-expanded=true] > svg { background:var(--pan-accent); color:#141418!important; }
.card.theme-light #panoramaLayout #immersiveActionsToggle[aria-expanded=true] > svg { color:white!important; }
#panoramaLayout:has(.panorama-dock .immersive-fan:not([hidden])) .immersive-controls :is(.controls,.mobile-volume-inline),
#panoramaLayout:has(.panorama-dock .immersive-fan:not([hidden])) > .radio-shortcuts { visibility:hidden; }
@container panorama (min-height:500px) {
  #panoramaLayout:has(.panorama-dock .immersive-fan:not([hidden])) .immersive-controls :is(.controls,.mobile-volume-inline),
  #panoramaLayout:has(.panorama-dock .immersive-fan:not([hidden])) > .radio-shortcuts { display:none!important; }
  #panoramaLayout:has(.panorama-dock .immersive-fan:not([hidden])) .immersive-controls { padding-bottom:228px; }
  #panoramaLayout:has(.panorama-dock .immersive-fan:not([hidden],[data-fan-style="classic"])) .immersive-controls { padding-bottom:190px; }
  #panoramaLayout .panorama-dock .immersive-fan { width:min(440px,100%); }
}
#panoramaPreview, #panoramaMini, #panoramaPreview [hidden] { display:none!important; }
#panoramaPreview {
  grid-row:1/6; height:100%; min-height:0; flex-direction:column; box-sizing:border-box; gap:12px;
  border:var(--pan-line); background:var(--pan-reflection),var(--pan-glass); border-radius:24px; padding:clamp(12px,2.4cqi,32px);
}
#panoramaLayout #panoramaPreview > button:first-child { justify-content:space-between; font-weight:700; font-size:23px; }
#panoramaLayout #panoramaPreview > button:last-child { border:var(--pan-line); border-radius:22px; }
#panoramaLayout #panoramaPreview .panorama-next { flex:1; overflow:auto; min-height:0; }
#panoramaLayout #panoramaPreview .panorama-next button { justify-content:start; width:100%; padding-block:12px; border-bottom:var(--pan-line); }
.panorama-thumb { width:52px; height:52px; display:grid; place-items:center; flex:none; background:var(--pan-glass); border-radius:11px; overflow:hidden; }
.panorama-thumb img { width:100%; height:100%; object-fit:cover; }
.panorama-copy { display:grid; text-align:start; min-width:0; gap:3px; }
.panorama-copy > * { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; text-align:inherit; }
.panorama-copy small { color:var(--homeii-surface-muted); font-size:13px; }
.card.player-design-panorama #mobileMenu.panorama-panel {
  position:absolute!important; inset:0 0 calc(var(--pan-bar) + var(--pan-bottom))!important;
  /* The edge-to-edge backdrop normally has a full viewport minimum. Keep the dock clear. */
  height:auto!important; min-height:0!important; max-height:none!important;
  width:auto!important; max-width:none!important; padding:0!important;
  background:transparent!important; backdrop-filter:none!important;
}
.card.player-design-panorama #mobileMenu.menu-backdrop.panorama-panel > .menu-sheet {
  position:relative!important; inset:auto!important; width:100%!important; height:100%!important;
  min-height:0!important; max-height:none!important; max-width:none!important; margin:0!important;
  border-radius:24px!important; background:var(--pan-reflection),var(--pan-glass)!important;
  box-shadow:inset 0 1px #ffffff14,0 14px 40px #0002!important; border:var(--pan-line)!important;
  padding-bottom:0!important; display:flex!important; flex-direction:column!important;
}
.card.player-design-panorama #mobileMenu.menu-backdrop.panorama-panel > .menu-sheet::before { opacity:.3!important; }
#mobileMenu.panorama-panel #mobileMenuBody { flex:1 1 0; min-height:0!important; height:auto!important; overflow:auto; }
#mobileMenu.panorama-panel .menu-head { min-height:56px!important; padding-inline:52px!important; }
#mobileMenu.panorama-panel .menu-head:has(#mobileMenuAuxBtn:not([hidden])) { padding-inline-end:92px!important; }
#mobileMenu.panorama-panel .menu-sheet > .screen-dock {
  position:absolute!important; inset:0 0 auto!important; margin:0!important; width:100%!important; max-width:none!important;
  min-height:56px!important; height:56px!important; display:flex!important; justify-content:space-between;
  background:none!important; border:0!important; pointer-events:none; padding:0 5px!important; box-sizing:border-box;
}
#mobileMenu.panorama-panel .screen-dock > :is([data-screen-home],[data-screen-player]),
#mobileMenu.panorama-panel .screen-dock::before { display:none!important; }
#mobileMenu.panorama-panel .screen-dock > button { width:44px; pointer-events:auto; }
#mobileMenu.panorama-panel .screen-dock > button svg { width:22px; height:22px; }
#mobileMenu.panorama-panel .screen-dock > .immersive-fan { pointer-events:auto; bottom:auto!important; top:100%; }
.card.player-design-panorama #mobileMenu.panorama-panel > .menu-sheet.has-screen-dock > .panorama-actions {
  inset:0!important; z-index:51!important; background:var(--pan-overlay)!important; -webkit-backdrop-filter:var(--pan-blur); backdrop-filter:var(--pan-blur);
  padding:4px 16px 18px!important;
}
.card.player-design-panorama #mobileMenu.panorama-panel > .menu-sheet.has-screen-dock > .panorama-actions header {
  background:transparent!important; position:relative; margin-bottom:6px; padding:6px 0; border-radius:12px;
}
.card.player-design-panorama .screen-dock > [data-screen-wheel][hidden],
.card.player-design-panorama .menu-sheet:has(> .panorama-actions:not(.panorama-queue-actions)) > :is(.menu-head,.screen-dock,#panoramaMini),
.card.player-design-panorama .panorama-actions:not(.is-editing) [data-catalogue-edit] { display:none!important; }
.card.player-design-panorama #mobileQueueActionSheet.has-screen-dock > .screen-dock {
  grid-template-columns:repeat(3,minmax(0,1fr))!important;
}
.card.player-design-panorama #mobileQueueActionSheet.has-screen-dock .media-library-back { display:none!important; }
.card.player-design-panorama #mobileQueueActionSheet .media-action-heading {
  margin-bottom:22px!important; grid-template-columns:78px minmax(0,1fr);
}
.card.player-design-panorama #mobileQueueActionSheet .media-action-heading .queue-action-title {
  font-size:clamp(18px,3cqi,22px)!important; line-height:1.28; font-weight:680;
}
.card.player-design-panorama #mobileQueueActionSheet .media-action-secondary .queue-action-item svg { color:var(--pan-accent)!important; }
.card.player-design-panorama .panorama-actions .fan-catalogue-list .fan-catalogue-category { border-bottom:0; }
#mobileMenu.panorama-panel .players-premium-grid:has(.player-choice-card) { grid-template-columns:minmax(0,1fr)!important; }
#mobileMenu.panorama-panel .player-choice-card { padding:12px!important; border-radius:18px!important; }
#mobileMenu.panorama-panel .queue-row { border-radius:14px!important; }
#mobileMenu.panorama-panel #mobileMenuBody .library-toolbar-minimal {
  grid-template-columns:minmax(0,1fr) minmax(88px,30%) 44px!important; align-items:center; gap:6px!important;
}
#mobileMenu.panorama-panel #mobileMenuBody .library-toolbar-icons { grid-column:3!important; grid-row:1; display:flex!important; padding:0; }
#mobileMenu.panorama-panel #mobileMenuBody .library-toolbar-sort { grid-row:1; }
#mobileMenu.panorama-panel #mobileMenuBody .library-toolbar-icons [data-media-layout]:not(.active) {
  display:grid!important; place-items:center; width:42px!important; height:42px!important; padding:0!important;
}
#mobileMenu.panorama-panel .library-toolbar-icons button:not([data-media-layout]),
#mobileMenu.panorama-panel .library-toolbar-icons [data-media-layout].active { display:none!important; }
#mobileMenu.panorama-panel .library-toolbar-icons .media-layout-toggle { display:flex!important; padding:0; }
#mobileMenu.panorama-panel #mobileMenuBody .media-items-list.layout-grid {
  display:grid!important; grid-template-columns:repeat(var(--pan-columns,2),minmax(0,1fr))!important; gap:10px!important;
}
#mobileMenu.panorama-panel .layout-grid[data-virtual-columns="3"] { --pan-columns:3; }
#mobileMenu.panorama-panel .layout-grid[data-virtual-columns="4"] { --pan-columns:4; }
#mobileMenu.panorama-panel .layout-grid[data-virtual-columns="5"] { --pan-columns:5; }
#mobileMenu.panorama-panel .layout-grid[data-virtual-columns="6"] { --pan-columns:6; }
#mobileMenu.panorama-panel #mobileMenuBody .layout-grid[data-homeii-virtual-total="0"] {
  grid-template-columns:repeat(auto-fill,minmax(min(121px,46%),1fr))!important; align-content:start;
}
#mobileMenu.panorama-panel #mobileMenuBody .layout-grid[data-homeii-virtual-total="0"] .media-entry.grid { min-height:0!important; }
#mobileMenu.panorama-panel #mobileMenuBody .media-entry.grid {
  min-width:0!important; padding:3px!important; background:transparent!important; box-shadow:none!important; border:0!important;
}
#mobileMenu.panorama-panel #mobileMenuBody .media-entry.grid :is(.media-more-btn,.media-play-btn) { inset-block-start:8px; }
#mobileMenu.panorama-panel #panoramaMini {
  display:flex!important; flex:none; align-items:center; border-top:var(--pan-line); padding:6px 12px;
}
#panoramaMini [data-panorama-page] { flex:1; justify-content:start; font-size:14px; }
#panoramaMini .panorama-thumb { width:40px; height:40px; }
.card.panorama-focus #panoramaLayout { grid-template-rows:44px minmax(0,1fr) auto auto auto 46px; }
.card.panorama-focus #panoramaLayout .panorama-dock { height:46px!important; background:none; border:0; }
.card.panorama-focus .panorama-dock > [data-panorama-page],.card.panorama-focus #immersiveActionsToggle span { display:none!important; }
.card.panorama-focus #immersiveActionsToggle { grid-column:3; }
@container panorama (min-width:660px) and (min-height:500px) {
  .card.player-design-panorama:not(.panorama-focus) #panoramaLayout { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .card:not(.panorama-focus) #panoramaLayout #panoramaPreview { display:flex!important; grid-column:2; }
  .card:has(#mobileMenu.panorama-panel) #panoramaPreview { visibility:hidden; }
  .card.player-design-panorama #mobileMenu.panorama-panel {
    inset:var(--pan-inset) var(--pan-gap) calc(var(--pan-bar) + var(--pan-bottom) + 1.2cqh) auto!important;
    width:calc(50% - 1.5 * var(--pan-gap))!important;
  }
  .card.player-design-panorama.rtl #mobileMenu.panorama-panel { left:var(--pan-gap)!important; right:auto!important; }
  .card #mobileMenu.panorama-panel #panoramaMini { display:none!important; }
  .card:not(.panorama-focus) #panoramaLayout .panorama-dock .immersive-fan { left:calc(50% - 25cqi); width:min(440px,46cqi); }
  .card.rtl:not(.panorama-focus) #panoramaLayout .panorama-dock .immersive-fan { left:calc(50% + 25cqi); }
}
@container panorama (min-width:600px) and (min-aspect-ratio:1/1) {
  .card.panorama-focus #panoramaLayout { grid-template-columns:repeat(2,minmax(0,1fr)); grid-template-rows:44px 1fr auto auto 1fr; }
  .card.panorama-focus #panoramaLayout .panorama-head { grid-column:1/-1; max-width:none; }
  .card.panorama-focus #panoramaLayout .immersive-art { grid-row:2/6; }
  .card.panorama-focus #panoramaLayout :is(.immersive-metadata,#mobileLikeBtn,.immersive-controls,.radio-shortcuts,.panorama-dock) { grid-column:2; }
  .card.panorama-focus #panoramaLayout .panorama-dock { grid-row:5; align-self:end; }
  .card.panorama-focus #panoramaLayout > .radio-shortcuts { grid-row:2; align-self:end; }
}
@container panorama (max-height:499px) {
  #panoramaLayout:has(.panorama-dock .immersive-fan:not([hidden])) .progress-line { visibility:hidden; }
}
@container panorama (max-height:380px) {
  #panoramaLayout:has(.panorama-dock .immersive-fan:not([hidden])) :is(.immersive-metadata,#mobileLikeBtn) { visibility:hidden; }
}
@container panorama (max-height:640px) {
  .card #panoramaLayout { --pan-bar:54px; row-gap:4px; }
  #panoramaLayout .immersive-controls > .bottom { gap:4px!important; }
  #panoramaLayout #npTitle { font-size:21px!important; }
  #panoramaLayout .panorama-dock > button { gap:2px!important; font-size:11px; }
}
@container panorama (min-width:540px) and (max-height:499px) {
  .card:not(.panorama-focus) #panoramaLayout { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .card:not(.panorama-focus) #panoramaLayout .immersive-art { grid-column:2; grid-row:1/6; }
  .card:not(.panorama-focus) #panoramaLayout .panorama-dock .immersive-fan { width:47%; left:25%; }
  .card.rtl:not(.panorama-focus) #panoramaLayout .panorama-dock .immersive-fan { left:75%; }
}

/* Keep all five navigation targets inside short landscape cards. */
@container panorama (min-width:540px) and (max-height:410px) {
  .card.player-design-panorama:not(.panorama-focus) #panoramaLayout { row-gap:0; }
  #panoramaLayout .immersive-controls > .bottom { gap:0!important; }
  #panoramaLayout .immersive-controls .progress-line {
    grid-template-columns:40px minmax(0,1fr) 40px!important; grid-template-rows:44px!important; align-items:center;
    min-height:44px!important; height:44px!important; padding:0!important;
  }
  #panoramaLayout #bigCurTime { grid-area:1/1; }
  #panoramaLayout #progressBar { grid-area:1/2; }
  #panoramaLayout #bigTotalTime { grid-area:1/3; }
  #panoramaLayout .immersive-controls .controls,
  #panoramaLayout .immersive-controls .controls button:not(#btnPlay),
  #panoramaLayout .immersive-controls .mobile-volume-inline {
    box-sizing:border-box; min-height:44px!important; height:48px!important; padding-block:0!important;
  }
  #panoramaLayout .immersive-metadata { margin:0!important; padding-block:0!important; }
  #panoramaLayout #npSub { margin-top:0!important; font-size:13px!important; }
  .card.player-design-panorama #panoramaLayout .immersive-controls .controls #btnPlay { background:var(--homeii-surface-text)!important; color:var(--homeii-surface)!important; }
}

/* Keep the track affordances and the action launcher in the same visual group. */
#panoramaLayout .panorama-track-name {
  display:flex; justify-content:center; align-items:center; min-width:0; max-width:100%; margin:auto; gap:8px;
}
#panoramaLayout .panorama-track-name #npTitle { width:auto!important; max-width:calc(100% - 46px); min-width:0; }
#panoramaLayout .panorama-track-name #mobileLikeBtn {
  position:static!important; transform:none!important; flex:0 0 38px; height:38px!important; width:38px!important;
  padding:7px!important; border-radius:50%; color:var(--homeii-surface-text); background:var(--pan-glass);
}
#panoramaLayout .panorama-track-name #mobileLikeBtn.active { color:#ff7f9e!important; background:#2b1225cc!important; }
.card.player-design-panorama #panoramaLayout .controls :is(#mobileShuffleBtn,#mobileRepeatBtn) {
  position:relative; height:42px!important; width:42px!important; border-radius:50%!important; padding:8px!important;
}
.card.player-design-panorama #panoramaLayout .controls :is(#mobileShuffleBtn,#mobileRepeatBtn).active {
  background:color-mix(in srgb,var(--ma-accent) 34%,white)!important;
  border:1px solid #fff9!important; color:#101424!important; opacity:1!important;
  box-shadow:0 3px 14px #0002!important;
}
.card.player-design-panorama #panoramaLayout .controls :is(#mobileShuffleBtn,#mobileRepeatBtn).active svg { color:inherit!important; opacity:1!important; }
.card.player-design-panorama #panoramaLayout .controls :is(#mobileShuffleBtn,#mobileRepeatBtn).active::after {
  content:""; position:absolute; inset:auto auto 3px 50%; transform:translateX(-50%); background:currentColor;
  width:4px; height:4px; border-radius:50%; box-shadow:none;
}
#panoramaLayout .panorama-dock > #immersiveActionsToggle[aria-expanded=false],
#panoramaLayout .panorama-dock:has(#immersiveActionsToggle[aria-expanded=true]) > [data-panorama-tools] { display:none!important; }
#panoramaLayout .panorama-dock > [data-panorama-tools] { grid-column:3; }
#panoramaLayout .panorama-dock > [data-panorama-tools] svg {
  padding:6px 14px!important; border-radius:18px; box-sizing:content-box;
  background:var(--pan-accent); color:var(--homeii-surface);
}
.card.panorama-focus [data-panorama-tools] span { display:none; }
.card.player-design-panorama:not(.panorama-focus) #panoramaLayout > .panorama-dock {
  box-sizing:border-box; width:min(800px,100%)!important; justify-self:center; padding:4px 6px!important;
  background:var(--pan-reflection),var(--pan-glass)!important; border:var(--pan-line); border-radius:24px;
  box-shadow:inset 0 1px #ffffff10,0 6px 22px #0002!important;
}
#panoramaLayout .panorama-dock > [data-panorama-page][aria-current] {
  background:color-mix(in srgb,var(--pan-accent) 14%,transparent); border-radius:19px;
}
.card.player-design-panorama #panoramaLayout .panorama-dock .immersive-fan { left:50%!important; width:min(440px,100%)!important; }

/* Panorama opens the existing command catalogue directly from the dock. */
.card.player-design-panorama > .panorama-actions-shade { position:absolute; inset:0; z-index:119; background:#04081252; }
.card.player-design-panorama > .panorama-actions {
  --panel-inset:max(8px,env(safe-area-inset-bottom));
  position:absolute; inset:auto auto calc(var(--pan-bar) + var(--panel-inset) + 6px) 50%;
  transform:translateX(-50%); width:min(690px,calc(100% - 16px)); height:min(448px,calc(100% - var(--pan-bar) - var(--panel-inset) - 24px));
  border:var(--pan-line); border-radius:28px; box-sizing:border-box;
  background:var(--pan-overlay)!important;
  box-shadow:0 18px 72px #0005,inset 0 1px #ffffff20; padding:0 18px 18px;
  overscroll-behavior:contain; animation:none; -webkit-backdrop-filter:var(--pan-blur); backdrop-filter:var(--pan-blur);
}
.card.player-design-panorama > .panorama-actions header { margin-bottom:0; background:none!important; position:static; }
.card.player-design-panorama > .panorama-actions .panorama-find { margin-top:10px; }
.card.player-design-panorama > .panorama-actions header + .panorama-find[hidden] { margin:0; }
.card.player-design-panorama > .panorama-actions header [data-show-wheel] {
  gap:7px; font-weight:500; font-size:13px; min-height:38px; padding:6px 12px; border:var(--pan-line); border-radius:20px;
}
.card.player-design-panorama > .panorama-actions header [data-show-wheel] svg { width:20px; height:20px; }
.card.player-design-panorama .panorama-actions:not(.is-editing) .fan-catalogue-list {
  display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,139px),1fr)); gap:6px; align-content:start;
  grid-auto-rows:max-content;
}
.card.player-design-panorama .panorama-actions .fan-catalogue-list .fan-catalogue-category {
  display:flex; gap:10px; align-items:center; margin:14px 4px 4px; font-size:13px; font-weight:650; color:var(--homeii-surface-muted);
}
.card .panorama-actions .fan-catalogue-category::after { content:""; flex:1; height:1px; background:var(--homeii-surface-border); }
.card.player-design-panorama .panorama-actions:not(.is-editing) .fan-catalogue-list article {
  border:0; border-radius:14px; min-height:48px; background:transparent; overflow:hidden;
}
.card.player-design-panorama .panorama-actions .fan-catalogue-list [hidden] { display:none!important; }
.card.player-design-panorama .panorama-actions:not(.is-editing) .fan-catalogue-list article button {
  display:flex; align-items:center; justify-content:flex-start; text-align:start; width:100%; min-width:0;
  flex-direction:row; min-height:48px; height:100%; padding:6px; gap:8px; font-weight:550; font-size:14px; border:0;
  line-height:1.25; background:transparent; color:inherit; border-radius:14px; overflow-wrap:anywhere;
}
.card.player-design-panorama .panorama-actions:not(.is-editing) .fan-catalogue-list article button:is(:hover,:focus-visible,[aria-pressed=true]) {
  background:color-mix(in srgb,var(--pan-accent) 13%,transparent);
}
.card.player-design-panorama .panorama-actions:not(.is-editing) article button svg {
  width:20px; height:20px; padding:8px; box-sizing:content-box; flex:none; border-radius:12px;
  color:color-mix(in srgb,var(--ma-accent) 38%,var(--homeii-surface-text))!important;
  background:color-mix(in srgb,var(--pan-accent) 9%,transparent);
}
.card.player-design-panorama .panorama-actions .panorama-find {
  display:flex; align-items:center; gap:8px; border:var(--pan-line); border-radius:18px;
  padding:0 12px; margin:0 0 4px; background:color-mix(in srgb,var(--homeii-surface-text) 6%,transparent);
}
.card.player-design-panorama .panorama-find:focus-within { outline:2px solid var(--pan-accent); }
.card.player-design-panorama .panorama-find svg { width:18px; height:18px; flex:none; }
.card.player-design-panorama .panorama-find input {
  width:100%; min-width:0; color:inherit; font:inherit; font-size:16px; height:42px; background:none; padding:0;
  border:0; outline:none; box-shadow:none;
}
@media (prefers-reduced-motion:no-preference) {
  .card.player-design-panorama:not(.performance-lite) > .panorama-actions { animation:homeii-panel-rise .17s ease-out; }
  @keyframes homeii-panel-rise { from { opacity:.2; transform:translate(-50%,9px); } }
}

.card.player-design-panorama .panorama-actions .panorama-find[hidden] { display:none; }
.card.player-design-panorama .panorama-actions header [data-toggle-find] { padding:9px; border:0; background:transparent; }
.card.player-design-panorama .panorama-actions header [data-toggle-find] svg { width:21px; height:21px; }
.card.player-design-panorama .panorama-actions header [data-toggle-find][aria-expanded=true] { color:var(--pan-accent); }
#mobileMenu.panorama-panel .player-choice-card > .room-action-controls:not([hidden]) {
  display:flex; flex-flow:row wrap; align-items:center; justify-content:flex-start;
  gap:6px; grid-column:1/-1; padding-block:8px 4px; border-top:var(--pan-line);
}
#mobileMenu.panorama-panel .room-action-controls .player-choice-actions { display:contents; }
#mobileMenu.panorama-panel .room-action-controls .player-choice-actions small { order:5; }
#mobileMenu.panorama-panel .player-choice-card .room-action-controls .player-front-pin {
  position:static!important; transform:none!important; order:4;
}
#mobileMenu.panorama-panel .player-choice-card .room-action-controls button {
  display:inline-flex; align-items:center; justify-content:center; gap:6px; border:0!important;
  background:var(--music-tile)!important; color:inherit; width:auto!important; min-width:40px; min-height:42px;
  padding:6px 10px; border-radius:16px; margin:0; font:500 14px/1.3 var(--homeii-font-family);
}
#mobileMenu.panorama-panel .room-action-controls button svg { color:var(--pan-accent); width:19px; height:19px; }
#mobileMenu.panorama-panel .room-action-controls button[aria-pressed=true] { color:var(--ma-accent); }
#mobileMenu.panorama-panel .player-choice-tools button[aria-expanded=true] { background:var(--music-tile)!important; }
#panoramaLayout #panoramaPreview .panorama-thumb { width:clamp(54px,7cqi,72px); height:clamp(54px,7cqi,72px); border-radius:15px; }
.card.player-design-panorama > .panorama-actions { container-type:inline-size; container-name:commands; }
.card.player-design-panorama .panorama-actions .panorama-commands {
  display:grid; grid-template-columns:minmax(177px,.95fr) minmax(0,2fr); gap:16px; align-items:start;
  padding-top:10px; min-height:0;
}
.card.player-design-panorama .panorama-sections {
  display:flex; flex-direction:column; gap:4px; border-inline-end:var(--pan-line); padding-inline-end:12px;
}
.card.player-design-panorama .panorama-sections button {
  position:relative; display:flex; flex-direction:row; justify-content:flex-start; gap:10px; min-height:49px; min-width:0;
  color:var(--homeii-surface-muted); background:transparent; border:1px solid transparent; border-radius:16px; padding:7px 10px;
  font:500 14px/1.3 var(--homeii-font-family); text-align:start; cursor:pointer; overflow-wrap:anywhere;
}
.card.player-design-panorama .panorama-sections button svg { width:20px; height:20px; flex:none; }
.card.player-design-panorama .panorama-sections button small { display:none; }
.card.player-design-panorama .panorama-sections button:hover { background:var(--pan-tile); color:inherit; }
.card.player-design-panorama .panorama-sections button[aria-pressed=true] {
  background:var(--pan-reflection),color-mix(in srgb,var(--pan-accent) 16%,transparent);
  border:var(--pan-line); box-shadow:inset 0 1px #fff2,0 4px 12px #0001; color:var(--pan-accent); font-weight:700;
}
.card.player-design-panorama .panorama-actions:not(.is-editing) .panorama-commands .fan-catalogue-list {
  grid-template-columns:repeat(2,minmax(0,1fr)); align-self:stretch; align-content:start; gap:6px; padding:0;
}
.card.player-design-panorama .panorama-actions.is-searching .panorama-sections { display:none; }
.card.player-design-panorama .panorama-actions.is-searching .panorama-commands .fan-catalogue-list { grid-column:1/-1; }
.card.player-design-panorama .panorama-actions [data-empty-actions][hidden] { display:none!important; }
.card.player-design-panorama .panorama-actions header h2 { display:flex; align-items:center; min-width:0; gap:10px; }
.card.player-design-panorama .panorama-record {
  flex:none; width:32px; height:32px; border-radius:50%; color:var(--pan-accent);
  background:radial-gradient(circle,#101016 0 5%,currentColor 6% 29%,transparent 31%),
    repeating-radial-gradient(circle,transparent 0 1.5px,#ffffff21 1.7px 2.1px),
    conic-gradient(from 24deg,#101014,#606068 14%,#15151a 24% 45%,#53545a 63%,#101014 72%);
  box-shadow:inset 0 0 0 1px #ffffff38,0 2px 8px #0003;
}
.card.player-design-panorama .panorama-actions .fan-catalogue-list article [aria-pressed=true] svg {
  color:var(--homeii-surface)!important; background:var(--pan-accent);
}
.card.player-design-panorama .panorama-actions article button[aria-pressed=true]::after {
  content:""; flex:none; width:5px; height:5px; border-radius:50%; margin-inline-start:auto; background:var(--pan-accent);
}
.card.player-design-panorama .panorama-actions .fan-catalogue-list article button > span { min-width:0; }
.card.player-design-panorama .panorama-actions :is(.fan-player-art,.fan-player-art svg) { flex:none; }
.card.player-design-panorama .panorama-actions .fan-catalogue-list .fan-player-art svg { padding:0; background:none; }
.card.player-design-panorama .panorama-actions header [data-toggle-find] { min-width:42px; }
.card.player-design-panorama .panorama-actions .fan-catalogue-category { grid-column:1/-1; }
.card.player-design-panorama > .panorama-actions { display:flex; flex-direction:column; overflow:hidden; }
.card.player-design-panorama > .panorama-actions > :is(header,.panorama-find) { flex:none; }
.card.player-design-panorama .panorama-actions .panorama-commands .fan-catalogue-list {
  min-height:0; max-height:100%; overflow:auto; overscroll-behavior:contain; scrollbar-width:thin;
}
@container commands (max-width:515px) {
  .card.player-design-panorama .panorama-actions .panorama-commands {
    grid-template-columns:minmax(0,1fr); grid-template-rows:auto minmax(0,1fr); gap:12px;
  }
  .card.player-design-panorama .panorama-actions.is-searching .panorama-commands { grid-template-rows:minmax(0,1fr); }
  .card.player-design-panorama .panorama-actions .panorama-sections {
    flex-direction:row; border:var(--pan-line); padding:3px; border-radius:18px;
    background:color-mix(in srgb,var(--homeii-surface) 22%,transparent); gap:1px;
  }
  .card.player-design-panorama .panorama-actions .panorama-sections button {
    flex:1 1 0; flex-direction:column; align-items:center; justify-content:center; gap:4px; text-align:center; min-height:56px;
    padding:5px 1px; font-size:clamp(10px,3.3cqi,12px); border-radius:15px;
  }
  .card.player-design-panorama .panorama-actions .panorama-sections button svg { width:19px; height:19px; }
  .card.player-design-panorama .panorama-actions .panorama-sections button span { display:none; }
  .card.player-design-panorama .panorama-actions .panorama-sections button small { display:block; font:inherit; }
  .card.player-design-panorama .panorama-actions header { gap:4px; }
  .card.player-design-panorama .panorama-actions header h2 { font-size:16px!important; gap:6px; }
  .card.player-design-panorama .panorama-actions header [data-show-wheel] { font-size:12px; padding:5px 8px; }
  .card.player-design-panorama .panorama-actions header [data-show-wheel] svg { display:none; }
}
@container commands (max-width:294px) {
  .card.player-design-panorama .panorama-actions .panorama-record { display:none; }
  .card.player-design-panorama .panorama-actions:not(.is-editing) .panorama-commands .fan-catalogue-list { grid-template-columns:1fr; }
}
/* Use the same anchored sheet for every category, including empty searches. */
.card.player-design-panorama > .panorama-actions .panorama-commands { flex:1 1 0; grid-auto-rows:minmax(0,1fr); }
.card.player-design-panorama > .panorama-actions .panorama-sections { max-height:100%; overflow:auto; overscroll-behavior:contain; }
@container panorama (max-width:380px) {
  .card.player-design-panorama > .panorama-actions { padding-inline:8px; }
  .card.player-design-panorama .panorama-actions .panorama-sections button small { letter-spacing:-.02em; }
}
.card.player-design-panorama .panorama-actions .panorama-find input:focus-visible { outline:none!important; }
.card.player-design-panorama .panorama-actions .panorama-find > svg { display:none; }
@media (prefers-reduced-motion:no-preference) {
  .card.player-design-panorama:not(.performance-lite) .panorama-sections button { transition:background-color .16s,color .16s,border-color .16s; }
  .card.player-design-panorama:not(.performance-lite) .panorama-sections [aria-pressed=true] svg,
  .card.player-design-panorama:not(.performance-lite) .panorama-actions:not(.is-searching) .panorama-commands article:not([hidden]) {
    animation:panorama-reveal .17s ease-out;
  }
  @keyframes panorama-reveal { from { opacity:.35; transform:translateY(4px); } }
}
/* Pinned commands share the same action handlers and never resize the sheet. */
.card.player-design-panorama > .panorama-actions header [data-edit-pins] {
  display:grid; place-items:center; min-width:42px; min-height:42px; padding:8px; border:0; border-radius:14px; background:transparent;
}
.card.player-design-panorama > .panorama-actions header [data-edit-pins] svg { width:20px; height:20px; }
.card.player-design-panorama > .panorama-actions header [data-edit-pins][aria-pressed=true] { background:var(--pan-tile); color:var(--pan-accent); }
.card.player-design-panorama .panorama-actions.editing-pins :is([data-show-edge],[data-show-wheel]),
.card.player-design-panorama .panorama-pins:is([hidden],:empty) { display:none!important; }
.card.player-design-panorama .panorama-actions.editing-pins article button:disabled { opacity:.42; }
.card.player-design-panorama .panorama-pins { display:flex; flex:none; gap:6px; padding:6px 0 10px; border-bottom:var(--pan-line); }
.card.player-design-panorama .panorama-pins button {
  flex:1 1 0; max-width:50%; min-width:0; min-height:44px; display:flex; align-items:center; justify-content:center;
  color:inherit; border:var(--pan-line); border-radius:15px; background:var(--pan-reflection),var(--pan-tile);
  font:550 13px/1.2 var(--homeii-font-family); padding:6px; gap:6px; cursor:pointer;
}
.card.player-design-panorama .panorama-pins button span { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.card.player-design-panorama .panorama-pins button svg { width:20px; height:20px; flex:none; color:var(--pan-accent); }
.card.player-design-panorama .panorama-pins button:is(:hover,:focus-visible,[aria-pressed=true]) {
  background:color-mix(in srgb,var(--pan-accent) 22%,transparent); border-color:var(--pan-accent);
}
.card.player-design-panorama > .panorama-actions button[data-feedback] { position:relative; }
.card.player-design-panorama > .panorama-actions button[data-feedback]::before {
  content:"✓"; position:absolute; inset-block-start:1px; inset-inline-end:2px; display:grid; place-items:center;
  background:var(--pan-accent); color:var(--homeii-surface); width:16px; height:16px; border-radius:50%; font:bold 12px/1 sans-serif;
}
.card.player-design-panorama > .panorama-actions button[data-feedback=error]::before { content:"!"; background:#ffc0b7; color:#450d08; }
.card.player-design-panorama > .panorama-actions button[data-feedback=pending]::before { content:"…"; }
@container commands (max-width:420px) {
  .card.player-design-panorama .panorama-actions header .panorama-record { display:none; }
  .card.player-design-panorama .panorama-actions header [data-show-wheel] { font-size:0; gap:0; padding:8px; min-width:40px; }
  .card.player-design-panorama .panorama-actions header [data-show-wheel] svg { display:block; }
  .card.player-design-panorama .panorama-pins button { flex-direction:column; gap:3px; font-size:11px; }
  .card.player-design-panorama .panorama-pins button span {
    max-width:100%; white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow-wrap:anywhere;
  }
}
.card.player-design-panorama #mobileMenu .panorama-common {
  display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr)); align-items:start; gap:14px;
  background:var(--pan-reflection),var(--pan-tile); border:var(--pan-line); border-radius:18px; padding:14px;
}
.card.player-design-panorama #mobileMenu .panorama-common .settings-group { min-width:0; margin:0; padding:0; border:0; background:none; }
.card.player-design-panorama #mobileMenu.panorama-panel :is(.settings-accordion-summary,.ma-feature-row,.action-tile,.smart-hub-grid button) > svg {
  width:21px; height:21px; flex:none; color:var(--pan-accent);
}
@media (prefers-reduced-motion:no-preference) {
  .card.player-design-panorama:not(.performance-lite) :is(.panorama-actions button,.settings-accordion-summary,.ma-feature-row,.action-tile,.smart-hub-grid button) {
    transition:background-color .16s,color .16s,border-color .16s;
  }
}
@media (prefers-reduced-transparency:reduce) {
  .card.player-design-panorama { --pan-blur:none; --pan-overlay:var(--homeii-surface); }
}
/* Keep the player stationary when navigating a room or opening track actions. */
.card.player-design-panorama #mobileMenu.panorama-panel .menu-sheet #mobileMenuBody.sheet-group {
  display:block!important; flex:1 1 0!important; padding-bottom:16px!important; overflow-y:auto!important;
}
.card.player-design-panorama #mobileMenu.panorama-panel .menu-sheet #mobileMenuBody.sheet-group .players-premium-grid {
  grid-template-columns:minmax(0,1fr)!important; gap:10px!important;
}
.card.player-design-panorama #mobileMenu.panorama-panel #mobileMenuBody .group-player-card {
  grid-template-columns:minmax(0,1fr) auto;
  grid-template-rows:auto auto; align-items:center; padding:12px!important;
}
.card.player-design-panorama #mobileMenu.panorama-panel #mobileMenuBody .group-player-card .group-player-row { min-height:64px; grid-column:1; }
.card.player-design-panorama #mobileMenu.panorama-panel #mobileMenuBody .group-quick-connect {
  grid-row:1; grid-column:2; padding:6px 10px; min-width:42px; width:auto!important;
}
.card.player-design-panorama #mobileMenu.panorama-panel #mobileMenuBody .group-player-card > :is(.player-volume-row,.player-volume-unavailable) {
  grid-column:1/-1; grid-row:2;
}
@container (max-width:480px) {
  .card.player-design-panorama #mobileMenu.panorama-panel #mobileMenuBody .group-player-card:has(.group-quick-connect) {
    grid-template-rows:auto auto auto;
  }
  .card.player-design-panorama #mobileMenu.panorama-panel #mobileMenuBody .group-quick-connect { grid-column:1/-1; grid-row:2; }
  .card.player-design-panorama #mobileMenu.panorama-panel #mobileMenuBody .group-player-card:has(.group-quick-connect) > :is(.player-volume-row,.player-volume-unavailable) { grid-row:3; }
}
.card.player-design-panorama #mobileMenu.panorama-panel:not(.library-fullscreen-open) #mobileMenuBody .player-choice-card:not(.selected),
.card.player-design-panorama #mobileMenu.panorama-panel #mobileMenuBody .group-player-card:not(.checked) {
  border:1px solid transparent!important; border-bottom-color:var(--homeii-surface-border)!important;
  border-radius:0!important; background:transparent!important; box-shadow:none!important;
}
.card.player-design-panorama #mobileMenu.panorama-panel #mobileMenuBody :is(.player-choice-card.selected,.group-player-card.checked) {
  border:1px solid color-mix(in srgb,var(--pan-accent) 23%,transparent)!important;
  background:color-mix(in srgb,var(--pan-accent) 11%,transparent)!important; box-shadow:none!important;
}
.card.player-design-panorama #mobileMenu .menu-sheet.has-screen-dock #mobileMenuBody.sheet-group .group-actions:has(button:only-child:disabled) {
  display:none!important;
}
.card.player-design-panorama #mobileMenu.panorama-panel .menu-sheet.has-screen-dock #mobileMenuBody.sheet-group .group-actions:has(button:enabled) {
  background:color-mix(in srgb,var(--homeii-surface) 92%,transparent)!important;
  padding:5px!important; border-radius:28px; box-shadow:0 6px 20px #0002!important;
}
.card.player-design-panorama #mobileMenu.panorama-panel .menu-head { background:none!important; }
.card.player-design-panorama #mobileMenu.panorama-panel .menu-head svg { color:var(--pan-accent)!important; }
.card.player-design-panorama #mobileQueueActionModal:has(.media-action-layout) {
  background:rgba(8,10,18,.27)!important; -webkit-backdrop-filter:var(--pan-blur)!important; backdrop-filter:var(--pan-blur)!important; align-items:center!important; justify-content:center!important;
}
.card.player-design-panorama #mobileQueueActionModal #mobileQueueActionSheet.has-screen-dock:has(.media-action-layout) {
  container-type:inline-size; width:min(690px,calc(100% - 18px))!important; max-width:690px!important; height:auto!important;
  max-height:calc(100% - 24px)!important; margin:auto!important; border:var(--pan-line)!important;
  border-radius:26px!important; padding:0!important; overflow:hidden!important;
  background:var(--pan-overlay)!important; box-shadow:0 18px 68px #0004,inset 0 1px #ffffff20!important;
}
.card.player-design-panorama #mobileQueueActionModal #mobileQueueActionSheet.has-screen-dock > .media-action-layout {
  height:auto!important; max-height:none!important; flex:1 1 auto!important; min-height:0!important;
  padding:18px!important; overflow-y:auto!important; overscroll-behavior:contain;
}
.card.player-design-panorama #mobileQueueActionSheet .media-action-layout .media-library-back { margin-block:0!important; min-height:36px; }
.card.player-design-panorama #mobileQueueActionSheet .media-action-choices .queue-action-item:not([data-media-popup="play"]) {
  background:none!important; font-weight:500; padding-inline:4px!important;
}
.card.player-design-panorama #mobileQueueActionSheet .media-action-layout.with-labels .media-action-choices .queue-action-item { min-height:52px!important; }
.card.player-design-panorama #mobileQueueActionSheet .media-action-choices .queue-action-item:not([data-media-popup="play"]):is(:focus-visible,:hover) { background:var(--music-tile)!important; }
.card.player-design-panorama #mobileQueueActionSheet .media-action-layout.with-labels .media-action-choices { grid-template-columns:repeat(auto-fit,minmax(min(100%,178px),1fr)); }
.card.player-design-panorama #mobileQueueActionSheet .media-action-layout.with-labels .media-action-secondary { margin-block:6px 0; }
.card.player-design-panorama #mobileQueueActionSheet .media-action-secondary p { margin:0; }
.card.player-design-panorama #mobileQueueActionSheet.has-screen-dock > .screen-dock { background:none!important; border-radius:0!important; }
.card.player-design-panorama #mobileQueueActionSheet.has-screen-dock:has(.fan-catalogue) { height:min(620px,calc(100% - 24px))!important; }
@container panorama (max-width:440px) {
  .card.player-design-panorama #mobileQueueActionSheet .media-action-layout.with-labels .media-action-choices { grid-template-columns:repeat(2,minmax(0,1fr)); }
}${panoramaMenuStyles}


/* Beyond mirrors Flow buttons from the shadow tree. Keep targets and the wheel
   mounted, removing only the internal navigation surfaces and their grid space. */
${embeddedPanorama} {
  --pan-bar:0px;
}
${embeddedPanorama}:not(.panorama-focus) #panoramaLayout {
  --pan-bar:0px;
  grid-template-rows:44px minmax(0,1fr) auto auto auto;
}
${embeddedPanorama} #panoramaLayout > .panorama-dock {
  position:absolute; inset:auto 0 0; height:0!important; min-height:0!important; padding:0!important; margin:auto;
  background:none!important; border:0!important; box-shadow:none!important; overflow:visible!important;
}
${embeddedPanorama}
  :is(#mobileMenu,#mobileQueueActionModal) .has-screen-dock > .screen-dock { display:none!important; }
${embeddedPanorama}
  :is(#mobileMenu,#mobileQueueActionModal) .has-screen-dock > .screen-all-actions { bottom:0!important; }
/* These overlays have no matching Beyond controls. Keep their back and actions
   available in the header without adding another bottom bar. */
${embeddedPanorama} :is(#lyricsBackdrop .lyrics-sheet,#controlRoomBackdrop .control-room-shell,#historyDrawer.history-drawer).has-screen-dock > .screen-dock {
  position:absolute!important; inset:0 0 auto!important; display:flex!important; justify-content:space-between;
  min-height:0!important; height:54px!important; padding:5px!important; background:none!important;
  border:0!important; box-shadow:none!important; pointer-events:none;
}
${embeddedPanorama} :is(#lyricsBackdrop .lyrics-sheet,#controlRoomBackdrop .control-room-shell,#historyDrawer.history-drawer).has-screen-dock > .screen-dock::before,
${embeddedPanorama} :is(#lyricsBackdrop .lyrics-sheet,#controlRoomBackdrop .control-room-shell,#historyDrawer.history-drawer).has-screen-dock:has(> .panorama-actions) > .screen-dock,
${embeddedPanorama} #controlRoomBackdrop .has-screen-dock #controlRoomCloseBtn { display:none!important; }
${embeddedPanorama} :is(#lyricsBackdrop .lyrics-sheet,#controlRoomBackdrop .control-room-shell,#historyDrawer.history-drawer).has-screen-dock > .panorama-actions { inset:0!important; }
${embeddedPanorama} :is(#lyricsBackdrop .lyrics-sheet,#controlRoomBackdrop .control-room-shell,#historyDrawer.history-drawer).has-screen-dock > .screen-dock > :is([data-screen-back],[data-screen-wheel]):not([hidden]) {
  display:grid!important; width:44px; pointer-events:auto;
}

`;
