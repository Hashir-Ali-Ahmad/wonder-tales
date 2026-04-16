"use client";

import { useEffect, useState, use, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Film, Play } from "lucide-react";

interface CartoonData {
  _id: string;
  title: string;
  category: string;
  videoUrl: string;
  duration: number;
  language: string;
}

/**
 * Extract YouTube video ID from various URL formats, or return null
 * if it's not a YouTube URL (i.e., a direct video file).
 */
function getYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ];
  for (const p of patterns) {
    const match = url.match(p);
    if (match) return match[1];
  }
  return null;
}

export default function CartoonPlayer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [cartoon, setCartoon] = useState<CartoonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const savedRef = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/child/cartoons");
        const all = await res.json();
        const match = all.find((c: CartoonData) => c._id === id);
        setCartoon(match || null);
      } catch {
        // handled by null check
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const saveWatch = async (percent: number) => {
    await fetch(`/api/child/cartoons/${id}/watch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completedPercent: Math.round(percent) }),
    }).catch(() => {});
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const percent = (videoRef.current.currentTime / videoRef.current.duration) * 100;
    if (percent >= 90 && !savedRef.current) {
      savedRef.current = true;
      saveWatch(percent);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center">
        <Film className="text-purple-500 animate-bounce mb-4" size={64} />
        <p className="text-2xl font-black text-[#4D455D]">Loading cartoon...</p>
      </div>
    );
  }

  if (!cartoon) {
    return (
      <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-3xl font-black text-[#4D455D] mb-4">Cartoon not found</h2>
        <Link href="/child/cartoons" className="bg-purple-500 text-white px-8 py-4 rounded-2xl font-bold">
          Back to Cartoons
        </Link>
      </div>
    );
  }

  const youtubeId = getYouTubeId(cartoon.videoUrl);

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 md:p-12">
      <header className="max-w-5xl mx-auto flex items-center justify-between mb-6">
        <Link
          href="/child/cartoons"
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl font-bold text-purple-600 shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} /> Back
        </Link>
        <h1 className="text-xl font-black text-[#4D455D] truncate px-4">{cartoon.title}</h1>
        <div className="w-16"></div>
      </header>

      <div className="max-w-5xl mx-auto bg-black rounded-3xl overflow-hidden shadow-2xl">
        {youtubeId ? (
          /* YouTube embed — works everywhere, fast CDN, no CORS issues */
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
            className="w-full aspect-video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={cartoon.title}
          />
        ) : videoError ? (
          <div className="aspect-video flex flex-col items-center justify-center bg-gray-900 text-white p-8 text-center">
            <Film className="text-gray-500 mb-4" size={64} />
            <h3 className="text-xl font-black mb-2">Video could not be loaded</h3>
            <p className="text-gray-400 mb-6">The video file may be unavailable.</p>
            <button
              onClick={() => {
                setVideoError(false);
                videoRef.current?.load();
              }}
              className="flex items-center gap-2 bg-purple-500 text-white px-6 py-3 rounded-2xl font-bold"
            >
              <Play size={18} /> Try Again
            </button>
          </div>
        ) : (
          <video
            ref={videoRef}
            controls
            preload="auto"
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => saveWatch(100)}
            onError={() => setVideoError(true)}
            className="w-full aspect-video"
            playsInline
          >
            <source src={cartoon.videoUrl} type="video/mp4" />
          </video>
        )}
      </div>

      <div className="max-w-5xl mx-auto mt-6 bg-white p-6 rounded-3xl shadow-sm border border-[#E5E5E5]">
        <h2 className="text-2xl font-black text-[#4D455D] mb-2">{cartoon.title}</h2>
        <div className="flex gap-4 text-sm font-bold text-[#707070] uppercase">
          <span>{cartoon.category}</span>
          <span>{cartoon.language}</span>
        </div>
      </div>
    </div>
  );
}
