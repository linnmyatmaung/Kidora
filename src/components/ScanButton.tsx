import { motion } from "motion/react";
import { Camera, Loader2 } from "lucide-react";

interface ScanButtonProps {
  onClick: () => void | Promise<void>;
  disabled?: boolean;
  label?: string;
  loading?: boolean;
}

export default function ScanButton({
  onClick,
  disabled = false,
  label = "SCAN",
  loading = false,
}: ScanButtonProps) {
  return (
    <div className="relative flex flex-col items-center">
      {/* Outer pulse ring — only when idle */}
      {!disabled && !loading && (
        <motion.div
          className="absolute inset-0 rounded-full bg-primary/30"
          animate={{ scale: [1, 1.45], opacity: [0.5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
        />
      )}

      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        whileTap={!disabled ? { scale: 0.93 } : {}}
        whileHover={!disabled ? { scale: 1.06 } : {}}
        className={`relative inline-flex size-24 flex-col items-center justify-center gap-1 rounded-full border border-white/45 bg-deep-green text-white shadow-pop transition-all ${
          disabled || loading ? "opacity-50" : ""
        }`}
      >
        {loading ? (
          <Loader2 className="size-7 animate-spin" strokeWidth={2.4} />
        ) : (
          <Camera className="size-7" strokeWidth={2.4} />
        )}
        <span className="text-[10px] font-extrabold tracking-widest">
          {loading ? "..." : label}
        </span>
      </motion.button>
    </div>
  );
}
