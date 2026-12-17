import type { Metadata } from "next";
import { getItem } from "@/lib/items";
import ResultPage from "@/views/ResultPage";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = getItem(id);
  const title = item ? `${item.emoji} ${item.name} — Kidora` : "Kidora";
  const description = item
    ? `Learn about the ${item.type === "object" ? "journey of a" : "life cycle of a"} ${item.name} with Kidora!`
    : "Kidora — Every Scan Tells a Story";

  return { title, description, openGraph: { title, description } };
}

export default function Page() {
  return <ResultPage />;
}
