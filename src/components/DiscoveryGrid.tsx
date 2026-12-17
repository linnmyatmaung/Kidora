import { motion } from "motion/react";
import { objects, animals, type DiscoveryItem } from "@/lib/items";

interface GroupProps {
  title: string;
  items: DiscoveryItem[];
  onSelect: (item: DiscoveryItem) => void;
}

function Group({ title, items, onSelect }: GroupProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">{title}</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item, index) => (
          <motion.button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            whileTap={{ scale: 0.95 }}
            className="surface flex flex-col items-center gap-1 px-3 py-4 text-center transition-shadow hover:shadow-pop"
          >
            <span className="text-3xl">{item.emoji}</span>
            <span className="text-sm font-bold">{item.name}</span>
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
              style={{
                backgroundColor: item.type === "object" ? "#F9C74F" : "#52B788",
                color: item.type === "object" ? "#3d3016" : "#0d2a1c",
              }}
            >
              {item.type}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

interface DiscoveryGridProps {
  onSelect: (item: DiscoveryItem) => void;
}

export default function DiscoveryGrid({ onSelect }: DiscoveryGridProps) {
  return (
    <div className="space-y-6">
      <Group title="Objects" items={objects} onSelect={onSelect} />
      <Group title="Animals" items={animals} onSelect={onSelect} />
    </div>
  );
}
