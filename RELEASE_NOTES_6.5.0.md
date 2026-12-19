# HOMEii Music Flow 6.5.0

**My Flow brings your listening week, smart playlists and live visuals into the player.** Start with [Flow Engine 1.5.0](https://github.com/r11a/homeii-flow-engine/releases/tag/v1.5.0), restart Home Assistant and confirm your players are available. Then update the card and refresh each dashboard.

## My Flow

Open **Actions → Smart listening → My Flow**. The entry is also available in the smart tools menu when the Engine advertises My Flow.

- **For you** builds up to seven mixes from your connected account and library. Revisit this month's most played tracks, explore library discoveries, find overlooked favorites, revisit recent plays and older highlights, play favorites or try a daily shuffle. Each list contains up to 24 tracks. Only lists with matching content appear.
- Open a mix to preview it, then play the full list or an individual track. Opening a mix leaves playback alone. Mixes refresh when you open My Flow and do not create playlists at your provider.
- **Listening stats** compares the last seven days with the previous seven. See daily minutes, cover highlights, room bars, today's activity and sessions. Where MA provides them, explore activity by time, artists, albums, tracks, listening time and genres across selectable periods.
- Engine minutes count active players, including simultaneous rooms. MA history belongs to the connected MA account and can be shared. The two measurements are kept separate.
- **Optional room learning** is off by default. An administrator can enable it for a selected player. With enough plays, room favorites, morning and night mixes appear. Room history stays in the Engine, limited to 500 observations per room and 90 days. Confirming disable clears that room's history.

## A player that moves with the music

- The Visuals picker previews **Classic**, **Ambient**, **Live Wave**, **MilkDrop background** and **full-screen MilkDrop** on supported setups. Ambient uses a soft field of light behind the player. Live Wave draws over the artwork. Full screen is an explicit choice and closes back to your previous mode.
- Live effects require an available MA MilkDrop visualizer and a compatible audio stream. MilkDrop loads its renderer on demand. Smaller rendering budgets, adaptive frame pacing and off-screen cleanup reduce work on phones. The weekly chart respects reduced motion.
- Administrators with compatible MA dashboards can show Now Playing or Party on a connected display and stop the display separately.
- **Endless Mix** is available on eligible media with the MA radio playlist provider. It requires an explicit action. Duplicate starts are guarded.

## Quick Play, library and rooms

- Use **+** in Quick Play to search playlists, albums, artists, tracks and radio directly. Fill up to five pins, replace a pin when full, or go back or close without starting music. Improved small-screen fan layout and access to controls.
- Playlist and artist track pages use supported pagination parameters. Older servers keep their existing request path. Improved artist parameter selection and retry behavior for empty detail responses.
- Better queue targeting when a player ID differs from its active queue ID. Identical group requests share the in-flight operation. Reusing an existing group can succeed without recreating it.
- Live diagnostics flag unchanged playback position and show the visual stream state. This warning does not automatically interrupt playback.
- My Flow defers hidden charts and cover work, reuses artwork and shares repeated statistics requests for up to 30 seconds within the view. Stale session results are ignored. Updated English, Hebrew and Turkish strings.

## Compatibility and installation

MA 2.11 users can stay on 2.11. Optional controls follow server capabilities, providers and permissions. A beta upgrade is unnecessary for core playback. MA 2.12 features vary by build. Existing MA schema and Engine requirements still apply.

1. Back up Home Assistant and dashboard resources. Install Engine 1.5.0 first and restart Home Assistant. Users coming from 5.9.3 must configure the Engine before replacing the card.
2. In HACS update HOMEii Music Flow as a Dashboard repository. For manual installs copy **both** `homeii-music-flow.js` and `flow-milkdrop-650.js` into the same directory, along with the included images and license files. Register only the main module. Keep one dashboard resource and refresh its cache.
3. Verify player selection, library and My Flow. If live effects are unavailable, check the MA provider and the companion file. Classic remains available.

**Validation:** automated card, packaging and Engine tests, API contract checks against MA 2.11.0 source, and isolated HACS 2.0.5 file-selection and installation checks. These checks do not cover every speaker, iOS device or live HACS installation. Existing Sonos-app groups [#96](https://github.com/r11a/homeii-music-flow/issues/96) and explicit same-type library selection [#72](https://github.com/r11a/homeii-music-flow/issues/72) remain open.

**Rollback:** restore card 6.4.1 first, then restore Engine 1.4.0 and its backed-up configuration if needed. Restart Home Assistant and refresh the dashboard.

Thanks to Music Assistant and the Butterchurn and butterchurn-presets projects. The companion module includes its license notices.
