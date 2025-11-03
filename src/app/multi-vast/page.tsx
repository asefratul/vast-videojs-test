"use client";

import Link from "next/link";

// TODO: Implement multi-VAST testing with pre-roll, mid-roll, and post-roll ads
// This will require additional configuration and IMA SDK setup

export default function MultiVastPage() {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Back to Basic Test
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Multi-VAST Test
        </h1>

        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="max-w-md mx-auto">
            <div className="text-6xl mb-4">🚧</div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Coming Soon
            </h2>
            <p className="text-gray-600 mb-6">
              This page will allow testing of multiple ad types including
              pre-roll, mid-roll, and post-roll ads using VAST tags.
            </p>
            <div className="text-left bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">
                Planned Features:
              </h3>
              <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                <li>Pre-roll ads (before video starts)</li>
                <li>Mid-roll ads (during video playback)</li>
                <li>Post-roll ads (after video ends)</li>
                <li>Multiple VAST tag configuration</li>
                <li>Ad pod support</li>
                <li>Advanced IMA SDK settings</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

