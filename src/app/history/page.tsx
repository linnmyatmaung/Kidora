import type { Metadata } from "next";
import HistoryPage from "@/views/HistoryPage";

export const metadata: Metadata = {
  title: "My Discoveries — Kidora",
  description: "Every object and animal you have discovered with Kidora.",
  openGraph: {
    title: "My Discoveries — Kidora",
    description: "Revisit your Kidora scan history and journeys.",
  },
};

export default function Page() {
  return <HistoryPage />;
}
