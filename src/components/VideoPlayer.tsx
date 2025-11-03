"use client";

import { useEffect, useRef, useState } from "react";
import videojs from "video.js";
import type { VideoJsPlayer } from "video.js";
import "videojs-contrib-ads";
import "videojs-ima";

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
  const playerRef = useRef<VideoJsPlayer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adPlaying, setAdPlaying] = useState<boolean>(false);

  useEffect(() => {
    // Make sure Video.js player is only initialized once
    if (!playerRef.current && videoRef.current) {
      const videoElement = document.createElement("video-js");
      videoElement.classList.add("vjs-big-play-centered");
      videoRef.current.appendChild(videoElement);

      // Initialize player WITHOUT sources first
      const player = (playerRef.current = videojs(videoElement, {
        controls: options.controls ?? true,
        autoplay: options.autoplay ?? false,
        fluid: options.fluid ?? true,
        responsive: options.responsive ?? true,
        preload: "auto",
      }));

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
          player.on("ads-request" as any, () => {
            console.log("Ad request started");
          });

          player.on("ads-load" as any, () => {
            console.log("Ads loaded successfully");
          });

          player.on("ads-ad-started" as any, () => {
            console.log("Ad playback started");
            setAdPlaying(true);
            setError(null);
          });

          player.on("ads-ad-ended" as any, () => {
            console.log("Ad playback ended");
            setAdPlaying(false);
          });

          player.on("ads-manager" as any, () => {
            console.log("Ads manager loaded");
          });

          player.on("ads-pod-started" as any, () => {
            console.log("Ad pod started");
          });

          player.on("ads-pod-ended" as any, () => {
            console.log("Ad pod ended");
          });

          player.on("adserror" as any, (event: any) => {
            console.error("Ad error event:", event);
            
            // Extract error details from IMA SDK
            let errorMessage = "Unknown ad error";
            
            if (event?.data) {
              const adError = event.data.AdError || event.data;
              console.error("Ad error data:", adError);
              
              if (typeof adError?.getMessage === 'function') {
                errorMessage = adError.getMessage();
              } else if (typeof adError?.getErrorCode === 'function') {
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

          player.on("adtimeout" as any, () => {
            console.error("Ad timeout");
            setError("Ad request timed out");
            setAdPlaying(false);
          });
        } catch (err) {
          console.error("Error initializing IMA:", err);
          setError(`Failed to initialize ads: ${err instanceof Error ? err.message : "Unknown error"}`);
        }
      }

      // NOW set the source after IMA is initialized
      player.src({
        src: videoUrl,
        type: "video/mp4",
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

