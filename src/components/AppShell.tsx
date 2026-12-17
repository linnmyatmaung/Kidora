"use client";

import type { ReactNode } from "react";
import BottomNav from "@/components/BottomNav";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <div className="app-content">{children}</div>
      <BottomNav />
    </div>
  );
}
