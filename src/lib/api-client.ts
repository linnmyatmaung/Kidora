import type { DetectionOutcome } from "./items";

interface VideoResult {
  id: string;
  status: "processing" | "completed" | "failed";
  videoUrl: string | null;
  generated: boolean;
  error?: string;
}

function getErrorMessage(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object" || !("error" in payload)) return undefined;
  return typeof payload.error === "string" ? payload.error : undefined;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(getErrorMessage(payload) || `Request failed (HTTP ${response.status})`);
  }
  return payload as T;
}

export function detectImage({ data }: { data: string }): Promise<DetectionOutcome> {
  return postJson("/api/detect", { data });
}

export function generateVideoForItem({ data }: { data: { id: string } }): Promise<VideoResult> {
  const url = `/api/videos/${encodeURIComponent(data.id)}`;
  return (async () => {
    let result = await postJson<VideoResult>(url, {});
    for (let attempt = 0; result.status === "processing" && attempt < 210; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
      const response = await fetch(url, { cache: "no-store" });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(getErrorMessage(payload) || `Request failed (HTTP ${response.status})`);
      }
      result = payload as VideoResult;
    }
    if (result.status === "failed") {
      throw new Error(result.error || "Video generation failed");
    }
    if (result.status === "processing") {
      throw new Error("Video generation is still processing. Please reload this page shortly.");
    }
    return result;
  })();
}
