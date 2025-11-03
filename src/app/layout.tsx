import type { Metadata } from "next";
import "./globals.css";
import "video.js/dist/video-js.css";
import "videojs-contrib-ads/dist/videojs-contrib-ads.css";
import "videojs-ima/dist/videojs.ima.css";

export const metadata: Metadata = {
  title: "VAST Video.js Test",
  description: "Testing VAST tags with Video.js and Google IMA SDK",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          async
          src="https://imasdk.googleapis.com/js/sdkloader/ima3.js"
        ></script>
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

