"use client";

import { useState } from "react";
import { VideoPlayer } from "@/components/VideoPlayer";
import Link from "next/link";

const DEFAULT_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const SAMPLE_VAST_TAGS = [
  {
    name: "Single Inline Linear",
    url: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_ad_samples&sz=640x480&cust_params=sample_ct%3Dlinear&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&impl=s&correlator=",
  },
  {
    name: "Single Skippable Inline",
    url: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_preroll_skippable&sz=640x480&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&correlator=",
  },
  {
    name: "Single Redirect Linear",
    url: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_ad_samples&sz=640x480&cust_params=sample_ct%3Dredirectlinear&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&impl=s&correlator=",
  },
];

export default function Home() {
  const [vastTagUrl, setVastTagUrl] = useState<string>("");
  const [videoUrl, setVideoUrl] = useState<string>(DEFAULT_VIDEO_URL);
  const [playerKey, setPlayerKey] = useState<number>(0);

  const handleLoadVideo = (): void => {
    // Force remount of player component by changing key
    setPlayerKey((prev) => prev + 1);
  };

  const handleSelectSample = (url: string): void => {
    setVastTagUrl(url);
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">
            VAST Video.js Test
          </h1>
          {/* <Link
            href="/multi-vast"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Multi-VAST (Coming Soon) →
          </Link> */}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Configuration
          </h2>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="videoUrl"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Video URL
              </label>
              <input
                id="videoUrl"
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter video URL"
              />
            </div>

            <div>
              <label
                htmlFor="vastTagUrl"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                VAST Tag URL
              </label>
              <input
                id="vastTagUrl"
                type="text"
                value={vastTagUrl}
                onChange={(e) => setVastTagUrl(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter VAST tag URL (optional)"
              />
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">
                Sample VAST Tags:
              </p>
              <div className="space-y-2">
                {SAMPLE_VAST_TAGS.map((tag, index) => (
                  <button
                    key={index}
                    onClick={() => handleSelectSample(tag.url)}
                    className="block w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-gray-100 border border-gray-300 rounded-md transition-colors"
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleLoadVideo}
              className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
            >
              Load Video
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Video Player
          </h2>
          {videoUrl ? (
            <VideoPlayer
              key={playerKey}
              videoUrl={videoUrl}
              vastTagUrl={vastTagUrl || undefined}
              options={{
                controls: true,
                fluid: true,
                responsive: true,
              }}
            />
          ) : (
            <div className="aspect-video bg-gray-100 flex items-center justify-center text-gray-500">
              Enter a video URL to start
            </div>
          )}
        </div>

        {/* <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="text-sm font-semibold text-yellow-900 mb-2">
            Note:
          </h3>
          <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
            <li>Pre-roll ads will play before the main video content</li>
            <li>Check browser console for detailed ad loading logs</li>
            <li>Some VAST tags may require specific video player settings</li>
            <li>Ad blockers may prevent ads from loading</li>
          </ul>
        </div>

        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">
            Common Issues:
          </h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>
              <strong>CORS errors:</strong> Some VAST tags may be blocked due to
              cross-origin restrictions
            </li>
            <li>
              <strong>Ad format compatibility:</strong> Not all VAST formats
              are supported in all browsers
            </li>
            <li>
              <strong>Network issues:</strong> Ad servers may be slow or
              unreachable
            </li>
            <li>
              <strong>Browser extensions:</strong> Privacy/security extensions
              may block ad requests
            </li>
          </ul>
        </div> */}
      </div>
    </div>
  );
}
