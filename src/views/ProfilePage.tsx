"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Camera } from "lucide-react";
import BadgeDisplay from "@/components/BadgeDisplay";
import ProgressCard from "@/components/ProgressCard";
import ThemeToggle from "@/components/ThemeToggle";
import { getBadges, getHistory, getStats } from "@/lib/storage";
import { TOTAL_ITEMS, discoveryItems } from "@/lib/items";

export default function ProfilePage() {
  const [stats, setStats] = useState({ totalScans: 0, uniqueCount: 0 });
  const [discovered, setDiscovered] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      const h = getHistory();
      const s = getStats(h);
      setStats({ totalScans: s.totalScans, uniqueCount: s.uniqueCount });
      const unique = [...new Set(h.map((e) => e.id))];
      setDiscovered(unique);
    };
    sync();
    window.addEventListener("kidora:history", sync);
    return () => window.removeEventListener("kidora:history", sync);
  }, []);

  const badges = getBadges(stats.uniqueCount);
  const pct = TOTAL_ITEMS ? Math.round((stats.uniqueCount / TOTAL_ITEMS) * 100) : 0;

  return (
    <main className="bg-eco-gradient min-h-screen px-5 pb-28 pt-10">
      <div className="mx-auto max-w-md space-y-6">
        {/* Hero */}
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface p-6 text-center"
        >
          <motion.span
            className="inline-block text-6xl"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            👋
          </motion.span>
          <h1 className="mt-2 text-2xl font-extrabold">Kidora Explorer</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {pct === 100
              ? "🏆 Collection complete! You're a Kidora Explorer!"
              : `${pct}% of the Kidora collection discovered`}
          </p>
        </motion.header>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="surface p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Total Scans
            </p>
            <motion.p
              className="text-4xl font-extrabold text-primary"
              key={stats.totalScans}
              initial={{ scale: 1.25 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
            >
              {stats.totalScans}
            </motion.p>
          </div>
          <div className="surface p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Unique Items
            </p>
            <motion.p
              className="text-4xl font-extrabold text-primary"
              key={stats.uniqueCount}
              initial={{ scale: 1.25 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
            >
              {stats.uniqueCount}
              <span className="text-lg text-muted-foreground"> / {TOTAL_ITEMS}</span>
            </motion.p>
          </div>
        </motion.div>

        {/* Progress */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
        >
          <ProgressCard uniqueCount={stats.uniqueCount} total={TOTAL_ITEMS} />
        </motion.div>

        {/* Discovered items mini-grid */}
        {discovered.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-3"
          >
            <h2 className="text-lg font-extrabold">🗂️ Your Collection</h2>
            <div className="grid grid-cols-5 gap-2">
              {discoveryItems.map((item) => {
                const isFound = discovered.includes(item.id);
                return (
                  <Link
                    key={item.id}
                    href={`/result/${item.id}`}
                    className={`surface flex flex-col items-center gap-1 p-3 text-center transition-all ${
                      isFound ? "opacity-100 hover:shadow-pop" : "opacity-30 grayscale"
                    }`}
                  >
                    <span className="text-2xl">{item.emoji}</span>
                    <span className="text-[10px] font-bold leading-tight">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* Badges */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.26 }}
          className="space-y-3"
        >
          <h2 className="text-lg font-extrabold">🎖️ Badges</h2>
          <BadgeDisplay badges={badges} />
        </motion.section>

        {/* Theme toggle */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
        >
          <ThemeToggle />
        </motion.div>

        {/* Scan CTA if nothing discovered */}
        {stats.totalScans === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38 }}
            className="text-center"
          >
            <Link
              href="/scan"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 font-extrabold text-primary-foreground shadow-pop"
            >
              <Camera className="size-5" /> Start Your First Scan
            </Link>
          </motion.div>
        )}
      </div>
    </main>
  );
}
