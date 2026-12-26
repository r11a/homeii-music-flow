**Choose the active speaker from another dashboard, keep local playback selected after reconnecting, and see more track covers on live radio.**

## Update through HACS

1. For the full radio artwork fix, install [Flow Engine 1.5.1](https://github.com/r11a/homeii-flow-engine/releases/tag/v1.5.1) under Integrations and restart Home Assistant.
2. Update the Music Flow dashboard card to **6.5.2** and reload your dashboards or reopen the Companion app.

The card also works with Engine 1.5.0. Your existing configuration stays valid.

## Choose a player from another dashboard

Enable **Follow changes to the active player helper** in the card editor, or add these lines to your existing card. Use the ID of your own text helper. [#123](https://github.com/r11a/homeii-music-flow/issues/123)

```yaml
active_player_helper_entity: input_text.homeii_flow_active_player
active_player_helper_follow: true
```

When an automation or another dashboard changes the helper to an available player shown in Flow, the card selects that player. Playback and queues stay where they are. The setting defaults to off, so existing helpers keep their write-only behavior. Invalid or excluded players are ignored. Explicit URL selections and playback locks retain priority.

## Playback and library fixes

- **Play on this device** refreshes the player list after connecting or reconnecting. Flow recognizes a renamed local player and respects a newer manual selection. On iOS, local media playback now lets the audio route choose its sample rate. This targets the Bluetooth slowdown reported on iPad. Confirmation on the affected hardware is still pending. [#122](https://github.com/r11a/homeii-music-flow/issues/122)
- **Radio artwork** tries a matching Cover Art Archive URL from Home Assistant when the Engine image fails, before falling back to the station logo. Engine 1.5.1 also handles supported archive mirror redirects. [#120](https://github.com/r11a/homeii-music-flow/issues/120)
- **Sonos groups** can be recognized from a member's sync target when the coordinator omits its member list. Static groups remain separate. The original Sonos app setup still needs confirmation. [#96](https://github.com/r11a/homeii-music-flow/issues/96)
- **File libraries** with missing provider type information retain their own source identity and filter, including when two sources share a display name. The separate My Media for Alexa playback report remains under investigation. [#72](https://github.com/r11a/homeii-music-flow/issues/72)

Thanks to everyone who shared examples, diagnostic details and hardware test results.
