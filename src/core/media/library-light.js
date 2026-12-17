import { tunePaletteColor } from "../theme/palette.js";

// Sample only decoded, origin-clean artwork. A 6px swatch keeps the library
// independent of backdrop extraction and never requests a second image.
const tints = new Map();
export function sleeveTint(image) {
  const url = image.currentSrc || image.src;
  if (!url || !image.naturalWidth) return "";
  if (tints.has(url)) return tints.get(url);
  try {
    const doc = image.ownerDocument;
    if (new URL(url, doc.baseURI).origin !== doc.location.origin) return "";
    const canvas = doc.createElement("canvas");
    canvas.width = canvas.height = 6;
    const context = canvas.getContext("2d", {willReadFrequently:true});
    if (!context) return "";
    context.drawImage(image,0,0,6,6);
    const {data} = context.getImageData(0,0,6,6);
    let best = 14, rgb;
    for (let i=0; i<data.length; i+=4) {
      if (data[i+3] < 150) continue;
      const r=data[i], g=data[i+1], b=data[i+2];
      const high=Math.max(r,g,b), low=Math.min(r,g,b);
      const score=high-low-Math.abs(high+low-255)*.24;
      if (score > best) { best=score; rgb=[r,g,b]; }
    }
    const tint = rgb ? "rgb("+tunePaletteColor(rgb,{minSaturation:.68,minLightness:.5,maxLightness:.62}).join(",")+")" : "";
    if (tints.size >= 120) tints.delete(tints.keys().next().value);
    tints.set(url,tint);
    return tint;
  } catch { return ""; }
}

function lightCover(event) {
  const image = event.target;
  if (image?.localName !== "img") return;
  const entry = image.closest(".media-entry, .artist-detail-hero, .album-detail-player");
  if (!entry || !entry.closest(".player-design-immersive:not(.performance-lite)")) return;
  const tint = sleeveTint(image);
  if (tint) entry.style.setProperty("--sleeve-light", tint);
  else entry.style.removeProperty("--sleeve-light");
}

export function watchLibraryArtwork(body) {
  // A capturing listener also covers virtual rows and later search results.
  body?.addEventListener?.("load",lightCover,true);
}

export function syncLibraryPlaying(card, root, player, queueItem, force = false) {
  if (!root?.querySelectorAll) return;
  const media = queueItem?.media_item || queueItem;
  const playing = player?.state === "playing";
  const key = playing ? [player.attributes?.media_content_id,media?.uri,media?.album?.uri,
    queueItem?.context?.uri,media?.artists?.[0]?.uri].filter(Boolean) : [];
  const signature = key.join("\n");
  if (!force && card._libraryPlayingKey === signature) return;
  card._libraryPlayingKey = signature;
  for (const button of root.querySelectorAll(".media-entry [data-media-play], .media-detail-track-row [data-media-detail-action='play']")) {
    const row = button.closest(".media-entry,.media-detail-track-row");
    const active = key.includes(button.dataset.mediaPlay || button.dataset.mediaUri);
    row.classList.toggle("library-live",active);
    if (active) button.setAttribute("aria-current","true");
    else button.removeAttribute("aria-current");
  }
}
