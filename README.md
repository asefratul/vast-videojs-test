# VAST Video.js Test Application

A Next.js application for testing VAST tag integration with Video.js and Google IMA SDK.

**Live Demo**: [https://aj-vast-videojs-streamer.vercel.app/](https://aj-vast-videojs-streamer.vercel.app/)

## Features

- **VAST Pre-roll Ads**: Test single VAST tag loading with pre-roll ads
- **Video.js Integration**: Professional HTML5 video player
- **Google IMA SDK**: Industry-standard ad serving with videojs-ima plugin
- **Sample VAST Tags**: Pre-configured Google IMA sample tags, selectable from a dropdown (the raw tag URLs are never rendered to the page)
- **Custom VAST URLs**: Optional opt-in field for testing your own VAST tag URLs
- **Automatic Source MIME Detection**: Video `type` is inferred from the URL extension (MP4, WebM, Ogg, HLS, DASH) instead of being hardcoded
- **Real-time Error Reporting**: Core playback errors (bad/unreachable source, decode failures) and ad lifecycle errors are both surfaced in the UI, not just the console

## Getting Started

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

Open [http://localhost:3005](http://localhost:3005) in your browser.

### Build

```bash
pnpm build
pnpm start
```

## Usage

1. Open the homepage at `http://localhost:3005`
2. Enter a video URL (default: a Big Buck Bunny sample MP4 hosted on `test-videos.co.uk`)
3. Pick an ad from the **Ad (VAST Tag)** dropdown, or click "Use a custom VAST tag URL instead" to reveal a field for your own tag
4. Click "Load Video" to initialize the player
5. The pre-roll ad will play before the main video content

> **Note:** The dropdown only exposes sample names, never the underlying VAST tag URLs — the URLs are resolved internally and are not rendered into the page.

## Technical Stack

- **Next.js `^16.2.6`**: React framework with App Router and Turbopack. Pinned to `16.2.6+` because earlier `16.x` releases are affected by [Vercel's May 2026 security advisories](https://vercel.com/changelog/next-js-may-2026-security-release) (RSC DoS, middleware/proxy bypass, SSRF, cache poisoning, XSS) — do not downgrade below this floor
- **React 19**: Latest React version
- **Video.js 8.x**: HTML5 video player
- **videojs-contrib-ads 7.x**: Ad framework for Video.js
- **videojs-ima 2.x**: Google IMA SDK plugin for Video.js
- **TypeScript 5**: Type-safe development
- **Tailwind CSS 3**: Utility-first styling
- **shadcn/ui + Radix UI (`@radix-ui/react-select`)**: Accessible, animated dropdown component (`src/components/ui/select.tsx`), styled via `class-variance-authority`/`tailwind-merge` and `lucide-react` icons

## How VAST Works with Video.js

### Architecture

The integration uses three key libraries:

1. **Video.js**: Core HTML5 video player
2. **videojs-contrib-ads**: Ad framework that manages ad playback states
3. **videojs-ima**: Google IMA SDK wrapper for Video.js that handles VAST/VPAID

### Setup Process

#### 1. Initialize Video.js Player

```typescript
const player = videojs(videoElement, {
  controls: true,
  fluid: true,
  responsive: true,
  preload: "auto",
});
```

#### 2. Initialize IMA Plugin (BEFORE setting source)

**Critical**: The IMA plugin must be initialized immediately after creating the player and **before** setting any video source:

```typescript
player.ima({
  adTagUrl: vastTagUrl, // Your VAST tag URL
  debug: true,
  disableCustomPlaybackForIOS10Plus: true,
  showControlsForJSAds: true,
  adsRenderingSettings: {
    restoreCustomPlaybackStateOnAdBreakComplete: true,
    enablePreloading: false,
  },
});
```

#### 3. Set Video Source (AFTER IMA initialization)

The MIME `type` is inferred from the URL's file extension rather than hardcoded, since the UI lets testers paste arbitrary video URLs (MP4, WebM, Ogg, HLS `.m3u8`, or DASH `.mpd`):

```typescript
player.src({
  src: videoUrl,
  type: guessMimeType(videoUrl), // falls back to "video/mp4" if unrecognized
});
```

### Playback Error Handling

Beyond ad lifecycle errors, the player also listens for core Video.js `error` events — e.g. an unreachable URL, a source the browser can't decode (`MEDIA_ERR_SRC_NOT_SUPPORTED`), or a network failure. These are mapped to human-readable messages and shown in the UI instead of only being logged to the console:

```typescript
player.on("error", () => {
  const mediaError = player.error();
  const message = MEDIA_ERROR_MESSAGES[mediaError?.code] ?? "The video failed to load for an unknown reason.";
  setError(`Video error (code ${mediaError?.code}): ${message}`);
});
```

### Event Handling

The application listens to key ad lifecycle events:

```typescript
player.on("ads-request", () => {
  // Ad request started
});

player.on("ads-load", () => {
  // Ads loaded successfully
});

player.on("ads-ad-started", () => {
  // Ad playback started
});

player.on("ads-ad-ended", () => {
  // Ad playback ended
});

player.on("adserror", (event) => {
  // Ad error occurred
  const error = event.data.AdError;
  console.error(error.getMessage());
});
```

### CSS Requirements

The application imports three CSS files in the correct order:

```typescript
import "video.js/dist/video-js.css";
import "videojs-contrib-ads/dist/videojs-contrib-ads.css";
import "videojs-ima/dist/videojs.ima.css";
```

### Google IMA SDK

The IMA SDK is loaded via CDN in the layout:

```html
<script async src="https://imasdk.googleapis.com/js/sdkloader/ima3.js"></script>
```

## VAST Tag Testing

Sample VAST tags are chosen from the **Ad (VAST Tag)** dropdown (built with shadcn/ui's Radix-based `Select` — see `src/components/ui/select.tsx`):

- **No ad (play video only)**: Skips ad playback entirely
- **Single Inline Linear**: Standard linear VAST ad
- **Single Skippable Inline**: Skippable video ad
- **Single Redirect Linear**: VAST wrapper that redirects to another VAST

The dropdown only ever displays the sample *name* — the tag URL itself is resolved from an internal lookup (`SAMPLE_VAST_TAGS`) and is never rendered as visible text. To test a tag of your own, click "Use a custom VAST tag URL instead" to reveal a plain text field (this disables the dropdown until toggled back).

## Common Issues

### Video Source Errors

- **`MEDIA_ERR_SRC_NOT_SUPPORTED` (code 4)**: The browser couldn't decode the response as video. Common causes:
  - The URL returns an error page (e.g. HTML/XML) instead of a video file — check the response with `curl -I <url>` and confirm `content-type` is a video type and the status is `200`
  - The MIME `type` sent to `player.src()` doesn't match the actual file format
  - The host requires auth, CORS headers, or has revoked public access (this app's original default sample — Google's legacy `commondatastorage.googleapis.com/gtv-videos-bucket` — now returns `403` for this exact reason, which is why the default was switched to `test-videos.co.uk`)
  - These errors now surface directly in the UI (not just the console) via the `player.on("error")` handler described above

### Ad Loading Errors

- **Error 303**: No ads available in VAST response - This usually means:
  - No ad inventory available
  - Geographic restrictions
  - Ad campaign expired or inactive
  
### Initialization Issues

- **"videojs-contrib-ads has not seen a loadstart event"**: IMA was initialized too late
  - Solution: Initialize IMA immediately after creating the player, before setting source

- **"player.ads is not a function"**: Missing videojs-contrib-ads dependency
  - Solution: Install and import `videojs-contrib-ads`

### Browser Issues

- Ad blockers will prevent ads from loading
- Check browser console for detailed error messages
- Some VAST tags may have CORS restrictions

## Debugging

Enable debug mode for detailed logging:

```typescript
player.ima({
  adTagUrl: vastTagUrl,
  debug: true, // Enable verbose logging
});
```

Check browser console for:
- Ad request lifecycle
- VAST XML responses
- IMA SDK errors
- Network issues

## Project Structure

```
apps/vast-videojs-test/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Homepage with VAST testing
│   │   ├── layout.tsx            # Root layout with IMA SDK script
│   │   ├── globals.css           # Tailwind CSS + shadcn/ui design tokens
│   │   └── multi-vast/           # Placeholder for future features
│   ├── components/
│   │   ├── VideoPlayer.tsx       # Video.js + IMA integration, source/error handling
│   │   └── ui/
│   │       └── select.tsx        # shadcn/ui Select (Radix UI primitives)
│   ├── lib/
│   │   └── utils.ts              # `cn()` Tailwind class-merging helper
│   └── types/
│       └── videojs-ima.d.ts      # TypeScript definitions
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
```

## Future Enhancements

- Mid-roll and post-roll ad support (requires ad scheduling)
- Ad pod configuration (multiple ads in sequence)
- VMAP support (Video Multiple Ad Playlist)
- Ad performance metrics and analytics
- Advanced IMA SDK settings
- VPAID support

## License

Private - Internal testing only

