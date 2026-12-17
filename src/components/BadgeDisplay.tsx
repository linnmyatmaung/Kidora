import { motion } from "motion/react";
import { Lock, CheckCircle2 } from "lucide-react";
import type { Badge } from "@/lib/storage";

interface BadgeDisplayProps {
  badges: Badge[];
}

export default function BadgeDisplay({ badges }: BadgeDisplayProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {badges.map((badge, i) => (
        <motion.div
          key={badge.id}
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{
            opacity: badge.unlocked ? 1 : 0.5,
            y: 0,
            scale: 1,
          }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 18,
            delay: i * 0.07,
          }}
          className={`surface relative flex flex-col items-center gap-1.5 p-5 text-center transition-shadow ${
            badge.unlocked ? "hover:shadow-pop" : ""
          }`}
        >
          {/* Unlocked ribbon */}
          {badge.unlocked && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 14, delay: i * 0.07 + 0.15 }}
              className="absolute -right-1 -top-1"
            >
              <CheckCircle2 className="size-5 fill-leaf text-white" />
            </motion.div>
          )}

          {/* Badge emoji */}
          <motion.span
            className={`text-4xl ${badge.unlocked ? "filter-none" : "grayscale"}`}
            animate={badge.unlocked ? { y: [0, -5, 0] } : {}}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.3,
            }}
          >
            {badge.emoji}
          </motion.span>

          <p className="text-sm font-extrabold leading-tight">{badge.name}</p>
          <p className="text-xs text-muted-foreground">{badge.description}</p>

          {/* Lock icon for locked badges */}
          {!badge.unlocked && (
            <div className="mt-1 flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5">
              <Lock className="size-3 text-muted-foreground" />
              <span className="text-[10px] font-bold text-muted-foreground">
                {badge.need} needed
              </span>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}
