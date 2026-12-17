// Shared surfaces for music browsing, queue and grouped playback.
export const musicControlsStyles = `
.card {
  --music-tint:color-mix(in srgb,var(--ma-accent) 43%,var(--homeii-surface-text));
  --music-tile:color-mix(in srgb,var(--homeii-surface-text) 7%,transparent);
  --music-play:color-mix(in srgb,var(--ma-accent) 38%,white);
}
.card #mobileMenu #mobileMenuBody [data-saved-speaker-groups][hidden],
.card #mobileMenu #mobileMenuBody .playlist-editor[hidden],
.card #mobileMenu #mobileMenuBody .playlist-editor summary[hidden] { display:none!important; }

/* The queue virtualizer advances by 104px per track, including the gap. */
.card #mobileMenu #mobileMenuBody .queue-list { gap:8px!important; padding-inline:0!important; }
.card #mobileMenu #mobileMenuBody .queue-row:has(.queue-drag-handle) {
  --cover:clamp(54px,12cqi,70px);
  grid-template-columns:30px var(--cover) minmax(0,1fr) 40px!important;
  grid-template-areas:"idx thumb meta actions" "inline inline inline inline"!important;
  grid-template-rows:1fr auto!important;
  box-sizing:border-box; padding:8px 6px!important; align-items:center; column-gap:9px!important;
  min-height:96px!important; margin:0!important; border:1px solid transparent!important;
  border-radius:18px!important; background:transparent!important; box-shadow:none!important;
}
.card #mobileMenu #mobileMenuBody .queue-row:has(.queue-drag-handle):not(.expanded) { height:96px!important; }
.card #mobileMenu #mobileMenuBody .queue-row.expanded:has(.queue-inline-actions) {
  min-height:calc(var(--cover) + 84px)!important; height:auto!important;
  grid-template-rows:var(--cover) minmax(56px,auto)!important; row-gap:8px!important;
}
.card #mobileMenu #mobileMenuBody .queue-row.expanded .queue-inline-actions {
  background:transparent!important; border:0!important; margin:0!important;
}
.card #mobileMenu #mobileMenuBody .queue-row:has(.queue-drag-handle):is(.active,.expanded,:focus-within) {
  background:color-mix(in srgb,var(--music-tint) 12%,transparent)!important;
  border-color:color-mix(in srgb,var(--music-tint) 18%,transparent)!important;
}
.card #mobileMenu #mobileMenuBody .queue-row > .menu-thumb {
  width:var(--cover)!important; height:var(--cover)!important; min-width:var(--cover)!important;
  max-height:none!important; max-width:none!important; border-radius:13px!important; overflow:hidden;
}
.card #mobileMenu #mobileMenuBody .queue-row .queue-index.queue-drag-handle {
  width:30px!important; min-width:30px!important; height:48px!important; min-height:48px!important;
  background:none!important; color:var(--homeii-surface-muted)!important; border:none!important;
  padding:0!important; margin:0!important; box-shadow:none!important; opacity:.8; touch-action:none;
}
.card #mobileMenu #mobileMenuBody .queue-row .queue-drag-handle svg { width:17px!important; height:17px!important; }
.card #mobileMenu #mobileMenuBody .queue-row .queue-meta { grid-area:meta; text-align:start; min-width:0; padding-inline:3px; }
.card #mobileMenu #mobileMenuBody .queue-meta :is(.queue-title,.queue-sub) {
  text-shadow:none!important; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; line-height:1.45;
}
.card.rtl #mobileMenu #mobileMenuBody .queue-title { text-align:right; }
.card:not(.rtl) #mobileMenu #mobileMenuBody .queue-title { text-align:left; }
.card #mobileMenu #mobileMenuBody .queue-row.active .queue-origin { color:var(--music-tint); }
.card #mobileMenu #mobileMenuBody .queue-row .queue-more-btn {
  width:40px; padding:0!important; min-width:0; background:none!important; border-color:transparent!important; box-shadow:none!important;
}
.card #mobileMenu #mobileMenuBody .queue-page-head { gap:6px; padding:0 2px!important; margin:0 0 6px!important; }
.card #mobileMenu #mobileMenuBody .queue-page-count {
  background:none!important; border:0!important; color:var(--homeii-surface-muted)!important; gap:5px; padding-inline:6px;
}
.card #mobileMenu #mobileMenuBody .queue-page-count strong { color:var(--homeii-surface-text)!important; }
.card #mobileMenu #mobileMenuBody .queue-page-head-actions { gap:6px; }
.card #mobileMenu #mobileMenuBody .queue-head-transfer-btn { border-radius:50%!important; background:var(--music-tile)!important; color:inherit!important; }
.card #mobileMenu #mobileMenuBody .queue-head-transfer-btn:has(span) { border-radius:24px!important; }
.card #mobileMenu #mobileMenuBody .queue-save-toggle[aria-expanded=true] { color:var(--music-tint)!important; }
@media (hover:hover) {
  .card #mobileMenu #mobileMenuBody .queue-row:not(.active):hover { background:var(--music-tile)!important; }
  .card #mobileMenu #mobileMenuBody .queue-row .queue-drag-handle:hover { color:var(--music-tint)!important; opacity:1; }
}
@container (max-width:480px) {
  .card #mobileMenu #mobileMenuBody .queue-row:has(.queue-drag-handle) {
    column-gap:5px!important; grid-template-columns:28px var(--cover) minmax(0,1fr) 36px!important; padding-inline:1px!important;
  }
  .card #mobileMenu #mobileMenuBody .queue-head-transfer-label { display:none; }
}

/* Search has one control boundary. Keep keyboard focus on the field or button in use. */
.card #mobileMenu #mobileMenuBody .media-home-shell .media-search-zone {
  background:transparent!important; box-shadow:none!important; border:0!important; padding:3px 0 10px!important;
  margin:0!important; border-radius:0!important; backdrop-filter:none!important; position:relative!important;
}
.card #mobileMenu #mobileMenuBody .media-home-shell .media-search-shell {
  width:100%; box-sizing:border-box; min-height:50px!important; border-radius:26px!important;
  padding:4px 7px!important; display:flex!important; flex-flow:row nowrap; align-items:center; gap:4px!important;
  color:var(--homeii-surface-text); background:color-mix(in srgb,var(--homeii-surface) 70%,transparent)!important;
  box-shadow:0 4px 12px #0001!important; border:1px solid var(--homeii-surface-border)!important;
}
.card #mobileMenu #mobileMenuBody .media-search-shell:has(input:focus) {
  border-color:var(--music-tint)!important; box-shadow:0 0 0 2px color-mix(in srgb,var(--music-tint) 19%,transparent)!important;
}
.card #mobileMenu #mobileMenuBody .media-search-shell > span:first-child { display:grid; place-items:center; width:33px; flex:none; }
.card #mobileMenu #mobileMenuBody #mobileMediaSearchInput {
  border:0!important; min-width:0!important; flex:1; padding:0 3px!important; background:none!important; box-shadow:none!important;
  outline:0!important; font:500 16px/1.35 var(--homeii-font-family)!important; height:40px!important; min-height:0!important; color:inherit!important;
}
.card #mobileMediaSearchInput::-webkit-search-cancel-button { display:none; }
.card #mobileMenu #mobileMenuBody .media-search-shell :is(#mobileVoiceSearchBtn,#mobileMediaSearchClear) {
  position:static!important; transform:none!important; height:40px!important; min-height:40px!important; min-width:40px!important;
  width:40px!important; flex:0 0 40px; align-items:center; justify-content:center; border-radius:50%!important;
  border:none!important; background:none!important; padding:0!important; box-shadow:none!important; color:inherit!important; margin:0!important;
}
.card #mobileMenu #mobileMenuBody .media-search-shell #mobileMediaSearchClear.visible { display:flex!important; }
.card #mobileMenu #mobileMenuBody .media-search-shell #mobileVoiceSearchBtn:not(.unsupported) { display:flex; background:var(--music-tile)!important; order:2; }
.card #mobileMenu #mobileMenuBody .media-search-shell #mobileVoiceSearchBtn:is(.active,.listening,[aria-pressed=true]) { color:#181b24!important; background:var(--music-play)!important; }
.card #mobileMenu #mobileMenuBody .media-search-shell svg { width:20px!important; height:20px!important; }
.card #mobileMenu #mobileMenuBody .search-recovery {
  background:var(--music-tile); border-radius:18px; display:flex; align-items:center; padding:10px 14px; gap:10px; margin:12px 0;
}
.card #mobileMenu #mobileMenuBody .search-recovery .notice {
  background:none!important; padding:0!important; text-align:start; margin:0; font-size:14px; line-height:1.45; border:0!important;
}
.card #mobileMenu #mobileMenuBody .search-recovery button { flex:none; color:var(--music-tint); border:0; border-radius:14px; }
.card #mobileMenu #mobileMenuBody .library-toolbar-minimal :is(input,select):focus-visible { outline:0!important; }
.card #mobileMenu #mobileMenuBody .library-toolbar-minimal :is(.library-toolbar-sort,.library-toolbar-icons,.library-toolbar-search-inline):focus-within {
  outline:1px solid var(--music-tint); outline-offset:-1px;
}
@supports (appearance:base-select) {
  .card #mobileMenu #mobileMenuBody #mobileLibrarySortSelect,
  .card #mobileMenu #mobileMenuBody #mobileLibrarySortSelect::picker(select) { appearance:base-select; }
  .card #mobileMenu #mobileMenuBody #mobileLibrarySortSelect::picker(select) {
    background:var(--homeii-surface); color:var(--homeii-surface-text); padding:6px;
    border:1px solid var(--homeii-surface-border); border-radius:18px; box-shadow:0 10px 30px #0003; min-width:156px; margin-block:6px;
  }
  .card #mobileMenu #mobileMenuBody #mobileLibrarySortSelect option {
    background:none; color:inherit; min-height:42px; border-radius:12px; padding:6px 10px;
    font:500 14px/1.4 var(--homeii-font-family);
  }
  .card #mobileMenu #mobileMenuBody #mobileLibrarySortSelect option:is(:checked,:hover,:focus-visible) { background:var(--music-tile); color:var(--music-tint); }
}

/* One media sheet, including provider actions. Only playback is primary. */
.card #mobileQueueActionSheet .media-action-layout {
  --content-width:750px; padding:clamp(14px,3cqi,30px)!important; box-sizing:border-box;
}
.card #mobileQueueActionSheet .media-action-layout > :is(.media-action-heading,.media-action-choices,.media-action-secondary,.media-library-back,.queue-move-control) {
  max-width:var(--content-width)!important; width:100%!important; box-sizing:border-box; margin-inline:auto!important;
}
.card #mobileQueueActionSheet .media-action-heading {
  grid-template-columns:clamp(64px,11cqi,92px) minmax(0,1fr) auto; align-items:center; gap:17px; margin-block:0 10px;
}
.card #mobileQueueActionSheet .media-action-art { height:auto!important; width:100%!important; aspect-ratio:1; border-radius:19px; }
.card #mobileQueueActionSheet .media-library-back { display:flex; border:0; background:none; align-items:center; padding-inline:0; gap:6px; color:var(--homeii-surface-muted); }
.card #mobileQueueActionSheet .media-action-layout .media-action-choices {
  display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,184px),1fr)); gap:8px;
  margin-block:14px; align-items:stretch;
}
.card #mobileQueueActionSheet .media-action-layout.icons-only .media-action-choices { grid-template-columns:repeat(auto-fit,minmax(50px,1fr)); }
.card #mobileQueueActionSheet .media-action-layout .media-action-choices :is(.provider-media-actions,.media-action-grid) { display:contents!important; }
.card #mobileQueueActionSheet .media-action-choices [data-provider-result] { grid-column:1/-1; }
.card #mobileQueueActionSheet .media-action-choices [data-provider-result]:empty { display:none!important; }
.card #mobileQueueActionSheet .media-action-layout.with-labels .media-action-choices .queue-action-item {
  flex-direction:row!important; text-align:start; gap:10px; justify-content:flex-start;
  min-height:58px!important; padding:12px!important; font-size:14px; line-height:1.3;
  background:var(--music-tile)!important; border:0!important; border-radius:16px!important; color:var(--homeii-surface-text)!important;
}
.card #mobileQueueActionSheet .media-action-layout .media-action-choices .queue-action-item svg { color:var(--music-tint)!important; width:22px; height:22px; }
.card #mobileQueueActionSheet .media-action-layout.with-labels .media-action-choices [data-media-popup="play"].queue-action-item {
  color:#131825!important; background:var(--music-play)!important; font-weight:700;
}
.card #mobileQueueActionSheet .media-action-layout .media-action-choices [data-media-popup="play"].queue-action-item svg { color:inherit!important; }
.card #mobileQueueActionSheet .media-action-layout.with-labels .media-action-secondary .queue-action-item {
  min-height:52px!important; background:none!important; flex-direction:row; border:0; padding:8px 0; text-align:start;
  color:var(--homeii-surface-muted); justify-content:flex-start;
}
.card #mobileQueueActionSheet .media-action-secondary { margin-top:18px; padding-top:12px; }
@container (max-width:440px) {
  .card #mobileQueueActionSheet .media-action-layout.with-labels .media-action-choices { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .card #mobileQueueActionSheet .media-action-layout.with-labels .media-action-choices .queue-action-item { gap:7px; padding:8px!important; font-size:13px; }
}

/* Reuse identical touch targets, contrast and spacing for speaker selection and grouping. */
.card #mobileMenu #mobileMenuBody .player-choice-summary {
  display:flex!important; align-items:center; justify-content:center; flex-wrap:wrap; gap:8px 10px;
  width:100%!important; padding:0; margin:0 auto 12px!important; box-sizing:border-box;
}
.card #mobileMenu #mobileMenuBody .player-choice-summary :is(.phone-shortcut,.player-this-device-cta) {
  display:inline-flex; width:auto; min-width:0; max-width:100%; align-items:center; gap:8px; justify-content:center;
  border-radius:22px!important; padding:0 13px!important; min-height:44px!important; margin:0!important;
  border:1px solid var(--homeii-surface-border); background:var(--music-tile)!important;
  font-size:14px!important; color:var(--homeii-surface-text); font-weight:500;
}
.card #mobileMenu #mobileMenuBody .player-choice-summary svg { width:19px!important; height:19px!important; color:var(--music-tint); }
.card #mobileMenu #mobileMenuBody .group-setup-intro { margin:0 auto 10px!important; text-align:center; padding:0!important; }
.card #mobileMenu #mobileMenuBody .group-setup-intro p { margin:4px auto; line-height:1.35; }
.card #mobileMenu #mobileMenuBody .group-setup-intro h3 { display:none; }
.card #mobileMenu #mobileMenuBody :is(.saved-speaker-group-shortcuts,.saved-speaker-groups) {
  width:min(100%,820px); margin:6px auto 12px!important; padding:0 12px!important; border:0; background:none;
  box-sizing:border-box;
}
.card #mobileMenu #mobileMenuBody [data-saved-speaker-group-status]:empty { display:none; }
.card #mobileMenu #mobileMenuBody .saved-speaker-groups summary {
  list-style:none; display:flex; align-items:center; justify-content:center; gap:10px; min-height:42px;
  border-radius:23px; padding:0 16px; width:fit-content; margin:0 auto; cursor:pointer;
  background:var(--music-tile); font-size:14px; font-weight:500;
}
.card #mobileMenu #mobileMenuBody .saved-speaker-groups summary::-webkit-details-marker { display:none; }
.card #mobileMenu #mobileMenuBody .saved-speaker-groups summary::after {
  content:""; width:7px; height:7px; border:solid currentColor; border-width:0 1.6px 1.6px 0; transform:rotate(45deg);
}
.card #mobileMenu #mobileMenuBody .saved-speaker-groups[open] summary::after { transform:rotate(225deg); }
.card #mobileMenu #mobileMenuBody .players-premium-grid:has(.group-player-card) {
  width:min(100%,1180px); margin:0 auto!important; align-items:stretch; gap:12px;
  grid-template-columns:repeat(auto-fit,minmax(min(100%,308px),1fr))!important;
}
.card #mobileMenu #mobileMenuBody .group-player-card {
  display:grid!important; grid-template-columns:minmax(0,1fr); grid-template-rows:minmax(82px,1fr) auto auto;
  gap:8px; box-sizing:border-box; padding:14px!important; border-radius:22px!important;
}
.card #mobileMenu #mobileMenuBody .group-player-card .group-player-row { align-self:start; width:100%; padding:0; margin:0; }
.card #mobileMenu #mobileMenuBody .group-player-card .player-premium-head {
  grid-template-columns:28px 58px minmax(0,1fr)!important; gap:10px!important; align-items:center;
}
.card #mobileMenu #mobileMenuBody .group-player-card .group-player-row.player-premium-head {
  display:grid!important; padding:0!important; box-sizing:border-box;
}
.card #mobileMenu #mobileMenuBody .group-player-card .group-player-toggle { position:static!important; }
.card #mobileMenu #mobileMenuBody .group-player-card .player-premium-art { width:58px!important; height:58px!important; }
.card #mobileMenu #mobileMenuBody .group-player-card .player-premium-name { font-size:17px!important; }
.card #mobileMenu #mobileMenuBody .group-player-card .group-player-status { border:0; padding:0; background:none; color:var(--homeii-surface-muted); }
.card #mobileMenu #mobileMenuBody .group-player-card.checked .group-player-status { color:var(--music-tint); }
.card #mobileMenu #mobileMenuBody .group-quick-connect {
  grid-row:2; min-height:42px; margin:0; background:var(--music-tile)!important; border-radius:16px!important;
}
.card #mobileMenu #mobileMenuBody .group-player-card > :is(.player-volume-row,.player-volume-unavailable) {
  box-sizing:border-box!important; align-items:center;
  grid-row:3; min-height:48px; align-self:end; margin:0!important; padding:0!important; background:none!important;
}
.card #mobileMenu #mobileMenuBody .group-player-card > .player-volume-unavailable { display:flex!important; justify-content:center; }
.card #mobileMenu #mobileMenuBody.sheet-group .group-actions {
  display:flex!important; justify-content:center; width:100%!important; max-width:680px!important;
  margin:16px auto 0!important; padding:0!important; box-shadow:none!important; border:0!important;
  background:transparent!important; backdrop-filter:none!important; gap:8px;
}
.card #mobileMenu #mobileMenuBody.sheet-group .group-actions > button { flex:1; max-width:340px; min-width:0; }
.card #mobileMenu #mobileMenuBody.sheet-group .group-actions > button:only-child { width:min(100%,340px); }
.card #mobileMenu #mobileMenuBody.sheet-group .group-actions > button:enabled:not(.group-disconnect-all-btn) { background:var(--music-play)!important; color:#131825!important; }
.card #mobileMenu #mobileMenuBody.sheet-group .group-actions > button:disabled { background:var(--music-tile)!important; color:var(--homeii-surface-muted)!important; }
/* Keep confirmations inside the scroller and away from the dock. */
.card.player-design-immersive #mobileMenu .menu-sheet.has-screen-dock #mobileMenuBody.sheet-group .group-actions {
  position:sticky!important; z-index:6; bottom:0; margin:12px auto 0!important;
  padding:5px 0!important; border-radius:26px;
}
.card.player-design-immersive #mobileMenu #mobileMenuBody.sheet-group .group-actions > button {
  min-height:44px; border-radius:22px!important; box-shadow:0 6px 22px #0002!important;
}
.card.player-design-immersive #mobileMenu #mobileMenuBody.sheet-group .group-actions > button:disabled {
  background:var(--homeii-surface)!important; opacity:1!important; color:var(--homeii-surface-muted)!important;
}
.card.player-design-immersive #mobileMenu #mobileMenuBody.sheet-group .group-actions:has(button:only-child:disabled) {
  position:static!important; box-shadow:none;
}
`;
