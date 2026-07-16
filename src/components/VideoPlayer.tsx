"use client";

import { useEffect, useRef, useState } from "react";
import videojs from "video.js";
import "videojs-contrib-ads";
import "videojs-ima";

const MIME_TYPES_BY_EXTENSION: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  webm: "video/webm",
  ogv: "video/ogg",
  m3u8: "application/x-mpegURL",
  mpd: "application/dash+xml",
};

function guessMimeType(url: string): string {
  const cleanUrl = url.split(/[?#]/)[0];
  const extension = cleanUrl.split(".").pop()?.toLowerCase() ?? "";
  return MIME_TYPES_BY_EXTENSION[extension] ?? "video/mp4";
}

const MEDIA_ERROR_MESSAGES: Record<number, string> = {
  1: "Playback was aborted.",
  2: "A network error caused the video download to fail.",
  3: "The video could not be decoded (corrupt or unsupported encoding).",
  4: "The video source is not supported. Check the URL is reachable, publicly accessible, and points directly to a playable video file (not an error page or redirect).",
};

export interface VideoPlayerProps {
  videoUrl: string;
  vastTagUrl?: string;
  options?: {
    autoplay?: boolean;
    controls?: boolean;
    fluid?: boolean;
    responsive?: boolean;
  };
}

export function VideoPlayer({
  videoUrl,
  vastTagUrl,
  options = {},
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [adPlaying, setAdPlaying] = useState<boolean>(false);

  useEffect(() => {
    // Make sure Video.js player is only initialized once
    if (!playerRef.current && videoRef.current) {
      const videoElement = document.createElement("video-js");
      videoElement.classList.add("vjs-big-play-centered");
      videoRef.current.appendChild(videoElement);

      // Initialize player WITHOUT sources first
      const player: any = (playerRef.current = videojs(videoElement, {
        controls: options.controls ?? true,
        autoplay: options.autoplay ?? false,
        fluid: options.fluid ?? true,
        responsive: options.responsive ?? true,
        preload: "auto",
      }));

      // Surface core playback errors (bad/unreachable src, unsupported
      // format, decode failures) in the UI instead of leaving them as an
      // unhandled console error with no user-facing feedback.
      player.on("error", () => {
        const mediaError = player.error();
        const code = mediaError?.code;
        const message =
          (code && MEDIA_ERROR_MESSAGES[code]) ||
          mediaError?.message ||
          "The video failed to load for an unknown reason.";

        console.error("Video.js player error:", mediaError);
        setError(`Video error (code ${code ?? "?"}): ${message}`);
        setAdPlaying(false);
      });

      // Initialize IMA plugin IMMEDIATELY if VAST tag URL is provided
      // This must happen before setting the source
      if (vastTagUrl) {
        try {
          player.ima({
            adTagUrl: vastTagUrl,
            debug: true,
            disableCustomPlaybackForIOS10Plus: true,
            showControlsForJSAds: true,
            adsRenderingSettings: {
              restoreCustomPlaybackStateOnAdBreakComplete: true,
              enablePreloading: false,
            },
          });

          // Add event listeners for ads
          player.on("ads-request", () => {
            console.log("Ad request started");
          });

          player.on("ads-load", () => {
            console.log("Ads loaded successfully");
          });

          player.on("ads-ad-started", () => {
            console.log("Ad playback started");
            setAdPlaying(true);
            setError(null);
          });

          player.on("ads-ad-ended", () => {
            console.log("Ad playback ended");
            setAdPlaying(false);
          });

          player.on("ads-manager", () => {
            console.log("Ads manager loaded");
          });

          player.on("ads-pod-started", () => {
            console.log("Ad pod started");
          });

          player.on("ads-pod-ended", () => {
            console.log("Ad pod ended");
          });

          player.on("adserror", (event: any) => {
            console.error("Ad error event:", event);

            // Extract error details from IMA SDK
            let errorMessage = "Unknown ad error";

            if (event?.data) {
              const adError = event.data.AdError || event.data;
              console.error("Ad error data:", adError);

              if (typeof adError?.getMessage === "function") {
                errorMessage = adError.getMessage();
              } else if (typeof adError?.getErrorCode === "function") {
                errorMessage = `Ad Error Code: ${adError.getErrorCode()}`;
              } else if (adError?.message) {
                errorMessage = adError.message;
              } else if (adError?.type) {
                errorMessage = `Ad Error Type: ${adError.type}`;
              } else {
                errorMessage = JSON.stringify(adError);
              }
            }

            console.error("Parsed ad error:", errorMessage);
            setError(`Ad error: ${errorMessage}`);
            setAdPlaying(false);
          });

          player.on("adtimeout", () => {
            console.error("Ad timeout");
            setError("Ad request timed out");
            setAdPlaying(false);
          });
        } catch (err) {
          console.error("Error initializing IMA:", err);
          setError(
            `Failed to initialize ads: ${
              err instanceof Error ? err.message : "Unknown error"
            }`
          );
        }
      }

      // NOW set the source after IMA is initialized
      player.src({
        src: videoUrl,
        type: guessMimeType(videoUrl),
      });
    }
  }, [videoUrl, vastTagUrl, options]);

  // Dispose the Video.js player when the component unmounts
  useEffect(() => {
    const player = playerRef.current;

    return () => {
      if (player && !player.isDisposed()) {
        player.dispose();
        playerRef.current = null;
      }
    };
  }, []);

  return (
    <div className="w-full">
      <div ref={videoRef} className="w-full" />
      {adPlaying && (
        <div className="mt-2 p-2 bg-green-100 border border-green-300 rounded text-sm text-green-800">
          Ad is playing...
        </div>
      )}
      {error && (
        <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-800">
          {error}
        </div>
      )}
    </div>
  );
}

