# HOMEii Music Flow 6.2.0

Upgrade to [HOMEii Flow Engine 1.2.0](https://github.com/r11a/homeii-flow-engine/releases/tag/v1.2.0) first, restart Home Assistant, then update the card in HACS and reload the dashboard. See the [installation and rollback guide](docs/INSTALL_STEP_BY_STEP.md). Music Assistant 2.10 remains supported. Features that need newer APIs appear when the connected server and provider support them.

## Listening and playback

- Playback requests provide immediate feedback, keep the controls available while MA prepares the stream, and let confirmed player updates drive the artwork and track transition. Slow requests and provider limits have distinct messages. Superseded selections stop updating the UI.
- Pause during startup is verified and corrected once if the same media is still playing. Resume also works when a player reports idle with an active queue. Queue progress uses the matching media clock, including after seeks and during flow streams. [#107](https://github.com/r11a/homeii-music-flow/issues/107)
- Existing Track Radio and ordinary radio stations are available where supported. Track Radio can still be slow when Music Assistant or the upstream provider takes longer to resolve the mix.

## Players and groups

- Redesigned player list with an independent volume slider, clear current-player status and browser playback controls.
- Selecting a speaker changes the control target. **Move here** transfers playback and **Add to group** requests synchronization. MA owns its static groups, which can be selected or used as a transfer target. Drag targets and group controls respect MA compatibility. [#96](https://github.com/r11a/homeii-music-flow/issues/96), [#110](https://github.com/r11a/homeii-music-flow/issues/110)
- Administrators can save named groups in the Engine. Recall them from the top of the player picker on any dashboard connected to that Engine. Recall shows connected, unavailable and incompatible members. [#109](https://github.com/r11a/homeii-music-flow/issues/109)

## Library and discovery

- Open the library on dashboard startup with the `view=library` URL parameter. [#106](https://github.com/r11a/homeii-music-flow/issues/106)
- Collection details support paging, remembered sort, reverse order and additional sorting when supported. Play a track with its parent playlist or album context so playback continues through the collection. Exact duplicate-track positioning follows MA support. [#108](https://github.com/r11a/homeii-music-flow/issues/108)
- More reliable progressive provider search and folder navigation, with stale search and artwork results discarded. Expand supported collection sources, playlist editing and import/migration through MA capability checks.
- Live Mix offers Favorites, Rediscover and 90s starters with a cover preview, optional customization and native Save & Play. If playback fails, the saved mix remains available. Add smart playlists, live sources, podcast and audiobook progress, bookmarks and provider actions on supported servers.

## Interface and Home Assistant

- Refined wide-screen Classic, Ribbon and Orbit fans, glass surfaces, player and group controls, and a clearer Crossfade entry point when the queue and server support it.
- The visual editor has Basic and Advanced modes. Smart pages expose listening statistics, native sleep timer modes and artwork lighting ownership.
- Announcement dictation supports the Home Assistant Assist STT pipeline. Acknowledgement remains distinct from confirmed announcement playback. [#102](https://github.com/r11a/homeii-music-flow/issues/102)
- Bounded Engine reconnection and scoped subscriptions improve recovery, including for non-admin dashboard users. Background UI loops pause while hidden; active browser audio stays available.
- Read-only MCP readiness diagnostics verify the native MA endpoint from Home Assistant. Agent access is configured separately.

[Compare all source changes since 6.1.2](https://github.com/r11a/homeii-music-flow/compare/v6.1.2...v6.2.0)
