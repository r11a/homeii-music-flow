<p align="center"><img src="https://raw.githubusercontent.com/r11a/homeii-music-flow/main/docs/media/music-flow-650-concept.png" width="100%" alt="HOMEii Music Flow listening room concept. A tablet shows No Scrubs and the queue beside a phone browsing playlists."></p>

<p align="center"><strong>HOMEii Music Flow</strong> brings Music Assistant to your Home Assistant dashboard.</p>
<p align="center"><a href="#install-with-hacs">Install</a> · <a href="docs/README.md">User guide</a> · <a href="docs/BETA_UPGRADE_HE.md">התקנה בעברית</a> · <a href="https://github.com/r11a/homeii-music-flow/releases/tag/v6.5.2">Release notes</a></p>

## What’s new in 6.5.2

Choose a speaker from another dashboard with [optional helper following](docs/playback.md#follow-changes-from-another-dashboard). This update also improves local player selection, Sonos group detection, library filters and radio artwork.

## Listening features

- **My Flow** builds up to seven mixes from your library and listening history. Preview any mix without interrupting the song. Find it under **Actions → Smart listening → My Flow**.
- **Insights** compares your last two weeks of listening, with album covers, daily minutes and a breakdown by room. Turn on optional room learning for morning and evening mixes.
- **Visuals** lets you choose soft Ambient lighting, Live Wave or MilkDrop behind the player or in full screen. [See the options](artifacts/visuals-650.jpg)
- **Quick Play** now has a **+** button. Pin up to five tracks, albums, artists, playlists or stations straight from your library.

<details>
<summary>Explore the playlist library, phone player and Insights</summary>

<p align="center"><img src="artifacts/panorama-650.jpg" width="100%" alt="The playlist library in Panorama with No Scrubs playing"></p>
<p align="center"><img src="artifacts/player-650.jpg" width="31%" alt="Mobile player with waveform seeking"> <img src="artifacts/playlist-650.jpg" width="31%" alt="Ocean Drive, a 34-track playlist on the phone"> <img src="artifacts/stats-650.jpg" width="31%" alt="My Flow weekly listening chart"></p>
<sub>These previews use real album covers with sample playlists and listening data. Album artwork belongs to its respective owners.</sub>

</details>

## Install with HACS

1. Install [Flow Engine 1.5.1](https://github.com/r11a/homeii-flow-engine/releases/tag/v1.5.1) as an **Integration**. Restart Home Assistant, connect the Engine to Music Assistant and verify your players.
2. [Add Music Flow to HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=r11a&repository=homeii-music-flow&category=plugin) as a **Dashboard** repository. Download **6.5.2** and refresh your dashboard.
3. Add **HOMEii Music Flow** to the dashboard. Choose **Panorama** for the layout above.

**Upgrading from 5.9.3?** [Back up and configure the Engine first](docs/INSTALL_STEP_BY_STEP.md). Keep the old card until the Engine is connected.

**Music Assistant 2.11** supports the core player. You need the official MA integration and API schema 63+. Live effects require the MA MilkDrop provider and a compatible stream. Endless Mix requires the Radio Playlist provider.

[Manual setup](docs/INSTALL_STEP_BY_STEP.md#7-install-or-upgrade-the-card) · [Troubleshooting](docs/troubleshooting.md) · [Report an issue](https://github.com/r11a/homeii-music-flow/issues) · [Credits](docs/credits.md) · [Sponsor](https://github.com/sponsors/r11a)
