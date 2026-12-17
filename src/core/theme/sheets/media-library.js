export const mediaLibraryStyles = `
/* Media typography, artwork and the two persistent actions use the same
   geometry in search, library tabs and discography. */
.card.player-design-immersive #mobileMenu .library-shell {
  --media-ink:var(--homeii-surface-text);
  --media-secondary:color-mix(in srgb,var(--media-ink) 78%,transparent);
  --media-rule:color-mix(in srgb,var(--media-ink) 14%,transparent);
}
.card.player-design-immersive #mobileMenu .library-shell:not(.detail-popup-shell) .library-body {
  padding-inline:clamp(9px,1.35cqi,20px); padding-block-start:6px; box-sizing:border-box;
}
/* Keep live MA filters on a single line under search. Size against the drawer,
   which can be much narrower than the device, and retain native picker UX. */
#mobileMenu .library-refine {
  display:flex; align-items:center; gap:7px; width:100%; min-inline-size:0; box-sizing:border-box;
  container:library-filters / inline-size; padding-inline:2px;
}
#mobileMenu .library-refine :is(.library-source,.library-letter,.library-context-toggle) {
  margin:0; min-width:0; height:40px; min-height:40px; border-radius:22px; cursor:pointer;
  border:1px solid var(--media-rule,var(--homeii-surface-border)); box-sizing:border-box;
  background:color-mix(in srgb,var(--media-ink,var(--homeii-surface-text)) 7%,transparent);
  color:var(--media-ink,var(--homeii-surface-text)); font-size:13px; font-weight:500; line-height:1.2;
}
#mobileMenu .library-refine :is(.library-source,.library-letter) {
  flex:0 1 188px; position:relative; display:flex;align-items:center;overflow:hidden;
}
#mobileMenu .library-refine :is(.library-source,.library-letter)::after {
  content:"";position:absolute;inset-inline-end:14px;top:calc(50% - 5px);width:6px;height:6px;
  border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);pointer-events:none;
}
#mobileMenu .library-refine .library-source-pulse {
  position:absolute; inset-inline-start:13px; pointer-events:none; width:15px; height:16px;
  background:linear-gradient(110deg,#43e4c7,#849efa 52%,#ff8aca);
  clip-path:polygon(0 34%,14% 34%,14% 66%,0 66%,0 34%,28% 34%,28% 6%,42% 6%,42% 94%,28% 94%,28% 34%,57% 34%,57% 20%,71% 20%,71% 80%,57% 80%,57% 34%,85% 34%,85% 39%,100% 39%,100% 61%,85% 61%,85% 34%);
}
#mobileMenu .library-refine :is(#libraryProviderSelect,.catalog-letter-index) {
  -webkit-appearance:none; appearance:none; cursor:pointer; padding:0; padding-inline:34px 28px; margin:0;
  width:100%; box-sizing:border-box; min-width:0; min-height:0; height:100%; border:none; box-shadow:none;
  background:transparent!important; color:inherit!important; font:inherit; text-overflow:ellipsis; direction:inherit;
}
#mobileMenu .library-refine .library-context-toggle {padding:0 12px;flex:0 1 auto;gap:6px;justify-content:center}
#mobileMenu .library-refine .library-context-toggle span {white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
#mobileMenu .library-refine .library-letter {margin-inline-start:auto;flex:0 0 min(131px,34%)}
#mobileMenu .library-refine .library-letter .catalog-letter-index {padding-inline-start:12px}
#mobileMenu .library-refine :is(.library-source.is-filtered,.library-context-toggle.active,.library-letter:has(option:checked:not([value=""]))) {
  background:color-mix(in srgb,var(--ma-accent) 24%,var(--homeii-surface));
  border-color:color-mix(in srgb,var(--ma-accent) 62%,var(--media-rule,transparent));
}
#mobileMenu .library-refine :is(.library-source:focus-within,.library-letter:focus-within) {outline:2px solid var(--ma-accent);outline-offset:2px}
@container library-filters (max-width:455px) {
  #mobileMenu .library-refine:has(.library-source) [data-album-artists-only] {width:40px;flex:none; padding:0}
  #mobileMenu .library-refine:has(.library-source) [data-album-artists-only] span {position:absolute;clip-path:inset(50%);width:1px;height:1px}
}
/* The dock already contains the complete set of actions. Keep its alternate
   view button in reach beside search and a native, keyboard-accessible sort. */
.library-sort-symbol { display:none }
.card.player-design-immersive #mobileMenu .has-screen-dock #mobileMenuBody .library-toolbar-minimal {
  direction:inherit!important;display:grid!important;grid-template-columns:minmax(0,1fr) clamp(148px,22cqi,220px) 44px!important;
  align-items:center; gap:3px!important; padding:3px 6px!important; width:100%; min-width:0;
  border-radius:28px!important; border:1px solid var(--media-rule)!important;
  background:color-mix(in srgb,var(--homeii-surface) 68%,transparent)!important;
  box-shadow:inset 0 1px 0 #ffffff0f,0 6px 22px #0001!important;
}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-minimal :is(.library-toolbar-search-inline,.library-toolbar-sort,.library-toolbar-icons,.media-layout-toggle,.media-sort-select,.library-tab-search-icon,.media-layout-btn) {
  background:transparent!important; border:0!important; box-shadow:none!important; padding:0!important;
  color:var(--media-ink)!important; min-width:0; margin:0; gap:0!important; box-sizing:border-box;
}
.card.player-design-immersive #mobileMenu .library-toolbar-search-inline .library-tab-search-icon {min-width:42px;width:42px;height:42px}
.card.player-design-immersive #mobileMenu .library-toolbar-search-inline input[data-library-tab-search-input] {
  background:transparent!important;border:none!important;font-size:16px!important;font-weight:400!important;
  padding-inline:0 5px!important;flex:1 1 auto!important;width:0!important;text-overflow:ellipsis;box-shadow:none!important
}
.card.player-design-immersive #mobileMenu .library-toolbar-search-inline input::placeholder {color:var(--media-secondary);opacity:1}
.card.player-design-immersive #mobileMenu .library-toolbar-search-inline .library-tab-search-clear:not(.visible) {display:none!important}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-minimal .library-toolbar-icons {
  grid-column:3!important;grid-row:1;display:flex!important;justify-content:center;
}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-icons .media-layout-toggle { display:flex!important }
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-icons button:not([data-media-layout]),
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-icons [data-media-layout].active {display:none!important}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-icons [data-media-layout]:not(.active) {
  display:grid!important;place-items:center;min-width:42px;width:42px;height:42px;border-radius:50%!important;
}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-icons svg {width:21px;height:21px}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-minimal .library-toolbar-sort {
  position:relative;display:flex;align-items:center;justify-content:center;grid-row:1;height:44px;overflow:visible
}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-sort::before {
  content:"";position:absolute;inset-inline-start:0;height:21px;border-inline-start:1px solid var(--media-rule);
}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-sort-symbol {display:flex;align-items:center;justify-content:center;pointer-events:none}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-sort-symbol svg {width:22px;height:22px}
.card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-sort #mobileLibrarySortSelect.library-toolbar-sort-select {
  width:auto!important;flex:0 1 auto;min-width:0!important;font-size:14px!important;cursor:pointer;
  border:0!important;background:transparent!important;box-shadow:none!important;direction:inherit!important;font-weight:500!important;
  margin-inline-start:8px;padding-inline:0 5px!important;line-height:1.35;text-overflow:ellipsis;
}
.card.player-design-immersive #mobileMenu .library-shell select option {color:CanvasText;background:Canvas}
.card.player-design-immersive #mobileMenu .library-toolbar-minimal :is(.library-toolbar-sort,.library-toolbar-icons,.library-toolbar-search-inline):focus-within {outline:2px solid var(--ma-accent);outline-offset:0;border-radius:22px}
@container (max-width:620px) {
  .card.player-design-immersive #mobileMenu .has-screen-dock #mobileMenuBody .library-toolbar-minimal {grid-template-columns:minmax(0,1fr) 44px 44px!important}
  .card.player-design-immersive #mobileMenu .has-screen-dock .library-toolbar-sort #mobileLibrarySortSelect.library-toolbar-sort-select {
    position:absolute;inset:0;opacity:0;width:100%!important;height:100%!important;margin:0!important;
  }
}
.card.player-design-immersive #mobileMenu .media-items-list.layout-list {gap:8px}
.card.player-design-immersive #mobileMenu .media-entry.list {
  min-height:80px!important; gap:6px; padding:9px 10px; box-sizing:border-box; align-items:center;
  border:1px solid transparent!important; border-bottom-color:var(--media-rule,var(--homeii-surface-border))!important;
  border-radius:0!important; box-shadow:none!important; background:transparent!important;
}
.card.player-design-immersive #mobileMenu .media-entry.list .media-entry-main {min-width:0;min-height:60px!important;gap:12px}
.card.player-design-immersive #mobileMenu .media-entry.list .menu-thumb {
  width:56px;height:56px;flex:0 0 56px;overflow:hidden;border-radius:12px!important;
}
.card.player-design-immersive #mobileMenu .media-entry .menu-thumb img {object-fit:cover;width:100%;height:100%}
.card.player-design-immersive #mobileMenu .media-entry.media-type-artist .menu-thumb {border-radius:50%!important}
.card.player-design-immersive #mobileMenu .media-entry .media-entry-main .menu-item-title,
.card.player-design-immersive #mobileMenu .media-entry .media-entry-main .menu-item-sub {
  max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;min-height:0;
  line-height:1.35;letter-spacing:0;text-align:start;text-shadow:none!important;
}
.card.player-design-immersive #mobileMenu .media-entry .media-entry-main .menu-item-title {font-size:clamp(15px,1.5cqi,17px);font-weight:550!important;color:var(--homeii-surface-text)!important}
.card.player-design-immersive #mobileMenu .media-entry .media-entry-main .menu-item-sub:not(:empty),
.card #mobileMenu .queue-row .queue-meta .queue-sub {
  display:block!important; font-size:13px; font-weight:400; margin-top:4px; color:var(--media-secondary,var(--homeii-surface-muted))!important;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:none!important;
}
.card.player-design-immersive #mobileMenu .media-entry .media-entry-main .menu-item-sub:empty {display:none}
.card.player-design-immersive #mobileMenu .media-entry.list :is(.media-more-btn,.media-play-btn) {
  border:0!important; box-shadow:none!important; border-radius:50%!important; width:42px;height:42px;min-width:42px;min-height:42px;
  color:var(--homeii-surface-text)!important;background:transparent!important;display:grid;place-items:center;padding:0;
}
.card.player-design-immersive #mobileMenu .media-entry.list .media-play-btn {
  background:color-mix(in srgb,var(--homeii-surface-text) 10%,transparent)!important;
}
.card.player-design-immersive #mobileMenu .media-items-list.layout-grid:not(.quick-search-recommendations *) {
  gap:16px 12px;
}
.card.player-design-immersive #mobileMenu .media-items-list .media-entry.grid {
  align-items:start; padding:4px!important; border:0!important; background:none!important; box-shadow:none!important;
}
.card.player-design-immersive #mobileMenu .media-entry.grid .media-entry-main {display:grid;grid-template-columns:minmax(0,1fr);width:100%;height:auto;gap:10px}
.card.player-design-immersive #mobileMenu .media-entry.grid .media-entry-main > span:last-child {display:block;min-width:0;max-width:100%;padding-inline:2px}
.card.player-design-immersive #mobileMenu .media-entry.grid .media-entry-main .menu-thumb {
  border:0!important;box-shadow:0 5px 12px #0002;border-radius:16px!important;background:var(--flow-raised);
}
.card.player-design-immersive #mobileMenu .media-entry.grid.media-type-artist .media-entry-main .menu-thumb {border-radius:50%!important}
/* Keep all artwork unobstructed except for a single play affordance.
   The caption shares its second column with the actions menu. */
.card.player-design-immersive #mobileMenu .media-items-list .media-entry.grid:not(.liked-entry) {
  --caption-height:var(--sleeve-caption-height,44px); position:relative;min-width:0; min-height:0!important;
  display:block!important;overflow:visible!important;align-self:start;
}
.card.player-design-immersive #mobileMenu .media-items-list .media-entry.grid:not(.liked-entry) .media-entry-main {
  padding:0!important;grid-template-rows:auto var(--caption-height);gap:10px!important;min-width:0;align-items:start;
}
.card.player-design-immersive #mobileMenu .media-entry.grid:not(.liked-entry) .media-entry-main > span:last-child {
  box-sizing:border-box;display:grid;align-content:start;padding-inline:2px 35px;min-width:0;width:100%;text-align:start
}
.card.player-design-immersive #mobileMenu .media-entry.grid:not(.liked-entry) .menu-thumb {overflow:hidden;isolation:isolate}
.card.player-design-immersive #mobileMenu .media-items-list .media-entry.grid:not(.liked-entry) :is(.media-play-btn,.media-more-btn) {
  position:absolute!important;inset:auto!important;inset-inline-end:0!important;
  width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;
  border-radius:50%!important;display:grid!important;place-items:center;padding:0!important;
  border:0!important;transform:none!important;z-index:2;
}
.card.player-design-immersive #mobileMenu .media-items-list .media-entry.grid:not(.liked-entry) .media-more-btn {
  inset-block-end:calc(var(--caption-height) - 26px)!important;color:var(--media-ink,var(--homeii-surface-text))!important;
  background:none!important;box-shadow:none!important;
}
.card.player-design-immersive #mobileMenu .media-items-list .media-entry.grid:not(.liked-entry) .media-play-btn {
  inset-block-end:calc(var(--caption-height) + 24px)!important;inset-inline-end:14px!important;
  color:#18191d!important;background:rgba(255,255,255,.93)!important;
  box-shadow:inset 0 1px 0 #fff,0 2px 8px #0003,0 5px 14px #0002!important;
}
.card.player-design-immersive #mobileMenu .media-items-list .media-entry.grid.media-type-artist:not(.liked-entry) .media-play-btn {inset-inline-end:11%!important}
.card.player-design-immersive #mobileMenu .media-entry :is(.media-play-btn,.media-more-btn) svg {width:20px!important;height:20px!important;margin:0!important}
.card.player-design-immersive #mobileMenu .media-entry.grid .album-card-badge {inset-block-start:auto;inset-block-end:69px;inset-inline-start:12px;pointer-events:none}
.card.player-design-immersive #mobileMenu .media-entry .menu-thumb:not(:has(img)) {background:linear-gradient(145deg,color-mix(in srgb,var(--ma-accent) 18%,transparent),#81848a19)}
.card.player-design-immersive #mobileMenu .media-entry :is(.media-play-btn,.media-more-btn):active {scale:.92}
.card.player-design-immersive #mobileMenu .artist-detail-shell .artist-panorama .artist-detail-art {
  inset:0; width:100%; height:100%; max-width:none; max-height:none; aspect-ratio:auto; border:0; border-radius:inherit!important;
}
.card.player-design-immersive #mobileMenu .artist-detail-shell .artist-panorama {overflow:hidden;isolation:isolate}
.card.player-design-immersive #mobileMenu .artist-panorama .artist-detail-art img {position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 34%;border-radius:0}
.card.player-design-immersive #mobileMenu .artist-panorama .artist-detail-title {font:600 clamp(30px,5cqi,52px)/1.1 var(--homeii-font-family)!important;letter-spacing:-.025em;overflow-wrap:anywhere}
.card.player-design-immersive #mobileMenu .artist-panorama .artist-detail-actions {background:#0a0b1091;z-index:1}
.card.player-design-immersive #mobileMenu .artist-panorama .artist-detail-copy {z-index:1}
.card.player-design-immersive #mobileMenu .artist-panorama .media-detail-kicker {display:none}
.card.player-design-immersive #mobileMenu .detail-popup-shell .media-detail-shell {gap:16px}
/* Use the selected album itself to light the stage. No new network lookup. */
.card.player-design-immersive #mobileMenu .detail-popup-shell .album-detail-player {
  position:relative;isolation:isolate;overflow:hidden;gap:clamp(24px,4cqi,60px);
  padding:clamp(20px,3cqi,38px);box-sizing:border-box;
  border:0!important;border-radius:26px!important;box-shadow:inset 0 1px #ffffff16!important;
  background:linear-gradient(140deg,color-mix(in srgb,var(--ma-accent) 16%,transparent),transparent),color-mix(in srgb,var(--homeii-surface) 76%,transparent)!important;
}
.card.player-design-immersive:not(.performance-lite) #mobileMenu .has-album-art::before {
  content:""!important;display:block!important;position:absolute!important;inset:0!important;
  background:var(--menu-dynamic-art) center/cover no-repeat!important;filter:blur(25px) saturate(1.25);transform:none;
  opacity:.32;pointer-events:none;z-index:-1;mask-image:linear-gradient(180deg,black 0%,transparent 95%);
}
.card.player-design-immersive #mobileMenu .detail-popup-shell .media-detail-art-stage {position:relative;isolation:isolate;overflow:visible}
.card.player-design-immersive #mobileMenu .album-detail-player .media-detail-art {border-radius:16px!important;box-shadow:0 14px 24px -7px #0007,0 2px 7px #0003!important;overflow:hidden}
.card.player-design-immersive #mobileMenu .media-detail-art-stage.has-vinyl {margin-inline:0;justify-self:center}
.card.player-design-immersive #mobileMenu .media-detail-art-stage.has-vinyl::before {
  content:"";position:absolute;inset-block:3%;inset-inline-start:30%;width:94%;border-radius:50%;z-index:-1;
  background:radial-gradient(circle,#1a191c 2%,var(--ma-accent) 2.5% 31%,transparent 32%),
    repeating-radial-gradient(circle,#ffffff10 0 1px,transparent 1.25px 2.4px),
    conic-gradient(from 22deg,#121317,#414145 12%,#18181a 24%,#09090b 44%,#49494f 58%,#141416 70%,#121317);
  box-shadow:inset 0 0 0 2px #161618,inset 0 0 0 3px #ffffff26,0 7px 14px #0004;
  pointer-events:none;
}
.card.player-design-immersive #mobileMenu .album-detail-player .media-detail-cover-actions .media-detail-play-btn.like {
  width:38px;height:38px;border-radius:50%!important;display:grid;place-items:center;padding:0;background:#131417ae!important;color:white!important
}
.card.player-design-immersive #mobileMenu .album-detail-player .media-detail-cover-actions .media-detail-play-btn.like.active {color:#ff909e!important}
.card.player-design-immersive #mobileMenu .media-detail-hero-actions .media-detail-play-btn[data-media-detail-action="play"] {
  min-width:108px!important; flex:0 0 auto; padding-inline:18px!important; max-width:none!important; gap:8px!important; line-height:1;
}
.card.player-design-immersive #mobileMenu .media-detail-hero-actions [data-media-detail-action="play"] span {display:block;font-family:var(--homeii-font-family)}
.card.player-design-immersive #mobileMenu .media-detail-shell .media-detail-track-row {padding-block:8px}
.card.player-design-immersive:not(.rtl) #mobileMenu .library-shell {direction:ltr}
.card.player-design-immersive #mobileMenu .library-shell .library-nav .library-nav-btn:not(.active) {border:0!important;background:none!important;box-shadow:none!important}
.card.player-design-immersive #mobileMenu .library-shell .library-nav .library-nav-btn.active {
  color:var(--media-ink)!important;border:0!important;
}
.card.player-design-immersive #mobileMenu .library-shell .library-nav {padding-inline:5px;grid-template-columns:repeat(var(--tab-count,8),minmax(38px,1fr))!important}
.card.player-design-immersive #mobileMenu .library-nav .library-nav-btn {min-width:38px!important;min-height:42px;padding:0!important}
.card.player-design-immersive #mobileMenu .detail-popup-shell .library-body {padding-block-start:8px}
.card.player-design-immersive #mobileMenu .menu-sheet:is(.sheet-library,.sheet-media-detail,.sheet-search) .menu-head {min-height:48px;padding-block:9px}
@container (max-width:600px) {
  .card.player-design-immersive #mobileMenu .detail-popup-shell.artist-detail-page-shell {padding-inline:0}
}
@container (max-width:365px) {
  .card.player-design-immersive #mobileMenu .media-detail-track-row .media-detail-action-btn {min-width:34px;width:34px}
}
.card.player-design-immersive #mobileMenu .detail-popup-shell .media-detail-copy {gap:7px;min-width:0;align-content:center}
.card.player-design-immersive #mobileMenu .detail-popup-shell .media-detail-copy .media-detail-kicker {display:none}
.card.player-design-immersive #mobileMenu .detail-popup-shell .media-detail-copy .media-detail-sub {margin:0;color:var(--media-secondary);font-size:15px}
.card.player-design-immersive #mobileMenu .detail-popup-shell .media-detail-title {text-shadow:none!important;line-height:1.2!important;text-wrap:balance}
.card.player-design-immersive #mobileMenu .media-detail-edition {display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0}
.card.player-design-immersive #mobileMenu .media-detail-edition .media-detail-kind-badge,
.card.player-design-immersive #mobileMenu .media-detail-edition .catalog-facts span,
.card.player-design-immersive #mobileMenu .media-detail-count-badge {
  width:fit-content!important;max-width:100%;display:inline-flex;align-items:center;flex:0 0 auto;
  font-size:12px;line-height:1.4;font-weight:500;letter-spacing:0;padding:4px 9px;margin:0;
  border:0!important;color:var(--media-ink)!important;background:color-mix(in srgb,var(--media-ink) 8%,transparent)!important
}
.card.player-design-immersive #mobileMenu .media-detail-edition:not(:has(.media-detail-kind-badge,.catalog-facts > *)) {display:none}
.card.player-design-immersive #mobileMenu .media-detail-hero-actions {align-items:center;gap:10px;margin-block-start:8px}
.card.player-design-immersive #mobileMenu .media-detail-hero-actions .media-detail-play-btn {border-radius:50%!important;min-width:46px;min-height:46px}
.card.player-design-immersive #mobileMenu .media-detail-hero-actions [data-media-detail-action="play"] {
  display:inline-flex; align-items:center; justify-content:center; gap:8px; width:auto!important; min-width:106px;
  padding-inline:18px; height:46px!important; border-radius:24px!important;background:var(--media-ink)!important;
  color:var(--homeii-surface)!important;font-size:15px;font-weight:600;
}
.card.player-design-immersive #mobileMenu .detail-popup-shell .media-detail-track-row {
  background:transparent!important;border:0!important;border-bottom:1px solid var(--media-rule)!important;
  border-radius:0!important; min-height:64px; align-items:center;gap:8px; padding-inline:4px;
}
.card.player-design-immersive #mobileMenu .media-detail-track-row .media-detail-track-title {font-size:15px;line-height:1.4}
.card.player-design-immersive #mobileMenu .media-detail-track-row .media-detail-track-sub {font-size:13px;color:var(--media-secondary)!important}
.card.player-design-immersive #mobileMenu .media-detail-track-row .media-detail-action-btn {border-radius:50%;height:38px;width:38px;min-width:38px;display:grid;place-items:center;padding:0}
.card.player-design-immersive #mobileMenu .media-detail-track-row .media-detail-action-btn.primary {color:var(--media-ink)!important}
.card.player-design-immersive #mobileMenu .media-detail-toolbar {padding-inline:5px;min-height:30px}
@container (max-width:600px) {
  .card.player-design-immersive #mobileMenu .library-shell.detail-popup-shell {padding-inline:10px;box-sizing:border-box}
  .card.player-design-immersive #mobileMenu .detail-popup-shell .album-detail-player {gap:14px;padding:16px 12px}
  .card.player-design-immersive #mobileMenu .album-detail-shell .album-detail-player {grid-template-columns:minmax(0,1fr);grid-template-areas:"art" "copy";text-align:center}
  .card.player-design-immersive #mobileMenu .album-detail-shell .media-detail-copy {justify-items:center;text-align:center;width:100%}
  .card.player-design-immersive #mobileMenu .album-detail-shell .media-detail-art-stage {width:clamp(132px,46cqi,214px);max-width:none;justify-self:center;margin-inline:0}
  .card.player-design-immersive #mobileMenu .media-detail-edition {justify-content:center}
  .card.player-design-immersive #mobileMenu .album-detail-shell .media-detail-art-stage.has-vinyl {translate:-12% 0}
  .card.player-design-immersive.rtl #mobileMenu .album-detail-shell .media-detail-art-stage.has-vinyl {translate:12% 0}
  .card.player-design-immersive #mobileMenu:not(.panorama-panel) .library-shell:not(.detail-popup-shell) .media-items-list.layout-grid:not(.quick-search-recommendations *) {grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:16px 8px}
  .card.player-design-immersive #mobileMenu .media-entry.list {padding:9px 2px;gap:4px}
  .card.player-design-immersive #mobileMenu .media-entry.list .media-entry-main {gap:10px}
}
@container (max-width:355px) {
  .card.player-design-immersive #mobileMenu .media-entry.list .menu-thumb {width:46px;height:46px;flex-basis:46px}
}
@media (hover:hover) and (prefers-reduced-motion:no-preference) {
  .card.player-design-immersive:not(.performance-lite) #mobileMenu .media-entry .menu-thumb img {transition:transform .26s ease}
  .card.player-design-immersive:not(.performance-lite) #mobileMenu .media-entry:hover .menu-thumb img {transform:scale(1.035)}
}

.card.player-design-immersive #mobileMenu .library-toolbar-minimal :is(.library-toolbar-search-inline,.library-toolbar-sort) {direction:inherit!important}
.card.player-design-immersive #mobileMenu .media-detail-track-row .media-detail-action-btn:not(.primary) {
  background:transparent!important;box-shadow:none!important;border-color:transparent!important;
}
.card.player-design-immersive #mobileMenu .media-detail-track-row .media-detail-action-btn svg {width:19px;height:19px}
.card.player-design-immersive #mobileMenu .menu-sheet.sheet-artist-detail .menu-head {min-height:48px;padding-block:9px}
.card.player-design-immersive #mobileMenu .media-entry-main .menu-item-title,.card.player-design-immersive #mobileMenu .media-entry-main .menu-item-sub {unicode-bidi:plaintext}
@container (min-width:601px) {
 .card.player-design-immersive #mobileMenu .album-detail-shell .album-detail-player:has(.has-vinyl) {column-gap:clamp(56px,10cqi,92px)}
}

.card.player-design-immersive #mobileMenu .artist-detail-shell .artist-detail-section {display:grid;grid-template-columns:minmax(0,1fr);gap:14px;min-width:0}
.card.player-design-immersive #mobileMenu .artist-detail-shell .artist-section-head {gap:8px;align-items:center;display:flex;justify-content:space-between;flex-wrap:wrap}
.card.player-design-immersive #mobileMenu .artist-detail-shell .artist-section-head .media-section-title {
  font-size:clamp(18px,2.5cqi,24px);letter-spacing:0;color:var(--media-ink);font-weight:600;text-transform:none
}
.card.player-design-immersive #mobileMenu .artist-section-actions {display:flex;align-items:center;gap:8px}
.card.player-design-immersive #mobileMenu .artist-section-actions .media-layout-btn {
  display:inline-flex!important;align-items:center;justify-content:center;gap:7px;min-width:42px;height:42px;min-height:42px;
  font-size:14px;font-weight:500;letter-spacing:0;border-radius:24px!important;padding-inline:10px;
  border:0!important;background:color-mix(in srgb,var(--media-ink) 9%,transparent)!important;color:var(--media-ink)!important
}
.card.player-design-immersive #mobileMenu .artist-section-actions .media-layout-btn svg {width:19px;height:19px}
.card.player-design-immersive #mobileMenu .artist-detail-section > .media-items-list.layout-grid {
  grid-template-columns:repeat(auto-fill,minmax(min(174px,45%),1fr))!important;max-height:none;overflow:visible;
}
.card.player-design-immersive #mobileMenu .artist-detail-shell [data-artist-highlights]:empty {display:none}
.card.player-design-immersive #mobileMenu .artist-detail-shell .artist-section-head .media-detail-count-badge {background:transparent!important}
.card.player-design-immersive.rtl #mobileMenu .media-entry-main :is(.menu-item-title,.menu-item-sub) {text-align:right!important}
.card.player-design-immersive:not(.rtl) #mobileMenu .media-entry-main :is(.menu-item-title,.menu-item-sub) {text-align:left!important}
@container (max-width:460px) {
  .card.player-design-immersive #mobileMenu .artist-detail-shell .artist-section-head .media-detail-count-badge {display:none!important}
  .card.player-design-immersive #mobileMenu .artist-detail-section > .media-items-list.layout-grid {grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px 6px}
}
@media (prefers-reduced-motion:no-preference) {
  .card.player-design-immersive:not(.performance-lite) #mobileMenu .media-detail-art-stage.has-vinyl::before {animation:homeiiDrawRecord .47s cubic-bezier(.22,.7,.2,1) both}
  @keyframes homeiiDrawRecord {from {inset-inline-start:3%;opacity:.25}to {inset-inline-start:30%;opacity:1}}
}


.card.player-design-immersive #mobileMenu .layout-grid[data-homeii-virtual-total="0"]:not(:has(.menu-item-sub:not(:empty))) {--sleeve-caption-height:30px}
/* The sleeve provides light, while the ink is always drawn from the theme. */
.card.player-design-immersive #mobileMenu .library-shell {
  --library-pulse:color-mix(in srgb,var(--ma-accent) 68%,#ff8bcb);
  --library-sky:color-mix(in srgb,var(--ma-accent) 24%,#6edcff);
}
.card.player-design-immersive #mobileMenu .media-entry {--sleeve-light:var(--ma-accent)}
.card.player-design-immersive #mobileMenu .media-entry.grid:not(.liked-entry) {isolation:isolate}
.card.player-design-immersive:not(.performance-lite) #mobileMenu .media-entry.grid:not(.liked-entry)::before {
  content:""; position:absolute; pointer-events:none; z-index:-1;
  inset:-5px 0 2px; border-radius:32px;
  background:radial-gradient(ellipse 77% 30% at 50% 75%,color-mix(in srgb,var(--sleeve-light) 50%,transparent),transparent 90%);
}
.card.player-design-immersive:not(.performance-lite) #mobileMenu .media-entry.grid .media-entry-main .menu-thumb {
  box-shadow:0 10px 18px -9px color-mix(in srgb,var(--sleeve-light) 62%,transparent),0 3px 8px #0002!important
}
.card.player-design-immersive #mobileMenu .media-entry.list .media-play-btn {
  color:var(--homeii-surface-text)!important;
  background:color-mix(in srgb,var(--sleeve-light) 22%,var(--flow-control-bg))!important;
}
.card.player-design-immersive #mobileMenu .media-items-list .media-entry.grid:not(.liked-entry) .media-play-btn {
  background:linear-gradient(130deg,white 10%,color-mix(in srgb,var(--sleeve-light) 34%,white))!important;
}
.card.player-design-immersive #mobileMenu .media-entry.grid .media-entry-main .menu-thumb:not(:has(img)) {
  display:grid;place-items:center;position:relative;
  background:radial-gradient(ellipse at 12% 100%,var(--library-sky),transparent 66%),
    radial-gradient(ellipse at 95% 20%,var(--library-pulse),transparent 75%),#493b7d!important;
}
.card.player-design-immersive #mobileMenu .media-entry.grid .menu-thumb:not(:has(img)) > svg {color:white;filter:drop-shadow(0 2px 7px #0002);width:28%;height:28%}
.card.player-design-immersive #mobileMenu .media-entry.grid .menu-thumb .media-placeholder {display:grid;place-items:center;width:100%;height:100%}
.card.player-design-immersive #mobileMenu .media-entry.grid .menu-thumb .homeii-art-fallback {aspect-ratio:1;width:50%;height:auto;border-radius:50%!important}
.card.player-design-immersive #mobileMenu .library-shell .library-nav .library-nav-btn.active {
  position:relative;isolation:isolate;overflow:hidden;
  background:linear-gradient(128deg,color-mix(in srgb,var(--library-pulse) 37%,transparent),color-mix(in srgb,var(--library-sky) 20%,transparent))!important;
  box-shadow:inset 0 1px #ffffff35!important;
}
.card.player-design-immersive #mobileMenu .library-shell .library-nav .library-nav-btn.active::after {
  content:"";position:absolute;bottom:1px;inset-inline:26%;height:3px;border-radius:4px;
  background:linear-gradient(95deg,var(--library-pulse),var(--ma-accent),var(--library-sky));box-shadow:0 -3px 9px var(--library-pulse);
}
.card.player-design-immersive #mobileMenu .media-detail-art-stage.has-vinyl::before {
  box-shadow:inset 0 0 0 2px #161618,inset 0 0 0 3px #ffffff26,0 7px 14px #0004,0 10px 30px -8px var(--sleeve-light,var(--ma-accent));
}
.card.player-design-immersive #mobileMenu .artist-panorama .artist-detail-art::after {
  background:linear-gradient(180deg,transparent 20%,rgba(0,0,0,.06) 40%,rgba(6,8,17,.86)),
    radial-gradient(ellipse at 0% 105%,color-mix(in srgb,var(--sleeve-light,var(--ma-accent)) 52%,transparent),transparent 54%);
}
.card.player-design-immersive #mobileMenu .media-entry.library-live .menu-thumb {position:relative}
.card.player-design-immersive #mobileMenu .library-live .media-detail-track-index {font-size:0;position:relative;display:grid;place-items:center}
.card.player-design-immersive #mobileMenu .media-entry.library-live .menu-thumb::after,
.card.player-design-immersive #mobileMenu .library-live .media-detail-track-index::after {
  content:"";display:block;pointer-events:none; border-radius:0; width:18px; height:18px;
  background:linear-gradient(currentColor 0 0) 0 50%/3px 45% no-repeat,
             linear-gradient(currentColor 0 0) 33% 50%/3px 90% no-repeat,
             linear-gradient(currentColor 0 0) 66% 50%/3px 60% no-repeat,
             linear-gradient(currentColor 0 0) 100% 50%/3px 32% no-repeat;
}
.card.player-design-immersive #mobileMenu .media-entry.library-live .menu-thumb::after {
  position:absolute;inset-inline-start:12px;inset-block-start:12px;
  color:white;background-color:#101323c9;box-shadow:0 0 0 6px #101323c9;border-radius:4px;
}
.card.player-design-immersive #mobileMenu .media-entry.library-live:is(.list,.media-type-artist) .menu-thumb::after {
  inset:50% auto auto 50%;translate:-50% -50%;
}
@media (prefers-reduced-motion:no-preference) {
  .card.player-design-immersive:not(.performance-lite) #mobileMenu .media-entry.library-live .menu-thumb::after,
  .card.player-design-immersive:not(.performance-lite) #mobileMenu .library-live .media-detail-track-index::after {
    animation:homeiiMeter .88s ease-in-out infinite alternate;
  }
  @keyframes homeiiMeter {
    35% {background-size:3px 88%,3px 39%,3px 58%,3px 70%}
    70% {background-size:3px 40%,3px 58%,3px 100%,3px 48%}
    100% {background-size:3px 78%,3px 98%,3px 32%,3px 60%}
  }
  .card.player-design-immersive:not(.performance-lite) #mobileMenu .media-items-list .media-entry.grid .media-play-btn {transition:scale .18s ease}
  .card.player-design-immersive:not(.performance-lite) #mobileMenu .media-entry.grid .media-play-btn:hover {scale:1.1}
}

`;
