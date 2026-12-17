"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState, useCallback } from "react";
import { ArrowLeft, Camera, Share2, Bookmark, BookmarkCheck, Lightbulb, Leaf } from "lucide-react";
import VideoPlayer from "@/components/VideoPlayer";
import JourneyTimeline from "@/components/JourneyTimeline";
import Confetti from "@/components/Confetti";
import { getItem } from "@/lib/items";
import { addDiscovery, getHistory } from "@/lib/storage";
import { generateVideoForItem } from "@/lib/api-client";

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const item = getItem(id);
  const [saved, setSaved] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState(item?.video ?? null);

  useEffect(() => {
    if (!item) return;
    // Check if this is a new discovery before recording it
    const history = getHistory();
    const wasNew = !history.some((e) => e.id === id);
    setIsNew(wasNew);
    if (wasNew) setShowConfetti(true);
    setSaved(true);
    addDiscovery(id);
  }, [id, item]);

  useEffect(() => {
    if (!item) {
      setResolvedVideoUrl(null);
      return;
    }

    if (item.video) {
      setResolvedVideoUrl(item.video);
      return;
    }

    let active = true;

    generateVideoForItem({ data: { id: item.id } })
      .then((result) => {
        if (!active) return;
        setResolvedVideoUrl(result?.videoUrl || null);
      })
      .catch(() => {
        if (active) setResolvedVideoUrl(null);
      });

    return () => {
      active = false;
    };
  }, [item]);

  const handleSave = useCallback(() => {
    if (!item) return;
    addDiscovery(item.id);
    setSaved(true);
  }, [item]);

  const handleShare = useCallback(async () => {
    if (!item) return;
    const text = `I just discovered the ${item.name} on Kidora! Every scan tells a story. 🌿`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Kidora — ${item.name}`, text, url: window.location.href });
      } catch {
        // user cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`);
        // Briefly show toast-like feedback (no external dep needed)
        alert("Link copied to clipboard! 🎉");
      } catch {
        // clipboard not available
      }
    }
  }, [item]);

  if (!item) {
    return (
      <main className="bg-eco-gradient flex min-h-screen flex-col items-center justify-center gap-6 px-5 pb-28">
        <span className="text-6xl">🔍</span>
        <h1 className="text-2xl font-extrabold">Item not found</h1>
        <p className="text-sm text-muted-foreground">We don&apos;t recognise that item yet.</p>
        <Link
          href="/scan"
          className="rounded-full bg-primary px-7 py-4 font-extrabold text-primary-foreground shadow-pop"
        >
          📷 Scan Again
        </Link>
      </main>
    );
  }

  const accentColor = item.type === "object" ? "#A67C52" : "#52B788";
  const accentBg = item.type === "object" ? "#A67C5222" : "#52B78822";
  const labelText = item.type === "object" ? "How It's Made" : "Life Cycle";

  return (
    <main className="bg-eco-gradient min-h-screen px-5 pb-28 pt-8">
      <div className="mx-auto max-w-md space-y-6">
        {/* Back nav */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push("/scan")}
            className="inline-flex items-center gap-1 text-sm font-bold text-primary"
          >
            <ArrowLeft className="size-4" /> Back
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              aria-label="Save discovery"
              className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {saved ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share discovery"
              className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Share2 className="size-5" />
            </button>
          </div>
        </div>

        {/* Hero card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="surface relative overflow-hidden p-6 text-center"
        >
          {showConfetti && <Confetti count={32} />}
          <AnimatePresence>
            {isNew && showConfetti && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-sun px-4 py-1 text-xs font-extrabold text-sun-foreground shadow-soft"
              >
                🎉 New Discovery!
              </motion.div>
            )}
          </AnimatePresence>

          <motion.span
            className="mt-6 inline-block text-7xl"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {item.emoji}
          </motion.span>
          <h1 className="mt-3 text-3xl font-extrabold">{item.name}</h1>
          <span
            className="mt-1 inline-block rounded-full px-4 py-1 text-xs font-extrabold uppercase tracking-widest"
            style={{ backgroundColor: accentBg, color: accentColor }}
          >
            {item.type}
          </span>
        </motion.div>

        {/* Video */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.45 }}
          className="space-y-3"
        >
          <h2 className="text-lg font-extrabold">🎬 Watch &amp; Learn</h2>
          <VideoPlayer src={resolvedVideoUrl ?? item.video ?? undefined} />
        </motion.section>

        {/* Timeline */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.45 }}
          className="space-y-3"
        >
          <h2 className="text-lg font-extrabold">
            {item.type === "object" ? "🏭" : "🔄"} {labelText}
          </h2>
          <JourneyTimeline steps={item.steps} accent={accentColor} />
        </motion.section>

        {/* Fun Fact */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.45 }}
          className="surface flex gap-4 p-5"
        >
          <span
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
            style={{ backgroundColor: "#F9C74F33" }}
          >
            <Lightbulb className="size-6 text-sun-foreground" />
          </span>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sun-foreground">
              Fun Fact
            </p>
            <p className="text-sm font-semibold text-foreground">{item.funFact}</p>
          </div>
        </motion.div>

        {/* Eco tip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36, duration: 0.45 }}
          className="surface flex gap-4 p-5"
        >
          <span
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
            style={{ backgroundColor: "#52B78833" }}
          >
            <Leaf className="size-6 text-leaf" />
          </span>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf">
              {item.type === "object" ? "Eco Tip" : "Nature Tip"}
            </p>
            <p className="text-sm font-semibold text-foreground">{item.ecoTip}</p>
          </div>
        </motion.div>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.45 }}
          className="flex flex-col gap-3"
        >
          <Link
            href="/scan"
            className="flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-extrabold text-primary-foreground shadow-pop"
          >
            <Camera className="size-5" /> Scan Again
          </Link>
          <Link
            href="/history"
            className="flex items-center justify-center gap-2 rounded-full bg-secondary px-6 py-4 text-base font-extrabold text-secondary-foreground"
          >
            📜 My Discoveries
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
