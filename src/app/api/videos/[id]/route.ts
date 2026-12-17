import { isSameOriginRequest } from "@/lib/api-security.server";
import { getItem } from "@/lib/items";
import { getVideoJob, startVideoJob } from "@/lib/video-generation.server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Cross-origin requests are not allowed" }, { status: 403 });
  }

  const { id } = await params;
  if (!getItem(id)) return Response.json({ error: "Item not found" }, { status: 404 });

  try {
    const job = await getVideoJob(id);
    if (!job) return Response.json({ error: "Item not found" }, { status: 404 });
    return Response.json(job, { status: job.status === "failed" ? 502 : 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not read video job status";
    console.error("Kidora video status lookup failed:", message);
    return Response.json(
      { error: message },
      { status: message.includes("not configured") ? 500 : 502 },
    );
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Cross-origin requests are not allowed" }, { status: 403 });
  }

  const { id } = await params;
  if (!getItem(id)) return Response.json({ error: "Item not found" }, { status: 404 });

  try {
    const job = await startVideoJob(id);
    if (!job) return Response.json({ error: "Item not found" }, { status: 404 });
    const status = job.status === "completed" ? 200 : job.status === "failed" ? 502 : 202;
    return Response.json(job, { status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start video generation";
    console.error("Kidora video generation could not start:", message);
    return Response.json(
      { error: message },
      { status: message.includes("not configured") ? 500 : 502 },
    );
  }
}
