"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trash2, Camera } from "lucide-react";
import HistoryList from "@/components/HistoryList";
import { clearHistory, getHistory, getStats } from "@/lib/storage";
import { TOTAL_ITEMS } from "@/lib/items";

export default function HistoryPage() {
  const [entries, setEntries] = useState<ReturnType<typeof getHistory>>([]);
  const [confirming, setConfirming] = useState(false);
  const [uniqueCount, setUniqueCount] = useState(0);

  useEffect(() => {
    const sync = () => {
      const h = getHistory();
      setEntries(h);
      setUniqueCount(getStats(h).uniqueCount);
    };
    sync();
    window.addEventListener("kidora:history", sync);
    return () => window.removeEventListener("kidora:history", sync);
  }, []);

  return (
    <main className="bg-eco-gradient min-h-screen px-5 pb-28 pt-10">
      <div className="mx-auto max-w-md space-y-5">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <h1 className="text-2xl font-extrabold">📜 My Discoveries</h1>
          {entries.length > 0 && (
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-extrabold text-primary-foreground">
              {uniqueCount} / {TOTAL_ITEMS}
            </span>
          )}
        </motion.div>

        <AnimatePresence mode="wait">
          {entries.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="surface space-y-4 p-10 text-center"
            >
              <p className="text-5xl">🔍</p>
              <p className="text-xl font-extrabold">No discoveries yet!</p>
              <p className="text-sm text-muted-foreground">
                Start scanning to begin your adventure.
              </p>
              <Link
                href="/scan"
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-extrabold text-primary-foreground shadow-pop"
              >
                <Camera className="size-4" /> Start Scanning
              </Link>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <HistoryList entries={entries} />

              {/* Clear history */}
              <AnimatePresence mode="wait">
                {confirming ? (
                  <motion.div
                    key="confirm"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="surface space-y-3 p-5 text-center"
                  >
                    <p className="text-2xl">⚠️</p>
                    <p className="font-extrabold">Clear all discoveries?</p>
                    <p className="text-sm text-muted-foreground">This can&apos;t be undone.</p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          clearHistory();
                          setConfirming(false);
                        }}
                        className="flex-1 rounded-full bg-destructive px-4 py-3 text-sm font-extrabold text-destructive-foreground"
                      >
                        Yes, clear all
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirming(false)}
                        className="flex-1 rounded-full bg-secondary px-4 py-3 text-sm font-extrabold text-secondary-foreground"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.button
                    key="clear-btn"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    type="button"
                    onClick={() => setConfirming(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-border px-4 py-3 text-sm font-extrabold text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" /> Clear History
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
