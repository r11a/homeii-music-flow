# HOMEii Music Flow 6.3.0

Hold **Library** to start a favorite, open **Panorama** to browse alongside the player, or use a room’s fan to move the queue without losing your place.

**Update [HOMEii Flow Engine 1.3.0](https://github.com/r11a/homeii-flow-engine/releases/tag/v1.3.0) first.** Restart Home Assistant and check the Engine connection before updating the card. Classic and Immersive remain available. Panorama is opt-in.

## Panorama and player controls

- Choose **Panorama** in the visual editor or set `player_design: panorama`. The new tabbed design puts the player, library, queue and rooms within reach. Wide screens can keep playback visible beside the open panel.
- Preview upcoming tracks and jump directly to the chosen queue item without rebuilding the queue. The preview avoids redrawing on every progress tick.
- A mini player keeps transport and full-screen controls accessible while browsing. Exiting full screen restores the previous panel and dashboard layout. Editor previews stay inline and pinned-player restrictions still apply.
- Updated volume sliders use an inset track, theme-colored fill and a wider grip. Refined spacing, room indicators, action fans and responsive layouts keep controls consistent across player views.

## Quick play, library and mixes

- Hold **Library** to open Quick play. Pin up to five tracks, albums, artists, playlists or stations from the media actions menu. Supported smart mixes also have a pin shortcut.
- Edit pins in Quick play. Pinned radio shortcuts and recently played items appear alongside them with duplicates removed. Pins are scoped to the local user, Engine instance and profile. Hotel mode restricts pinning.
- Extend library results as you approach the end. Repeated requests share work, retain filters and sort order, and use the correct page offset. Grid windows align to whole rows.
- Search results can arrive from providers without replacing existing tiles. Opening a fan or secondary panel keeps lazy loading attached to the library.
- Changing rooms during a selection prevents an outdated shortcut from starting playback on the wrong target.

## Rooms, groups and local playback

- See how many players are available and playing. Open a player’s action fan without implicitly switching the selected room.
- Room actions follow the current source and destination. Queue transfers name the source and destination, distinguish moving from copying, reject unavailable or already-shared targets and prevent duplicate submissions.
- A failed transfer leaves the destination picker available for retry. A late acknowledgement cannot take selection back from a room chosen in the meantime.
- Group and transfer operations no longer overlap. Group feedback shows when sync is being checked and confirms stability before reporting success.
- Cancel a pending connection to this device. A late socket connection cannot reactivate a cancelled local player.

## Listening scenes and artwork lighting

- Create or edit a scene with a name, music, lead player, optional additional rooms, starting volume and artwork lights. Pick from recent music, playlists or radio, or enter a media address.
- The lead player is selected directly inside the card. Additional rooms expand separately. This fixes unreadable native dropdown colors and prevents the lead from also being selected as a member.
- Keep the current volume or set a precise level, including zero. Saving and running are separate actions. Cancel, Back and Close return cleanly, including on small screens and in right-to-left layouts.
- Scene feedback identifies failed steps, occupied lights and MA-managed lighting. It checks the Engine’s lighting status before reporting an artwork update.
- Engine 1.3.0 can temporarily borrow lights from an inactive HOMEii player while preserving the saved mapping. Stopping playback releases the assignment.

## Responsiveness, diagnostics and recovery

- Reuse player data from startup, share matching snapshot reads and protect newer queue and artwork state from stale responses.
- A newer choice can supersede a pending request before dispatch. Complete cached MA track data can avoid a second metadata lookup. Diagnostics show the last playback command acknowledgement time.
- For recognized static Spotify playlists on supported servers, the Engine checks track availability before changing the queue, group or volume. If the check stalls, the card explains that the queue is still available. A late read cannot start playback. Provider limits still apply.
- Provider delays and superseded selections no longer mark a healthy Engine as disconnected. Native playlist playback, track radio and older MA paths remain available.

## Turkish translation

Thank you to [Hüseyin Karacabey (@neynefes)](https://github.com/neynefes) for [PR #112](https://github.com/r11a/homeii-music-flow/pull/112). The card now includes 932 Turkish dictionary entries. Choose **Türkçe** in the editor or use automatic detection with a Turkish Home Assistant locale. Some newer controls still use English fallback text.

## Upgrade and rollback

1. Back up Home Assistant and your dashboard configuration. **Coming from 5.9.3? The 6.x card requires the separate Engine integration.** Follow the [installation guide](https://github.com/r11a/homeii-music-flow#readme) before replacing the old card.
2. Update the Engine to 1.3.0 in HACS, restart Home Assistant and verify Music Assistant connectivity.
3. Update the card to 6.3.0 in HACS and refresh the dashboard. Keep a single resource. Manual installs must replace any stale compressed copy alongside the JS.
4. To roll back, restore [card 6.2.0](https://github.com/r11a/homeii-music-flow/releases/tag/v6.2.0) and [Engine 1.2.0](https://github.com/r11a/homeii-flow-engine/releases/tag/v1.2.0) together, restart HA and refresh the dashboard.
