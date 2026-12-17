import type { Metadata } from "next";
import ProfilePage from "@/views/ProfilePage";

export const metadata: Metadata = {
  title: "Kidora Explorer Profile",
  description: "Track your Kidora scans, unique discoveries and badges.",
  openGraph: {
    title: "Kidora Explorer Profile",
    description: "Badges and progress for young Kidora explorers.",
  },
};

export default function Page() {
  return <ProfilePage />;
}
