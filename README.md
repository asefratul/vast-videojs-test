# VAST Video.js Test Application

A Next.js application for testing VAST tag integration with Video.js and Google IMA SDK.

## Features

- **VAST Pre-roll Ads**: Test single VAST tag loading with pre-roll ads
- **Video.js Integration**: Professional HTML5 video player
- **Google IMA SDK**: Industry-standard ad serving with videojs-ima plugin
- **Sample VAST Tags**: Pre-configured Google IMA sample tags for testing
- **Custom VAST URLs**: Support for your own VAST tag URLs
- **Real-time Error Reporting**: Comprehensive error messages and ad lifecycle logging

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
2. Enter a video URL (default: Big Buck Bunny sample video)
3. Choose a sample VAST tag or enter your own VAST tag URL
4. Click "Load Video" to initialize the player
5. The pre-roll ad will play before the main video content

## Technical Stack

- **Next.js 16**: React framework with App Router and Turbopack
- **React 19**: Latest React version
- **Video.js 8.x**: HTML5 video player
- **videojs-contrib-ads 7.x**: Ad framework for Video.js
- **videojs-ima 2.x**: Google IMA SDK plugin for Video.js
- **TypeScript 5**: Type-safe development
- **Tailwind CSS 3**: Utility-first styling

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

```typescript
player.src({
  src: videoUrl,
  type: "video/mp4",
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

The application includes sample VAST tags from Google IMA:

- **Single Inline Linear**: Standard linear VAST ad
- **Single Skippable Inline**: Skippable video ad
- **Single Redirect Linear**: VAST wrapper that redirects to another VAST

You can also use your own VAST tag URLs for testing.

## Common Issues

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
│   │   ├── globals.css           # Tailwind CSS
│   │   └── multi-vast/           # Placeholder for future features
│   ├── components/
│   │   └── VideoPlayer.tsx       # Video.js + IMA integration
│   └── types/
│       └── videojs-ima.d.ts      # TypeScript definitions
├── package.json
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

