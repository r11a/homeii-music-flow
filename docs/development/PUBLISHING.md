# Publishing Checklist

## 1. Prepare the GitHub repository

- Create or use a public GitHub repository named `homeii-music-flow`.
- Confirm the GitHub repository has a short description and relevant topics such as `home-assistant`, `hacs`, `lovelace`, `music-assistant`, `sendspin`, and `dashboard-card`.
- Push the full repository contents, including:
  - `README.md`
  - `LICENSE`
  - `hacs.json`
  - `dist/homeii-music-flow.js`
  - `dist/localization/`
  - `dist/sendspin-js/`
  - `dist/vendor/embla-carousel.umd.js`
  - `dist/homeii-flow-logo.svg`
  - `docs/brand/homeii-flow-logo.svg`
  - `src/sendspin-js/`
  - `vendor/embla-carousel.umd.js`
  - `.github/workflows/validate.yml`
- Check the README preview on desktop and mobile, including the installation link and current release highlights.

## 2. Create a release

- Run `npm run check`, `npm run build` and `npm run package:local`. Verify the committed distribution matches the build.
- Update `docs/releases/CHANGELOG.md` and create `docs/releases/RELEASE_NOTES_X.Y.Z.md` using the exact package version without the v prefix.
- Publish and verify the matching Engine before the card.
- Push the matching `vX.Y.Z` tag. The release workflow validates the version, reads the notes and attaches built assets and checksums. Verify prerelease tags remain marked as prereleases.

## 3. Verify repository files after publishing

- Confirm `hacs.json` still points to `homeii-music-flow.js`.
- Confirm `dist/homeii-music-flow.js` matches the released runtime.
- Confirm `dist/localization/` includes English, Hebrew, Danish, German, Spanish, French, Italian, Lithuanian, Brazilian Portuguese, Dutch, Turkish, and Simplified Chinese dictionaries.
- Confirm `dist/sendspin-js/` exists for the local Sendspin browser player.
- Confirm `dist/vendor/embla-carousel.umd.js` exists for mobile swipe support.
- Confirm `dist/homeii-flow-logo.svg` and `docs/brand/homeii-flow-logo.svg` exist.
- Confirm the HACS validation workflow is enabled on GitHub.
- Confirm the README requirements section still matches the current release.
- Confirm the documentation explains Engine-owned MA credentials and the authenticated `This device` flow.

## 4. Add the repository to HACS as a custom repository

- Quick link:

`https://my.home-assistant.io/redirect/hacs_repository/?owner=r11a&repository=homeii-music-flow&category=plugin`

- Open Home Assistant.
- Open HACS.
- Open the menu and choose `Custom repositories`.
- Add the GitHub repository URL.
- Choose repository type `Dashboard`.
- Download the repository through HACS.

## 5. Verify the installed resource

If HACS does not add the resource automatically, add:

`/hacsfiles/homeii-music-flow/homeii-music-flow.js`

Then use the card with:

```yaml
type: custom:homeii-music-flow
```

## 6. Manual fallback

If you need a manual fallback release path, copy the full contents of:

`dist/`

to:

`/config/www/community/homeii-music-flow/`

Then load:

`/local/community/homeii-music-flow/homeii-music-flow.js?v=6.5.0`

## 7. Final pre-release smoke test

- Load the card after a hard browser refresh.
- Verify main player, compact player, FLOW, Studio, queue, library, actions, settings, lyrics, announcements, history, recommendations, and night mode screens.
- Verify `This device` creates a HOMEii Sendspin browser player and does not select an unrelated browser player.
- Verify phone, tablet, and desktop layouts.
- Verify mobile portrait, mobile landscape, tablet, desktop, kiosk, and visual-editor open/close layout recovery.
- Verify ambient light sync, screensaver idle timing, POWER button behavior, Discovery mode, Up Next, and Night mode controls when enabled.
- Verify light and dark themes.
- Verify HACS install path and manual install path.
