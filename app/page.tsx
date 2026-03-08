// app/page.tsx
// Single-file HLS player with Video.js + quality selector + Jump to Live
// Deploy directly to Vercel

import { useEffect, useRef } from 'react';

// ──────────────────────────────────────────────
//   ↓   Paste these two script/style imports in <head> via next/head or just CDN
//   For production you should npm install, but for single-file quick test we use CDN
// ──────────────────────────────────────────────

const HLS_SOURCE = "http://116229191157.rsc.cdn77.cc/5fe4bf4471c8e39b39fb18214e9f5fee0c086a84eb20bc3ec1d30bc0a508c02ecf88b2ac5ea90b8af50c92/mono.m3u8?token=8597f616ae408d9df9f8b3cb0e0c9a0a";

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<any>(null);

  useEffect(() => {
    if (!videoRef.current) return;

    // ──────────────────────────────────────────────
    //  Load Video.js + plugins from CDN (quick & single-file friendly)
    //  In real project → npm install video.js videojs-hls-quality-selector
    // ──────────────────────────────────────────────

    const loadScripts = async () => {
      // Video.js core
      if (!(window as any).videojs) {
        const vjsScript = document.createElement("script");
        vjsScript.src = "https://vjs.zencdn.net/8.10.0/video.min.js";
        document.head.appendChild(vjsScript);

        await new Promise(resolve => { vjsScript.onload = resolve; });
      }

      // Quality selector plugin (v1.2.0 works with v8)
      if (!(window as any).videojs?.getPlugin('hlsQualitySelector')) {
        const qsScript = document.createElement("script");
        qsScript.src = "https://unpkg.com/videojs-hls-quality-selector@1.2.0/dist/videojs-hls-quality-selector.min.js";
        document.head.appendChild(qsScript);

        await new Promise(resolve => { qsScript.onload = resolve; });
      }

      const videojs = (window as any).videojs;

      const player = playerRef.current = videojs(videoRef.current, {
        autoplay: true,
        controls: true,
        muted: true,                    // autoplay needs muted in most browsers
        preload: "auto",
        fluid: true,
        responsive: true,
        playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
        sources: [{
          src: HLS_SOURCE,
          type: "application/x-mpegURL"
        }],
        html5: {
          vhs: {
            overrideNative: true,               // helps on iOS/Safari
            enableLowInitialPlaylist: true,     // start with lowest quality → fast load
            liveSyncDurationCount: 3,
            liveMaxLatencyDurationCount: 6,
          }
        }
      }, () => {
        // Initialize quality selector
        player.hlsQualitySelector?.({
          displayCurrentQuality: true
        });
      });

      // Debug (optional)
      // player.on('error', () => console.error(player.error()?.message));
    };

    loadScripts();

    return () => {
      if (playerRef.current && !playerRef.current.isDisposed()) {
        playerRef.current.dispose();
      }
    };
  }, []);

  const jumpToLive = () => {
    if (playerRef.current?.isLive?.()) {
      playerRef.current.currentTime(playerRef.current.duration() || 0);
      playerRef.current.play();
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-6 text-center tracking-tight">
        Live HLS Stream Player
      </h1>

      <div className="w-full max-w-5xl bg-black rounded-xl overflow-hidden shadow-2xl border border-gray-800">
        <video
          ref={videoRef}
          className="video-js vjs-big-play-centered vjs-theme-city"
          playsInline
        />
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-4">
        <button
          onClick={jumpToLive}
          className="px-7 py-3 bg-red-600 hover:bg-red-700 font-semibold rounded-lg transition shadow-md"
        >
          Jump to Live
        </button>

        <button
          onClick={() => playerRef.current?.play()}
          className="px-7 py-3 bg-green-600 hover:bg-green-700 font-semibold rounded-lg transition shadow-md"
        >
          Play
        </button>

        <button
          onClick={() => playerRef.current?.pause()}
          className="px-7 py-3 bg-gray-700 hover:bg-gray-600 font-semibold rounded-lg transition shadow-md"
        >
          Pause
        </button>
      </div>

      <p className="mt-6 text-gray-400 text-sm text-center max-w-md">
        Quality selector appears in control bar (gear icon) if stream has multiple bitrates.<br />
        Token may expire — update HLS_SOURCE when needed.
      </p>
    </main>
  );
}

// Optional: add to the file if you want Tailwind + basic dark style
// You can also create globals.css and import it in layout.tsx
export const metadata = {
  title: "HLS Live Player – Vercel Single File",
};
