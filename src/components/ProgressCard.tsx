import { motion } from "motion/react";

interface ProgressCardProps {
  uniqueCount: number;
  total: number;
}

export default function ProgressCard({ uniqueCount, total }: ProgressCardProps) {
  const pct = total ? (uniqueCount / total) * 100 : 0;
  const milestones = [25, 50, 75, 100];

  return (
    <section className="surface space-y-4 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold">🌍 Your Collection</h2>
        <span className="rounded-full bg-primary px-3 py-1 text-xs font-extrabold text-primary-foreground">
          {uniqueCount} / {total}
        </span>
      </div>

      {/* Progress bar */}
      <div className="relative">
        <div className="h-4 w-full overflow-hidden rounded-full bg-secondary">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-leaf"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, ease: [0.34, 1.56, 0.64, 1] }}
          />
        </div>
        {/* Milestone ticks */}
        <div className="pointer-events-none absolute inset-0 flex items-center">
          {milestones.map((m) => (
            <div
              key={m}
              className="absolute h-4 w-0.5 bg-background/60"
              style={{ left: `${m}%` }}
            />
          ))}
        </div>
      </div>

      {/* Status message */}
      <p className="text-sm text-muted-foreground">
        {uniqueCount === 0
          ? "🌱 Scan your first item to start your collection!"
          : uniqueCount === total
            ? "🏆 Amazing! You discovered everything!"
            : `🌿 Only ${total - uniqueCount} more to go. Keep exploring!`}
      </p>

      {/* Mini milestone chips */}
      <div className="flex gap-2">
        {[
          { need: 1, label: "1st", emoji: "🔍" },
          { need: 3, label: "3 items", emoji: "🏅" },
          { need: 5, label: "5 items", emoji: "🏆" },
          { need: 10, label: "All 10", emoji: "👑" },
        ].map((m) => (
          <span
            key={m.need}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl px-2 py-2 text-center text-[10px] font-extrabold transition-all ${
              uniqueCount >= m.need
                ? "bg-primary/15 text-primary"
                : "bg-secondary text-muted-foreground opacity-50"
            }`}
          >
            <span className="text-base">{m.emoji}</span>
            {m.label}
          </span>
        ))}
      </div>
    </section>
  );
}
