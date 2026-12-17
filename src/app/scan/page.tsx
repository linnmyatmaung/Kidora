import type { Metadata } from "next";
import ScanPage from "@/views/ScanPage";

export const metadata: Metadata = {
  title: "Scan an Item — Kidora",
  description: "Point your camera at an object or animal and let Kidora identify it with AI.",
};

export default function Page() {
  return <ScanPage />;
}
