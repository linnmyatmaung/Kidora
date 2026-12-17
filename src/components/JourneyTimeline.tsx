import { motion, AnimatePresence } from "motion/react";
import { ArrowDown } from "lucide-react";
import type { JourneyStep } from "@/lib/items";

interface JourneyTimelineProps {
  steps: JourneyStep[];
  accent?: string;
}

export default function JourneyTimeline({ steps, accent = "#52B788" }: JourneyTimelineProps) {
  return (
    <ol className="space-y-1">
      {steps.map((step, index) => (
        <li key={step.title + index}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.45, delay: index * 0.08, ease: "easeOut" }}
            className="surface flex items-start gap-4 p-4"
          >
            {/* Step number + emoji bubble */}
            <div className="flex shrink-0 flex-col items-center gap-1">
              <span
                className="flex size-14 items-center justify-center rounded-2xl text-3xl"
                style={{ backgroundColor: `${accent}28` }}
              >
                {step.emoji}
              </span>
              <span
                className="text-[10px] font-extrabold tabular-nums"
                style={{ color: accent }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            {/* Content */}
            <div className="min-w-0 space-y-0.5 pt-1">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.18em]"
                style={{ color: accent }}
              >
                Step {index + 1}
              </p>
              <h3 className="text-base font-extrabold uppercase leading-tight">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          </motion.div>

          {/* Connector arrow */}
          {index < steps.length - 1 && (
            <motion.div
              initial={{ opacity: 0, scaleY: 0 }}
              whileInView={{ opacity: 1, scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.08 + 0.1 }}
              className="flex justify-center py-1"
              style={{ transformOrigin: "top" }}
            >
              <ArrowDown
                className="size-5"
                style={{ color: `${accent}99` }}
                strokeWidth={2.5}
              />
            </motion.div>
          )}
        </li>
      ))}
    </ol>
  );
}
