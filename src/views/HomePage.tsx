"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import ProgressCard from "@/components/ProgressCard";
import { TOTAL_ITEMS, objects, animals } from "@/lib/items";
import { getHistory, getStats, getTheme, setTheme } from "@/lib/storage";

const steps = [
  { n: "1", emoji: "📷", title: "Scan", text: "Point your camera at a supported item." },
  { n: "2", emoji: "🧠", title: "Discover", text: "Kidora AI helps identify it." },
  { n: "3", emoji: "🎬", title: "Learn", text: "Watch its amazing journey unfold!" },
];

export default function HomePage() {
  const [uniqueCount, setUniqueCount] = useState(0);

  useEffect(() => {
    setTheme(getTheme());
    setUniqueCount(getStats(getHistory()).uniqueCount);
    const sync = () => setUniqueCount(getStats(getHistory()).uniqueCount);
    window.addEventListener("kidora:history", sync);
    return () => window.removeEventListener("kidora:history", sync);
  }, []);

  return (
    <main className="bg-eco-gradient min-h-screen px-5 pb-28 pt-10">
      <div className="mx-auto max-w-md space-y-8">
        {/* Hero */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="space-y-4 text-center"
        >
          <motion.img
            src="/Kidora.png"
            alt="Kidora"
            className="mx-auto w-full max-w-[280px] object-contain drop-shadow-[0_12px_24px_rgba(31,112,75,0.12)]"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />
          <p className="text-xl font-bold text-primary">Every Scan Tells a Story</p>
          <p className="text-sm text-muted-foreground">
            Discover how things are made and how amazing animals grow.
          </p>
          <motion.div whileTap={{ scale: 0.96 }}>
            <Link
              href="/scan"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-base font-extrabold text-primary-foreground shadow-pop transition-shadow hover:shadow-[0_22px_55px_-12px_oklch(0.35_0.08_155_/_0.6)]"
            >
              <Camera className="size-5" /> Start Scanning
            </Link>
          </motion.div>
        </motion.header>

        {/* Category cards */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45 }}
          className="grid grid-cols-2 gap-4"
        >
          <Link
            href="/scan"
            className="surface group space-y-2 p-5 transition-shadow hover:shadow-pop"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#F9C74F33] text-3xl transition-transform group-hover:scale-110">
              🪑
            </span>
            <h2 className="text-lg font-extrabold">Objects</h2>
            <p className="text-xs text-muted-foreground">
              {objects.length} items · How things are made
            </p>
          </Link>
          <Link
            href="/scan"
            className="surface group space-y-2 p-5 transition-shadow hover:shadow-pop"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#52B78833] text-3xl transition-transform group-hover:scale-110">
              🦋
            </span>
            <h2 className="text-lg font-extrabold">Animals</h2>
            <p className="text-xs text-muted-foreground">
              {animals.length} items · Life cycle journeys
            </p>
          </Link>
        </motion.section>

        {/* How it works */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.45 }}
          className="space-y-3"
        >
          <h2 className="text-lg font-extrabold">🗺️ How It Works</h2>
          <div className="space-y-3">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.07 }}
                className="surface flex items-center gap-4 p-4"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-2xl font-extrabold text-primary">
                  {step.emoji}
                </span>
                <div>
                  <p className="font-extrabold">{step.title}</p>
                  <p className="text-sm text-muted-foreground">{step.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Progress */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38, duration: 0.45 }}
        >
          <ProgressCard uniqueCount={uniqueCount} total={TOTAL_ITEMS} />
        </motion.div>

        {/* All items mini-grid */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.44, duration: 0.45 }}
          className="space-y-4"
        >
          <h2 className="text-lg font-extrabold">📦 All Objects</h2>
          <div className="grid grid-cols-5 gap-2">
            {objects.map((item) => (
              <Link
                key={item.id}
                href={`/result/${item.id}`}
                className="surface flex flex-col items-center gap-1 p-3 text-center transition-shadow hover:shadow-pop"
              >
                <span className="text-2xl">{item.emoji}</span>
                <span className="text-[10px] font-bold leading-tight">{item.name}</span>
              </Link>
            ))}
          </div>

          <h2 className="text-lg font-extrabold">🐾 All Animals</h2>
          <div className="grid grid-cols-5 gap-2">
            {animals.map((item) => (
              <Link
                key={item.id}
                href={`/result/${item.id}`}
                className="surface flex flex-col items-center gap-1 p-3 text-center transition-shadow hover:shadow-pop"
              >
                <span className="text-2xl">{item.emoji}</span>
                <span className="text-[10px] font-bold leading-tight">{item.name}</span>
              </Link>
            ))}
          </div>
        </motion.section>
      </div>
    </main>
  );
}
