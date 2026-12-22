**Save your speaker setup in a tap, reach queue controls faster on tablets, and enjoy Music Flow in German.** This update works with **Flow Engine 1.5.0**. No engine update is required.

## What’s new

- **Save an active speaker group** — Open **Actions → Players & groups → Player group** and tap **Save** beside the connected speakers. Give the group a name and optionally remember each speaker’s volume when supported. Administrators can also save from **Group volume**. Saving now works even while the list of presets is loading.
- **Tablet queue** — Crossfade and Autoplay are available side by side in the immersive queue at widths of 600 px and above when supported by Music Assistant. The wheel shortcut is still available. [#119](https://github.com/r11a/homeii-music-flow/issues/119)
- **MilkDrop setup** — Preview all five visual options before installing MilkDrop. If the plugin is missing, live effects show setup and refresh controls. Administrators with one recognized Music Assistant panel can jump straight to the plugin catalog. Other setups link to the official guide.

## Fixes

- **Favorites** — Tracks now show the album name instead of `[object Object]` when Music Assistant returns nested album details. When no album name is available, the artist appears on its own. [#118](https://github.com/r11a/homeii-music-flow/issues/118)
- **Live radio artwork** — Flow now prioritizes the current track cover, preserves Cover Art Archive download URLs and tries alternative images before showing a placeholder. Confirmation on the reported TuneIn station is still pending. [#120](https://github.com/r11a/homeii-music-flow/issues/120)

## Community spotlight

**Vielen Dank, Frank!** [Frank (@Kuddelsoft)](https://github.com/Kuddelsoft) contributed **1,025 German translations** in [PR #121](https://github.com/r11a/homeii-music-flow/pull/121). His detailed examples also helped us improve Favorites, tablet queue controls and live radio covers. Two discovery labels now use the German dictionary as well.

**Teşekkürler, [@neynefes](https://github.com/neynefes)!** Thank you for refining the Turkish wording across the 6.4 and 6.5 features in [PR #117](https://github.com/r11a/homeii-music-flow/pull/117).

## How to update

Update **HOMEii Music Flow** to **6.5.1** in HACS, then refresh your dashboard. For manual installs, keep `flow-milkdrop-650.js` alongside `homeii-music-flow.js`.

[Full changelog](https://github.com/r11a/homeii-music-flow/compare/v6.5.0...v6.5.1)
