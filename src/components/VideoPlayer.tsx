import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

interface VideoPlayerProps {
  src?: string;
  poster?: string;
}

type VideoStatus = "loading" | "ready" | "error";

export default function VideoPlayer({ src, poster }: VideoPlayerProps) {
  const [status, setStatus] = useState<VideoStatus>("loading");
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setStatus(src ? "loading" : "error");
    setPlaying(false);
    setMuted(true);
  }, [src]);

  const playWhenReady = () => {
    if (!ref.current) return;
    ref.current.play().catch(() => {});
  };

  const togglePlay = () => {
    if (!ref.current) return;
    if (playing) {
      ref.current.pause();
    } else {
      ref.current.play().catch(() => {});
    }
  };

  if (!src || status === "error") {
    return (
      <div className="surface flex aspect-video w-full flex-col items-center justify-center gap-3 text-center">
        <span className="text-5xl">🎬</span>
        <p className="text-sm font-semibold text-muted-foreground">Animation coming soon!</p>
        <p className="text-xs text-muted-foreground">
          Drop your MP4 into{" "}
          <code className="rounded bg-secondary px-1 py-0.5">/public/videos/</code>
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/45 bg-black shadow-pop">
      {/* Loading overlay */}
      <AnimatePresence>
        {status === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-secondary"
          >
            <motion.span
              className="text-4xl"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            >
              🎬
            </motion.span>
            <p className="text-sm font-semibold text-muted-foreground">Loading animation…</p>
          </motion.div>
        )}
      </AnimatePresence>

      <video
        key={src}
        ref={ref}
        playsInline
        autoPlay
        preload="metadata"
        poster={poster}
        muted={muted}
        onLoadedData={() => {
          setStatus("ready");
          playWhenReady();
        }}
        onError={() => setStatus("error")}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        className="aspect-video w-full rounded-3xl bg-black object-cover"
        onClick={togglePlay}
      >
        <source src={src} type="video/mp4" />
      </video>

      {/* Custom controls overlay */}
      {status === "ready" && (
        <div className="absolute bottom-0 left-0 right-0 flex items-center gap-3 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-6">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Play"}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            {playing ? (
              <Pause className="size-4 fill-white" />
            ) : (
              <Play className="size-4 fill-white" />
            )}
          </button>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute" : "Mute"}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
