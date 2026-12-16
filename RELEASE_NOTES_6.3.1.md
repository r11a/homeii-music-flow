# HOMEii Music Flow 6.3.1

This patch brings your shortcuts to other dashboards, restores access to configured Smart Home actions and fixes English connection labels in Turkish environments.

## Radio and Quick Play across devices · [#115](https://github.com/r11a/homeii-music-flow/issues/115)

With [Engine 1.3.1](https://github.com/r11a/homeii-flow-engine/releases/tag/v1.3.1), open **Visual editor → Appearance → Radio & Quick Play storage**. You can also set `shortcut_scope` in YAML.

| Value | Where shortcuts appear |
| --- | --- |
| `device` (default) | This browser. Your existing pins stay here. |
| `user` | Devices signed in to the same Home Assistant account. |
| `global` | Everyone in the household. Administrators edit the shared lists. |

Use the same Engine instance, profile and card ID across dashboards, or leave the card ID blank on both. Pin items after selecting the shared scope. Each scope holds five stations and five Quick Play picks. Existing pins are never uploaded automatically. Switch back to Device to see them again.

Visible cards check for changes about every 20 seconds. Hidden cards skip background checks. Reopen Quick Play if the fan was already open. If another dashboard saved first, refresh and retry your edit.

## Smart Home controls · [#113](https://github.com/r11a/homeii-music-flow/issues/113)

Enabled power and auxiliary buttons now appear in the **Actions fan** and **All actions** in Immersive and Panorama. Configure up to four controls for equipment such as a DAC or amplifier. Disabled controls stay hidden and Hotel mode restrictions still apply. A missing target for a device action no longer causes playback to stop.

## Language and casing · [#114](https://github.com/r11a/homeii-music-flow/issues/114)

The card uses its selected language for text casing. The English connection screen now uses English casing even when Home Assistant is set to Turkish.

## Installation and rollback

1. Back up Home Assistant. Update HOMEii Flow Engine to 1.3.1 in HACS and restart Home Assistant.
2. Verify the Engine is connected, update HOMEii Music Flow to 6.3.1 and refresh each dashboard. Manual installations should replace the existing module and remove any stale gzip copy.
3. For rollback, restore card 6.3.0 and Engine 1.3.0, restart Home Assistant and refresh each dashboard.

**Upgrading from 5.9.3?** Install and configure the Engine before replacing your card. Follow the [migration instructions](https://github.com/r11a/homeii-music-flow#readme).
