const pane = ".card.player-design-panorama #mobileMenu.panorama-panel";

export const panoramaMenuStyles = `
/* All secondary pages use the same shell. Let the actual pane width, rather
   than the enclosing dashboard, set the spacing and number of columns. */
${pane} .menu-sheet.has-screen-dock {
  container:pan-pane / inline-size;
  background:var(--pan-reflection),color-mix(in srgb,var(--homeii-surface) 32%,var(--pan-glass))!important;
}
${pane} .menu-sheet::after { background:none!important; }
${pane} .menu-sheet.has-screen-dock .menu-head {
  min-width:0; grid-template-columns:minmax(0,1fr); padding-block:6px!important;
  border-bottom:var(--pan-line); box-shadow:none!important;
}
${pane} .menu-sheet.has-screen-dock #mobileMenuCloseBtn { display:none!important; }
${pane} .menu-title { grid-column:1; }
${pane} .menu-title-text { font-size:18px!important; font-weight:620!important; }
${pane} #mobileMenuBody {
  grid-template-columns:minmax(0,1fr); min-width:0; width:100%; box-sizing:border-box; scrollbar-width:none;
}
${pane} #mobileMenuBody:not(.library-mode,.search-mode,.sheet-queue,.sheet-queue-flow,.sheet-group,.sheet-players) {
  padding:clamp(12px,3.4cqi,22px)!important; gap:14px; align-content:start;
}
${pane} #mobileMenuBody > :is(.players-premium-grid,.settings-shell,.announcements-shell,.listening-scenes,.smart-hub,.smart-settings,.listening-stats,.listening-lighting,.recommendation-home,.ma-feature-page,.diagnostics-shell,.action-hub,.simple-wizard-shell,.discovery-catalog,.phone-actions) {
  box-sizing:border-box; min-width:0; max-width:100%; width:100%; margin-inline:0; padding:0;
}
${pane} #mobileMenuBody .players-premium-grid {
  grid-template-columns:minmax(0,1fr)!important; margin-inline:auto; gap:10px;
}
${pane} #mobileMenuBody :is(.player-menu-card,.player-choice-card,.group-player-card,.phone-actions,.saved-speaker-groups) {
  border-radius:18px!important; box-sizing:border-box; min-width:0;
}
${pane} .transfer-source { margin:4px 0; flex-wrap:wrap; }
${pane} #mobileMenuBody .player-menu-card:has([data-menu-transfer]) {
  display:block; min-height:0!important; padding:0!important; overflow:hidden; background:var(--pan-tile);
}
${pane} #mobileMenuBody [data-menu-transfer] {
  display:flex; align-items:center; justify-content:flex-start; gap:12px; text-align:start; color:inherit;
  width:100%; min-height:80px; margin:0; padding:12px 14px; border:0; border-radius:inherit; background:transparent;
}
${pane} #mobileMenuBody [data-menu-transfer]:is(:hover,:focus-visible) {
  background:color-mix(in srgb,var(--pan-accent) 12%,transparent);
}
${pane} [data-menu-transfer] .player-premium-copy { flex:1; min-width:0; }
.card.rtl.player-design-panorama #mobileMenu.panorama-panel [data-menu-transfer] {
  direction:rtl;
}
${pane} [data-menu-transfer] .player-premium-art { height:56px; width:56px; }
${pane} .menu-sheet.has-screen-dock > .panorama-actions {
  display:flex; flex-direction:column; overflow:hidden; gap:8px;
}
${pane} .menu-sheet.has-screen-dock > .panorama-actions > :is(header,.panorama-find) {
  flex:none; margin:0; background:transparent;
}
${pane} .panorama-actions .fan-catalogue-list {
  grid-template-columns:repeat(auto-fit,minmax(min(100%,152px),1fr)); overflow:auto; min-height:0;
  overscroll-behavior:contain; scrollbar-width:thin;
}
.card.player-design-panorama .panorama-actions .fan-catalogue-list article button > :is(img,.fan-player-art,.fan-value) {
  width:36px; height:36px; border-radius:12px; object-fit:cover; flex:none; display:grid; place-items:center;
}
.card.player-design-panorama .panorama-actions .fan-value { color:var(--pan-accent); background:var(--pan-tile); }
.card.player-design-panorama .panorama-actions .fan-genre-name + span { display:none; }
/* Keep the queue in place under a compact, single-column command sheet. */
${pane} .menu-sheet:has(> .panorama-queue-actions) > .menu-body { visibility:visible; }
${pane} .menu-sheet > .panorama-actions-shade {
  position:absolute; inset:0; z-index:50; background:rgb(4 8 18 / 32%);
  -webkit-backdrop-filter:blur(5px); backdrop-filter:blur(5px);
}
${pane} > .menu-sheet.has-screen-dock > .panorama-actions.panorama-queue-actions {
  inset:0!important; margin:auto!important; width:min(394px,calc(100% - 24px)); height:min(466px,calc(100% - 24px));
  max-height:calc(100% - 24px); border:var(--pan-line); border-radius:24px; box-shadow:inset 0 1px #ffffff1c,0 16px 54px #0003;
  padding:5px 12px 12px!important; gap:6px;
}
${pane} .panorama-queue-actions header h2 { justify-content:center; font-size:17px; font-weight:650; }
${pane} .panorama-queue-actions header button { padding:8px; width:44px; height:44px; border:none; background:none; }
${pane} .panorama-queue-actions header button svg { width:20px; height:20px; }
${pane} .panorama-queue-actions .fan-catalogue-list {
  grid-template-columns:minmax(0,1fr); gap:2px;
}
${pane} .panorama-queue-actions .fan-catalogue-list article button {
  gap:12px; min-height:52px; padding:6px 10px; font-size:15px;
}
${pane} .panorama-queue-actions .fan-catalogue-list article button > svg {
  width:20px; height:20px; padding:8px;
}
${pane} .panorama-queue-actions article[data-catalogue-id^="control:queue:toggle_"] button::after {
  content:""; width:32px; height:18px; border-radius:20px; flex:none; margin-inline-start:auto;
  background:radial-gradient(circle at 9px 50%,var(--homeii-surface-text) 6px,transparent 7px),var(--homeii-surface-border);
}
${pane} .panorama-queue-actions article[data-catalogue-id^="control:queue:toggle_"] button[aria-pressed=true]::after {
  background:radial-gradient(circle at calc(100% - 9px) 50%,var(--homeii-surface) 6px,transparent 7px),var(--pan-accent);
}
${pane} .panorama-queue-actions .fan-catalogue-list article button > img { width:44px; height:44px; }
${pane} .panorama-queue-actions .panorama-copy { flex:1; }
${pane} .panorama-queue-actions [data-empty-actions] { color:var(--homeii-surface-muted); text-align:center; }
${pane} #mobileMenuBody :is(.state-box,.notice.open,.settings-accordion,.schedule-panel-card,.diagnostic-row,.ma-feature-row,.scene-list > article,.simple-wizard-player,.listening-stats-summary > div,.radio-pin-editor) {
  border:var(--pan-line); border-radius:17px; background:var(--pan-tile); box-shadow:none;
}
${pane} #mobileMenuBody :is(.state-box,.notice.open,.settings-hint,.ma-feature-note,.diagnostic-detail,.smart-settings > p,.listening-lighting > p) {
  color:var(--homeii-surface-muted); font-size:14px; line-height:1.5; margin-block:0; overflow-wrap:anywhere;
}
${pane} #mobileMenuBody :is(.notice.open,.state-box) {
  padding:14px; min-width:0; max-width:100%; box-sizing:border-box;
}
${pane} #mobileMenuBody :is(.settings-pill.active,.schedule-tabs button.active,.simple-wizard-player.active,.simple-wizard-progress-step.active) {
  color:var(--pan-accent); background:color-mix(in srgb,var(--pan-accent) 13%,transparent);
  border:1px solid color-mix(in srgb,var(--pan-accent) 33%,transparent);
}
${pane} .settings-accordion-summary {
  padding:14px 16px; min-height:50px; border:0; background:none; display:flex; align-items:center; justify-content:space-between; box-sizing:border-box;
}
${pane} :is(.settings-accordion-title,.diagnostic-title,.settings-label,.smart-hub-grid span) {
  font-weight:550; font-size:15px; line-height:1.4;
}
${pane} .smart-hub .smart-hub-grid,
${pane} .action-hub.with-labels .action-hub-grid {
  grid-template-columns:repeat(auto-fit,minmax(min(100%,148px),1fr))!important; gap:8px!important;
}
${pane} #mobileMenuBody :is(.smart-hub-grid button,.action-hub.with-labels .action-tile) {
  padding:10px; border-radius:16px; min-height:60px; background:var(--pan-tile); border:1px solid transparent;
  display:flex; flex-direction:row; align-items:center; justify-content:flex-start; gap:10px; text-align:start;
}
${pane} .action-hub.with-labels .menu-item-title { font-size:14px!important; }
${pane} .action-hub.with-labels .menu-item-main {
  flex-direction:row; justify-content:flex-start; text-align:start; gap:10px;
}
${pane} :is(.smart-hub-grid svg,.action-hub.with-labels .menu-item-ico svg) {
  width:22px; height:22px; color:var(--pan-accent);
}
${pane} #mobileMenuBody :is(.smart-hub-grid button,.action-tile,.player-menu-card,.settings-accordion-summary,.ma-feature-row):is(:hover,:focus-visible,:active) {
  background:color-mix(in srgb,var(--pan-accent) 13%,transparent);
}
${pane} :is(.smart-settings,.settings-shell,.listening-lighting,.phone-actions,.announcements-shell,.diagnostics-shell,.discovery-catalog,.simple-wizard-shell,.listening-scenes) :is(input:not([type=range],[type=checkbox],[type=radio],[type=color]),select,textarea) {
  max-width:100%; box-sizing:border-box; min-width:0; color:var(--homeii-surface-text);
  font:inherit; font-size:16px; padding:10px 12px; min-height:44px;
  background:var(--pan-tile); border:var(--pan-line); border-radius:14px;
}
${pane} :is(select,option) { color-scheme:dark; }
.card.player-design-panorama.theme-light #mobileMenu.panorama-panel :is(select,option) { color-scheme:light; }
${pane} option { color:var(--homeii-surface-text); background:var(--homeii-surface); }
${pane} :is(input,select,textarea,button,summary):focus-visible {
  outline:2px solid var(--pan-accent); outline-offset:-2px;
}
${pane} .smart-settings { gap:14px 10px; }
${pane} #mobileMenuBody > form.smart-settings > h2 { display:none; }
${pane} .smart-settings :is(label,button) { font-size:14px; line-height:1.45; }
${pane} .smart-settings > label:not(:has(input[type=checkbox])) { gap:6px; flex-basis:185px; }
${pane} .smart-settings > label:has(input[type=time]) { flex:1 1 130px; }
${pane} .smart-settings > :is(button:not([hidden]),label:has(input[type=checkbox])) {
  border:var(--pan-line); border-radius:16px; padding:10px 14px; min-height:44px; box-sizing:border-box;
}
${pane} .smart-settings > button[type=submit],
${pane} .announcement-send-btn {
  background:var(--pan-accent); color:var(--homeii-surface); font-weight:650;
}
${pane} .smart-settings:has(> label input[name=day]) {
  display:grid; grid-template-columns:repeat(14,minmax(0,1fr)); gap:12px 5px;
}
${pane} .smart-settings:has(> label input[name=day]) > * { grid-column:1/-1; }
${pane} .smart-settings:has(> label input[name=day]) > label:has(input[type=time]) { grid-column:span 7; }
${pane} .smart-settings > label:has(input[name=day]) { grid-column:span 2; }
${pane} .smart-settings > div:has(input[name=day]) {
  display:flex; gap:6px; flex:1 0 100%; flex-wrap:wrap;
}
${pane} .smart-settings label:has(input[name=day]) {
  position:relative; display:grid; place-items:center; grid-template-columns:minmax(0,1fr); text-align:center;
  flex:1 1 32px; min-height:42px; padding:3px; border-radius:14px;
  background:var(--pan-tile); border:var(--pan-line); cursor:pointer; box-sizing:border-box;
}
${pane} .smart-settings label:has(input[name=day]:checked) {
  background:var(--pan-accent); color:var(--homeii-surface); font-weight:700;
}
${pane} .smart-settings label:has(input[name=day]:focus-visible) { outline:2px solid currentColor; }
${pane} .smart-settings input[name=day] {
  position:absolute; inset:0; opacity:0; cursor:pointer; width:100%; height:100%; margin:0;
}
${pane} .radio-pin-editor { overflow:hidden; padding:12px; }
${pane} .radio-pin-editor label {
  display:flex; gap:10px; align-items:center; justify-content:start; min-height:44px; min-width:0; overflow-wrap:anywhere;
}
${pane} .radio-pin-editor input { flex:none; width:18px; height:18px; accent-color:var(--ma-accent); }
${pane} .listening-stats-summary { gap:10px; margin:14px 0; }
${pane} .listening-stats-summary > div { padding:16px; }
${pane} .listening-stats-summary strong { color:var(--pan-accent); font-size:30px; }
${pane} .recommendation-shelf { grid-auto-columns:min(42%,168px); gap:12px; }
${pane} :is(.smart-settings,.phone-actions,.listening-lighting,.recommendation-home,.ma-feature-page,.diagnostics-shell) :is(h2,h3) {
  font-size:17px!important; font-weight:600!important; margin:8px 0;
}
${pane} #mobileMenuBody .queue-actions > .queue-more-btn { width:100%; max-width:40px; }
@container pan-pane (max-width:620px) {
  ${pane} #mobileMenuBody .library-toolbar-sort #mobileLibrarySortSelect {
    box-sizing:border-box; padding:0!important; max-width:100%; margin:0!important; overflow:hidden;
  }
}
@container pan-pane (max-width:520px) {
  ${pane} #mobileMenuBody :is(.diagnostics-list,.simple-wizard-player-grid,.discovery-catalog-toolbar,.ma-feature-grid,.settings-grid) { grid-template-columns:minmax(0,1fr); }
  ${pane} .smart-settings > div:has(input[name=day]) { gap:4px; }
  ${pane} .smart-settings label:has(input[name=day]) { font-size:12px; }
}
@container pan-pane (max-width:390px) {
  ${pane} #mobileMenuBody .library-shell .library-nav {
    grid-template-columns:repeat(var(--tab-count,8),minmax(36px,1fr))!important; gap:0!important; padding-inline:4px!important;
  }
  ${pane} #mobileMenuBody .library-shell .library-nav .library-nav-btn { min-width:36px!important; }
}
@container pan-pane (max-width:365px) {
  ${pane} .smart-settings { column-gap:5px; }
  ${pane} .smart-hub .smart-hub-grid { grid-template-columns:repeat(2,minmax(0,1fr))!important; }
}
/* In landscape the library needs vertical space to show more than a toolbar.
   Keep tab hit areas intact by putting the categories beside the albums. */
@container panorama (max-height:499px) {
  ${pane} { bottom:calc(min(54px,var(--pan-bar)) + var(--pan-bottom))!important; }
  ${pane} #panoramaMini { display:none!important; }
  ${pane} .menu-sheet.has-screen-dock .menu-head,
  ${pane} .menu-sheet.has-screen-dock > .screen-dock { height:46px!important; min-height:46px!important; padding-block:0!important; }
  ${pane} #mobileMenuBody.library-mode { padding-block:4px!important; }
}
@container panorama (min-width:540px) and (max-height:499px) {
  ${pane} #mobileMenuBody .library-shell:has(> .library-nav) {
    display:grid!important; grid-template-columns:minmax(0,1fr) 102px!important; grid-template-rows:minmax(0,1fr)!important;
    padding:0 8px!important; box-sizing:border-box; gap:8px!important; align-items:stretch;
  }
  ${pane} #mobileMenuBody .library-shell > .library-body { min-height:0; min-width:0; }
  ${pane} #mobileMenuBody .library-shell > .library-nav {
    position:static!important; display:grid!important; grid-template-columns:repeat(2,1fr)!important; grid-auto-rows:44px;
    align-content:start; align-self:center; justify-items:stretch; gap:4px; width:100%!important; height:auto!important;
    box-sizing:border-box; margin:0!important; padding:4px!important; max-height:100%; overflow-y:auto; scrollbar-width:none;
  }
  ${pane} #mobileMenuBody .library-shell .library-nav .library-nav-btn { width:100%!important; height:44px!important; }
}
@supports (appearance:base-select) {
  ${pane} #mobileMenuBody #mobileLibrarySortSelect { display:flex; align-items:center; }
  ${pane} #mobileMenuBody #mobileLibrarySortSelect::picker-icon { display:none; }
}
.card.player-design-panorama :is(.history-drawer,.confirm-sheet,.lyrics-sheet,.control-room-shell,.queue-action-sheet,.menu-sheet.sheet-media-detail,.menu-sheet.sheet-artist-detail) {
  --flow-raised:var(--pan-tile);
  --flow-control-bg:var(--pan-tile);
}
.card.player-design-panorama #historyDrawer.history-drawer,
.card.player-design-panorama #maConfirmModal .confirm-sheet,
.card.player-design-panorama #mobileMenu:not(.panorama-panel) .menu-sheet.has-screen-dock,
.card.player-design-panorama #lyricsBackdrop .lyrics-sheet.has-screen-dock {
  background:var(--pan-overlay)!important; border:var(--pan-line); box-shadow:inset 0 1px #ffffff14,0 16px 52px #0002;
}
.card.player-design-panorama .has-screen-dock > .screen-dock::before { background:var(--pan-reflection),var(--pan-glass); border-top:var(--pan-line); }
.card.player-design-panorama :is(.control-room-shell,.lyrics-sheet,.queue-action-sheet,.menu-sheet) > .panorama-actions {
  background:var(--pan-overlay)!important; -webkit-backdrop-filter:var(--pan-blur); backdrop-filter:var(--pan-blur);
}
.card.player-design-panorama .panorama-actions header { background:none!important; }
.card.player-design-panorama :is(.control-room-shell,.lyrics-sheet,.queue-action-sheet,.menu-sheet) > .panorama-actions .fan-catalogue-list {
  grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));
}

`;
