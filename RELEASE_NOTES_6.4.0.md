# HOMEii Music Flow 6.4.0

**A quieter Panorama, quicker access to your music and a room for each listener.** Classic and Immersive remain available. You can keep your existing layout and shortcuts.

## Update the Engine first

1. Back up Home Assistant. Install [HOMEii Flow Engine 1.4.0](https://github.com/r11a/homeii-flow-engine/releases/tag/v1.4.0) in HACS, restart Home Assistant and check that Music Assistant connects. The Engine includes an artwork proxy security fix contributed by [@ReneNulschDE](https://github.com/r11a/homeii-flow-engine/pull/9) and additional safeguards. Some artwork may reload once. Use direct public raster image links for custom logos.
2. Update **HOMEii Music Flow** to **6.4.0** in HACS, keep a single dashboard resource and refresh each browser or companion app. If you tested a local build with the same version, re-download both final packages.
3. Upgrading from 5.x? Follow the [migration guide](https://github.com/r11a/homeii-music-flow/blob/v6.4.0/docs/BETA_GUIDE.md#safe-upgrade-from-593) before replacing the card.

## Find an action without leaving the player

- Panorama brings consistent glass surfaces, clearer menus and steadier panel sizing on phones and tablets. The player stays in view on wide screens. Beyond can provide the navigation without an empty second dock.
- Open **Actions** to browse by topic or search by keyword. Contextual shortcuts bring relevant controls forward. Pin up to four favorites to keep them close. These pins stay on this device for the current user and card, separate from synced Radio and Quick Play shortcuts.
- Clearer shuffle, repeat and favorite states, improved keyboard navigation and right-to-left layouts. The familiar action wheel remains available.

## Browse, discover and play

- Return to your place in the library within the session. Filter by music source where supported. The filter uses sources exposed by MA, so folders on a single share may still appear together.
- Improved search feedback and catalog matching across linked tracks, albums and alternate releases. Explore artist biographies, singles, related artwork, lyrics and listening statistics when available. Supported HTTPS previews are opt-in.
- Larger queue covers, a smaller drag handle and separate queue commands and tracks make reordering easier. Save the queue as a playlist, optionally leaving out autoplay additions.
- Play All starts with the first selection while the remaining tracks are added in order. Playlist shuffle uses native support where available. Transferring a paused queue keeps it paused.

## Share the dashboard and move between rooms

- **Family setup** lets different signed-in HA users open the same dashboard with their own MA identity, Engine profile and preferred player. Configure [Engine assignments](https://github.com/r11a/homeii-flow-engine/blob/v1.4.0/docs/LOCAL_SCENES_AND_INSTANCES.md) to opt in. Shared setups continue to work as before. See [#101](https://github.com/r11a/homeii-music-flow/issues/101).
- Group volume and mute follow the group leader where supported. Individual levels, volume limits and optional level restoration when speakers join are handled separately. Available controls depend on the speaker and MA provider.
- **Players → Phone & CarPlay** helps you hand off to a named player in MA. Enable Local Player in the Music Assistant app for phone playback. CarPlay runs through the MA app. The dashboard card itself stays in Home Assistant.

## Responsiveness and languages

- Reused icons, fewer repeated layout measurements during playback and bounded artwork prefetching reduce unnecessary work. Updated diagnostics and capability checks retain compatibility paths for MA 2.10. Newer features depend on the connected server and user permissions.
- Filled gaps in the English dictionary, extended Turkish coverage and polished Hebrew layouts. Automated string checks now guard the build and release process. Thanks to [@neynefes](https://github.com/neynefes) for the original Turkish translation and to the community for [reporting missing strings](https://github.com/r11a/homeii-music-flow/issues/116).
