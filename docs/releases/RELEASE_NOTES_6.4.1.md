# HOMEii Music Flow 6.4.1

A small update for anyone who has opened an artist, an album or a playlist and been left waiting for the music service to respond.

## Library browsing

- **Artists and albums** can show albums and tracks already in your Music Assistant library while the full listing loads, when supported by the server. Additional recommendations and alternate versions wait for the main content.
- **Playlists** can show a timestamped preview of the first page from a successful load within the past hour. It must match the same profile, library and sort order. Editing, sorting and starting playback by position require a fresh listing.
- **Retry loading tracks** now checks again after an empty response. If the request times out or hits a rate limit, the card explains the delay.

A first visit to a playlist still needs a response from Music Assistant. If a service limits requests and no preview is available, try again after the delay.

## Updating from 6.4.0

Keep [HOMEii Flow Engine 1.4.0](https://github.com/r11a/homeii-flow-engine/releases/tag/v1.4.0). Update the card in HACS and reload the dashboard on each device. Your configuration stays the same.

For manual installs, replace **homeii-music-flow.js**, replace or remove any stale **.js.gz** copy, and update the version suffix on your existing resource URL. Avoid registering a second copy.
