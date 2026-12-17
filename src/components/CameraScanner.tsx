import { useCallback, useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { motion, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { CameraOff, RefreshCw } from "lucide-react";
import ScanButton from "./ScanButton";
import DetectionResult from "./DetectionResult";
import DiscoveryGrid from "./DiscoveryGrid";
import Confetti from "./Confetti";
import { detectImage } from "@/lib/api-client";
import { addDiscovery } from "@/lib/storage";
import { formatPercent } from "@/lib/utils";
import type { DetectionMatch, DetectionOutcome, DiscoveryItem } from "@/lib/items";

const videoConstraints = { facingMode: "environment" };
type ScanPhase = "idle" | "loading" | "analyzing" | "found" | "uncertain";

export default function CameraScanner() {
  const router = useRouter();
  const webcamRef = useRef<Webcam>(null);
  const [phase, setPhase] = useState<ScanPhase>("idle");
  const [cameraError, setCameraError] = useState<"not-ready" | "no-frame" | "denied" | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<DetectionOutcome | null>(null);
  const [found, setFound] = useState<DetectionMatch | null>(null);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (redirectTimer.current !== null) clearTimeout(redirectTimer.current);
    },
    [],
  );

  const openItem = useCallback(
    (item: DiscoveryItem) => {
      addDiscovery(item.id);
      router.push(`/result/${item.id}`);
    },
    [router],
  );

  const runScan = useCallback(async () => {
    const video = webcamRef.current?.video;
    if (!video || video.readyState < 2 || !video.videoWidth) {
      setCameraError("not-ready");
      return;
    }

    const shot = webcamRef.current?.getScreenshot?.();
    if (!shot) {
      setCameraError("no-frame");
      return;
    }

    setPhase("analyzing");
    setProgress(8);
    const timer: ReturnType<typeof setInterval> = setInterval(
      () => setProgress((p) => Math.min(p + 6, 90)),
      150,
    );

    try {
      const detection = await detectImage({ data: shot });
      setResult(detection);
      const bestMatch = detection.best;

      if (detection.reliable && bestMatch) {
        setFound(bestMatch);
        setProgress(100);
        setPhase("found");
        redirectTimer.current = setTimeout(() => openItem(bestMatch.item), 1800);
      } else {
        setProgress(100);
        setPhase("uncertain");
      }
    } catch (error) {
      setResult({
        matches: [],
        best: null,
        reliable: false,
        confidence: 0,
        error: error instanceof Error ? error.message : "The AI scan could not be completed.",
      });
      setPhase("uncertain");
    } finally {
      clearInterval(timer);
    }
  }, [openItem]);

  const resetScan = useCallback(() => {
    setPhase("idle");
    setResult(null);
    setProgress(0);
    setFound(null);
  }, []);

  if (cameraError || manualMode) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="surface space-y-3 p-6 text-center">
          <CameraOff className="mx-auto size-10 text-muted-foreground" />
          <h2 className="text-lg font-extrabold">
            {manualMode ? "Manual Selection" : "📷 Camera access needed"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {manualMode
              ? "Choose what you want to learn about."
              : "Please allow camera access, or choose an item manually below."}
          </p>
          <div className="flex flex-col gap-2">
            {cameraError && (
              <button
                type="button"
                onClick={() => {
                  setCameraError(null);
                  setManualMode(false);
                  setCameraReady(false);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-extrabold text-primary-foreground"
              >
                <RefreshCw className="size-4" /> Try Camera Again
              </button>
            )}
            {manualMode && (
              <button
                type="button"
                onClick={() => setManualMode(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-5 py-3 text-sm font-extrabold text-secondary-foreground"
              >
                <RefreshCw className="size-4" /> Use Camera Instead
              </button>
            )}
          </div>
        </div>
        <h3 className="text-center text-lg font-extrabold">Choose Manually</h3>
        <DiscoveryGrid onSelect={openItem} />
      </motion.div>
    );
  }

  if (phase === "uncertain") {
    return <DetectionResult result={result} onSelect={openItem} onRetry={resetScan} />;
  }

  return (
    <div className="space-y-5">
      {/* Camera view */}
      <div className="relative overflow-hidden rounded-3xl border border-white/45 bg-black shadow-pop">
        <Webcam
          ref={webcamRef}
          audio={false}
          screenshotFormat="image/jpeg"
          screenshotQuality={0.92}
          videoConstraints={videoConstraints}
          onUserMedia={() => {
            setCameraError(null);
          }}
          onUserMediaError={() => {
            setCameraReady(false);
            setCameraError("denied");
          }}
          onCanPlay={() => setCameraReady(true)}
          className="aspect-3/4 w-full object-cover"
        />

        {/* Scan frame overlay */}
        <div className="pointer-events-none absolute inset-8">
          {/* Corner marks */}
          {[
            "top-0 left-0 border-t-4 border-l-4 rounded-tl-2xl",
            "top-0 right-0 border-t-4 border-r-4 rounded-tr-2xl",
            "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-2xl",
            "bottom-0 right-0 border-b-4 border-r-4 rounded-br-2xl",
          ].map((cls, i) => (
            <span key={i} className={`absolute size-8 border-white/80 ${cls}`} />
          ))}
        </div>

        <AnimatePresence>
          {/* AI model loading */}
          {phase === "loading" && (
            <motion.div
              key="model-loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 px-6 text-center text-white"
            >
              <motion.span
                className="text-4xl"
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                🧠
              </motion.span>
              <p className="text-base font-extrabold">Loading AI Model…</p>
              <p className="text-xs opacity-70">This may take a moment</p>
            </motion.div>
          )}

          {/* Analyzing */}
          {phase === "analyzing" && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/75 px-6 text-center text-white"
            >
              <motion.span
                className="text-5xl"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              >
                🧠
              </motion.span>
              <p className="text-base font-semibold">Image captured!</p>
              <p className="text-xl font-extrabold">Kidora is discovering…</p>
              <div className="h-3 w-56 overflow-hidden rounded-full bg-white/25">
                <motion.div
                  className="h-full rounded-full bg-leaf"
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: "easeOut", duration: 0.2 }}
                />
              </div>
              <p className="text-xs opacity-70">Analysing with AI…</p>
            </motion.div>
          )}

          {/* Found! */}
          {phase === "found" && found && (
            <motion.div
              key="found"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 text-center text-white"
            >
              <Confetti count={36} />
              <motion.p
                className="text-lg font-extrabold"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 0.6, repeat: 2 }}
              >
                🎉 Discovery Found!
              </motion.p>
              <motion.span
                className="text-7xl"
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                {found.item.emoji}
              </motion.span>
              <p className="text-2xl font-extrabold">{found.item.name}</p>
              <span className="rounded-full bg-leaf px-4 py-1.5 text-sm font-extrabold text-black">
                {formatPercent(found.confidence)} Match
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-4">
        {!cameraReady ? (
          <p className="text-center text-sm font-semibold text-muted-foreground">
            Waiting for camera access…
          </p>
        ) : (
          <p className="text-sm font-semibold text-muted-foreground">
            Point at a Kidora item, then press scan
          </p>
        )}

        <ScanButton onClick={runScan} disabled={phase !== "idle" || !cameraReady} />

        <button
          type="button"
          onClick={() => setManualMode(true)}
          className="text-sm font-bold text-primary underline underline-offset-4 hover:opacity-80"
        >
          Choose Manually Instead
        </button>
        <p className="text-xs text-muted-foreground">Every scan tells a story.</p>
      </div>
    </div>
  );
}
