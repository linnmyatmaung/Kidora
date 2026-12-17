import type { Metadata } from "next";
import HomePage from "@/views/HomePage";

export const metadata: Metadata = {
  title: "Kidora — Every Scan Tells a Story",
  description: "Scan objects and animals with your camera and watch their amazing journeys.",
};

export default function Page() {
  return <HomePage />;
}
