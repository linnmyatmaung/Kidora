import { z } from "zod";
import { isSameOriginRequest } from "@/lib/api-security.server";
import { detectImageFromData } from "@/lib/detect.server";

const requestSchema = z.object({ data: z.string().startsWith("data:image/").max(10_000_000) });

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Cross-origin requests are not allowed" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "A camera image is required" }, { status: 400 });
  }

  try {
    const result = await detectImageFromData(parsed.data.data);
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image detection failed";
    const status = message.includes("not configured") ? 500 : 502;
    return Response.json({ error: message }, { status });
  }
}
