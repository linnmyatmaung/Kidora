import { motion } from "motion/react";

const COLORS = ["#2D6A4F", "#52B788", "#F9C74F", "#A67C52"];

interface ConfettiProps {
  count?: number;
}

export default function Confetti({ count = 26 }: ConfettiProps) {
  const pieces = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 320,
    delay: Math.random() * 0.3,
    color: COLORS[i % COLORS.length],
    rotate: Math.random() * 540 - 270,
  }));

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center overflow-visible">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ opacity: 1, y: -20, x: 0, rotate: 0 }}
          animate={{ opacity: 0, y: 320, x: p.x, rotate: p.rotate }}
          transition={{ duration: 1.8, delay: p.delay, ease: "easeOut" }}
          className="absolute size-2 rounded-[2px]"
          style={{ backgroundColor: p.color }}
        />
      ))}
    </div>
  );
}
