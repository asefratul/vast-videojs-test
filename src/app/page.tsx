"use client";

import { useState } from "react";
import { VideoPlayer } from "@/components/VideoPlayer";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Google's legacy gtv-videos-bucket demo bucket now returns 403 for all
// objects (public read access was revoked), so a dedicated test-video host
// is used instead.
const DEFAULT_VIDEO_URL =
  "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4";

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
] as const;

const NO_AD_OPTION_VALUE = "none";

export default function Home() {
  // Index into SAMPLE_VAST_TAGS as a string, or NO_AD_OPTION_VALUE. Kept
  // separate from the resolved URL so the raw tag link is never rendered
  // into the DOM as visible/selectable text.
  const [selectedSampleIndex, setSelectedSampleIndex] =
    useState<string>(NO_AD_OPTION_VALUE);
  const [showCustomVastInput, setShowCustomVastInput] =
    useState<boolean>(false);
  const [customVastTagUrl, setCustomVastTagUrl] = useState<string>("");
  const [videoUrl, setVideoUrl] = useState<string>(DEFAULT_VIDEO_URL);
  const [playerKey, setPlayerKey] = useState<number>(0);

  const vastTagUrl =
    selectedSampleIndex === NO_AD_OPTION_VALUE
      ? customVastTagUrl
      : SAMPLE_VAST_TAGS[Number(selectedSampleIndex)]?.url;

  const handleLoadVideo = (): void => {
    // Force remount of player component by changing key
    setPlayerKey((prev) => prev + 1);
  };

  const handleSampleChange = (value: string): void => {
    setSelectedSampleIndex(value);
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
                htmlFor="sampleVastTag"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Ad (VAST Tag)
              </label>
              <Select
                value={selectedSampleIndex}
                onValueChange={handleSampleChange}
                disabled={showCustomVastInput}
              >
                <SelectTrigger id="sampleVastTag">
                  <SelectValue placeholder="No ad (play video only)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_AD_OPTION_VALUE}>
                    No ad (play video only)
                  </SelectItem>
                  {SAMPLE_VAST_TAGS.map((tag, index) => (
                    <SelectItem key={index} value={String(index)}>
                      {tag.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <button
                type="button"
                onClick={() => {
                  setShowCustomVastInput((prev) => !prev);
                  setCustomVastTagUrl("");
                  setSelectedSampleIndex(NO_AD_OPTION_VALUE);
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {showCustomVastInput
                  ? "Use a sample tag instead"
                  : "Use a custom VAST tag URL instead"}
              </button>
              {showCustomVastInput && (
                <input
                  id="customVastTagUrl"
                  type="text"
                  value={customVastTagUrl}
                  onChange={(e) => setCustomVastTagUrl(e.target.value)}
                  className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter a custom VAST tag URL"
                />
              )}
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
