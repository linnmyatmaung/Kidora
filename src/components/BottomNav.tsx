"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Camera, ScrollText, User } from "lucide-react";
import { motion } from "motion/react";

const links = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/scan", label: "Scan", Icon: Camera },
  { to: "/history", label: "History", Icon: ScrollText },
  { to: "/profile", label: "Profile", Icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="app-nav">
      <div className="surface mx-auto flex max-w-md items-center justify-around gap-1 px-2 py-2">
        {links.map(({ to, label, Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              href={to}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl px-2 py-2.5 text-xs font-semibold transition-all duration-200 ${
                active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-2xl bg-primary shadow-soft"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10">
                <Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
              </span>
              <span className="relative z-10">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
