export const panoramaStyles = `
.card.player-design-panorama {
  container-name:panorama;
  --pan-gap:clamp(10px,2.4cqi,26px);
  --pan-bar:66px;
  --pan-inset:max(10px,env(safe-area-inset-top,0px));
  --pan-bottom:max(6px,env(safe-area-inset-bottom,0px));
  --pan-glass:rgba(15,15,20,.48);
  --pan-accent:color-mix(in srgb,var(--ma-accent) 42%,var(--homeii-surface-text));
  --pan-line:1px solid var(--homeii-surface-border);
}
.card.player-design-panorama.theme-light { --pan-glass:rgba(250,250,253,.68); }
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
  gap:7px!important; background:color-mix(in srgb,var(--homeii-surface-solid) 18%,transparent)!important;
}
#panoramaLayout #activePlayerChip:after { content:""; display:block!important; width:6px; height:6px; transform:rotate(45deg); border:solid currentColor; border-width:0 1.5px 1.5px 0; flex:none; }
#panoramaLayout #activePlayerChip #selectedPlayerTitle { font-size:15px!important; font-weight:600; }
#panoramaLayout #selectedPlayerTags { display:none!important; }
#panoramaLayout .immersive-art { grid-row:2; display:grid; }
#panoramaLayout #npArt { border-radius:21px; box-shadow:0 14px 28px -10px #0006; }
#panoramaLayout .immersive-metadata { grid-row:3; padding-inline:42px; }
#panoramaLayout #npTitle { font-size:clamp(23px,3.6cqh,34px)!important; font-weight:700!important; letter-spacing:-.025em; }
#panoramaLayout #npSub { font-size:15px!important; margin-top:4px!important; }
#panoramaLayout #mobileLikeBtn { grid-row:3; justify-self:end; width:44px; z-index:1; }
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
  border:var(--pan-line); background:var(--pan-glass); border-radius:24px; padding:clamp(12px,2.4cqi,32px);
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
  height:auto!important; width:auto!important; max-width:none!important; padding:0!important;
  background:transparent!important; backdrop-filter:none!important;
}
.card.player-design-panorama #mobileMenu.menu-backdrop.panorama-panel > .menu-sheet {
  position:relative!important; inset:auto!important; width:100%!important; height:100%!important;
  min-height:0!important; max-height:none!important; max-width:none!important; margin:0!important;
  border-radius:20px!important; background:var(--pan-glass)!important;
  padding-bottom:0!important; display:flex!important; flex-direction:column!important;
}
.card.player-design-panorama #mobileMenu.menu-backdrop.panorama-panel > .menu-sheet::before { opacity:.45!important; }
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
#mobileMenu.panorama-panel .screen-all-actions { inset:56px 0 0!important; }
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
@container panorama (min-width:600px) and (max-height:499px) {
  .card:not(.panorama-focus) #panoramaLayout { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .card:not(.panorama-focus) #panoramaLayout .immersive-art { grid-column:2; grid-row:1/6; }
  .card:not(.panorama-focus) #panoramaLayout .panorama-dock .immersive-fan { width:47%; left:25%; }
  .card.rtl:not(.panorama-focus) #panoramaLayout .panorama-dock .immersive-fan { left:75%; }
}
`;
