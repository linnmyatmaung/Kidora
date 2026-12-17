import Link from "next/link";
import { motion } from "motion/react";
import { ChevronRight, Clock } from "lucide-react";
import { getItem } from "@/lib/items";
import { formatRelativeDay } from "@/lib/utils";
import type { HistoryEntry } from "@/lib/storage";

interface HistoryListProps {
  entries: HistoryEntry[];
}

export default function HistoryList({ entries }: HistoryListProps) {
  return (
    <ul className="space-y-2">
      {entries.map((entry, index) => {
        const item = getItem(entry.id);
        if (!item) return null;
        return (
          <motion.li
            key={`${entry.id}-${entry.scannedAt}-${index}`}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: Math.min(index * 0.04, 0.32), ease: "easeOut" }}
          >
            <Link
              href={`/result/${item.id}`}
              className="surface flex items-center gap-4 p-4 transition-shadow hover:shadow-pop"
            >
              {/* Emoji avatar */}
              <span
                className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
                style={{
                  backgroundColor: item.type === "object" ? "#F9C74F22" : "#52B78822",
                }}
              >
                {item.emoji}
              </span>

              {/* Info */}
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold leading-tight">{item.name}</span>
                <span className="mt-0.5 flex items-center gap-1 text-xs capitalize text-muted-foreground">
                  <Clock className="size-3" />
                  {item.type} · {formatRelativeDay(entry.scannedAt)}
                </span>
              </span>

              {/* Type badge */}
              <div className="flex flex-col items-end gap-1.5">
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide"
                  style={{
                    backgroundColor: item.type === "object" ? "#F9C74F33" : "#52B78833",
                    color: item.type === "object" ? "#7a5a10" : "#1a5436",
                  }}
                >
                  {item.type}
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </div>
            </Link>
          </motion.li>
        );
      })}
    </ul>
  );
}
