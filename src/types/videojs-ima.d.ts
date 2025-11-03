import videojs from "video.js";

declare module "video.js" {
  export interface VideoJsPlayer {
    ima: (options?: ImaOptions) => void;
  }
}

export interface ImaOptions {
  adTagUrl?: string;
  id?: string;
  adsRenderingSettings?: {
    restoreCustomPlaybackStateOnAdBreakComplete?: boolean;
    enablePreloading?: boolean;
  };
  debug?: boolean;
  disableCustomPlaybackForIOS10Plus?: boolean;
  showControlsForJSAds?: boolean;
}

export interface AdEvent {
  type: string;
  [key: string]: unknown;
}

