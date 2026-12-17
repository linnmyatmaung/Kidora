"use client";

import Link from "next/link";
import { lazy, Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";

const CameraScanner = lazy(() => import("@/components/CameraScanner"));

function Loading() {
  return (
    <div className="surface flex aspect-3/4 flex-col items-center justify-center gap-4">
      <motion.span
        className="text-5xl"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        📷
      </motion.span>
      <p className="animate-pulse font-bold text-muted-foreground">Warming up the camera…</p>
    </div>
  );
}

export default function ScanPage() {
  return (
    <main className="bg-eco-gradient min-h-screen px-5 pb-28 pt-8">
      <div className="mx-auto max-w-md space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <Link href="/" className="inline-flex items-center gap-1 text-sm font-bold text-primary">
            <ArrowLeft className="size-4" /> Home
          </Link>
          <div className="w-16" /> {/* spacer */}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <Suspense fallback={<Loading />}>
            <CameraScanner />
          </Suspense>
        </motion.div>
      </div>
    </main>
  );
}
