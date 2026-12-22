# HOMEii Music Flow 6.5.1

This card update works with **Flow Engine 1.5.0**. No engine update is required.

- **Save a speaker group** — In Actions → Players & groups → Player group, administrators can tap **Save** beside the connected speakers, name the group and optionally remember individual volumes on supported engines. The shortcut also appears in Group volume. Saving works even while the preset list is loading.

- **Favorites [#118](https://github.com/r11a/homeii-music-flow/issues/118)** — Tracks show the album name when Music Assistant returns a nested album. Missing names leave the artist on its own.
- **Tablet queue [#119](https://github.com/r11a/homeii-music-flow/issues/119)** — Supported queues expose Crossfade and Autoplay directly in the immersive queue at viewport widths of 600 px and above. The wheel shortcut remains available.
- **Radio artwork [#120](https://github.com/r11a/homeii-music-flow/issues/120)** — Live radio prefers the player's current cover, preserves Cover Art Archive download URLs and tries alternative artwork before showing the placeholder. Verification on the reported TuneIn station is pending.
- **Visuals** — All five previews remain visible. Without MilkDrop, live effects are disabled and setup and refresh controls appear. Administrators with a single recognized Music Assistant panel get a shortcut to the plugin catalog. Other setups link to the official guide.
- **German** — [Frank (@Kuddelsoft)](https://github.com/Kuddelsoft) contributed 1,025 translations in [#121](https://github.com/r11a/homeii-music-flow/pull/121). Discovery now uses the dictionary for “Zeitgenössisch” and “Hebräische Hits”.
- **Turkish** — Thank you [@neynefes](https://github.com/neynefes) for refining the 6.4 and 6.5 translations in [#117](https://github.com/r11a/homeii-music-flow/pull/117).

### Updating

Update Music Flow to **6.5.1** in HACS and refresh your dashboard. For manual installs, keep the matching `flow-milkdrop-650.js` alongside `homeii-music-flow.js`.

Thanks to [@Kuddelsoft](https://github.com/Kuddelsoft) for the detailed reports and examples.
