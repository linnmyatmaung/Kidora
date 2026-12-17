import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { GetParameterCommand, SSMClient } from "@aws-sdk/client-ssm";

const s3 = new S3Client({});
const ssm = new SSMClient({});
const OPENROUTER_VIDEO_URL = "https://openrouter.ai/api/v1/videos";
const ITEM_ID_PATTERN = /^[a-z0-9-]+$/;
let cachedApiKey: string | undefined;

interface VideoItem {
  id: string;
  name: string;
  type: "object" | "animal";
  steps: string[];
}

interface VideoJobResponse {
  status?: string;
  error?: string;
  polling_url?: string;
  pollingUrl?: string;
  unsigned_urls?: string[];
  video_url?: string;
}

function getBucketName(): string {
  const bucket = process.env["KIDORA_VIDEO_BUCKET"];
  if (!bucket) throw new Error("KIDORA_VIDEO_BUCKET is not configured");
  return bucket;
}

async function getApiKey(): Promise<string> {
  const directApiKey = process.env["OPENROUTER_API_KEY"];
  if (directApiKey) return directApiKey;
  if (cachedApiKey) return cachedApiKey;

  const parameterName = process.env["OPENROUTER_API_KEY_PARAMETER"];
  if (!parameterName) {
    throw new Error("OPENROUTER_API_KEY_PARAMETER is not configured");
  }

  const response = await ssm.send(
    new GetParameterCommand({
      Name: parameterName,
      WithDecryption: true,
    }),
  );
  const value = response.Parameter?.Value;
  if (!value) {
    throw new Error(`SSM parameter ${parameterName} has no value`);
  }

  cachedApiKey = value;
  return value;
}

function isVideoItem(value: unknown): value is VideoItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<VideoItem>;
  return (
    typeof item.id === "string" &&
    ITEM_ID_PATTERN.test(item.id) &&
    typeof item.name === "string" &&
    (item.type === "object" || item.type === "animal") &&
    Array.isArray(item.steps) &&
    item.steps.every((step) => typeof step === "string")
  );
}

function buildVideoPrompt(item: VideoItem): string {
  const focus = item.type === "object" ? "manufacturing process" : "life cycle";
  const steps = item.steps.join(", ") || item.name;
  return [
    `Create a short educational animated video for a child about ${item.name}.`,
    `Show the ${focus} in an easy-to-understand, colorful, safe, age-appropriate way.`,
    `Highlight the key steps: ${steps}.`,
    "Keep the animation visually clear and scientifically accurate.",
    "Make it feel friendly, engaging, and classroom-ready.",
  ].join(" ");
}

async function setJobStatus(
  itemId: string,
  status: "processing" | "completed" | "failed",
  error?: string,
): Promise<void> {
  await s3.send(
    new PutObjectCommand({
      Bucket: getBucketName(),
      Key: `jobs/${itemId}.json`,
      Body: JSON.stringify({
        status,
        updatedAt: new Date().toISOString(),
        ...(error ? { error } : {}),
      }),
      ContentType: "application/json",
    }),
  );
}

async function pollVideoJob(pollingUrl: string, apiKey: string): Promise<VideoJobResponse> {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const response = await fetch(pollingUrl, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      throw new Error(`OpenRouter video polling failed (${response.status})`);
    }

    const data = (await response.json()) as VideoJobResponse;
    const status = String(data.status || "").toLowerCase();
    if (status === "completed") return data;
    if (status === "failed") {
      throw new Error(data.error || "OpenRouter video generation failed");
    }

    await new Promise((resolve) => setTimeout(resolve, 5000));
  }

  throw new Error("OpenRouter video generation timed out");
}

async function generateAndStore(item: VideoItem): Promise<void> {
  const apiKey = await getApiKey();
  const response = await fetch(OPENROUTER_VIDEO_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env["OPENROUTER_VIDEO_MODEL"] || "google/veo-3.1-lite",
      prompt: buildVideoPrompt(item),
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(
      `OpenRouter video request failed (${response.status}): ${await response.text()}`,
    );
  }

  const payload = (await response.json()) as VideoJobResponse;
  const pollingUrl = payload.polling_url || payload.pollingUrl;
  if (!pollingUrl) {
    throw new Error("OpenRouter did not return a polling URL for the generated video");
  }

  const completedJob = await pollVideoJob(pollingUrl, apiKey);
  const videoUrl = completedJob.unsigned_urls?.[0] ?? completedJob.video_url;
  if (!videoUrl) {
    throw new Error("OpenRouter completed the video job but did not provide a video URL");
  }

  const videoResponse = await fetch(videoUrl, {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(60_000),
  });
  if (!videoResponse.ok) {
    throw new Error(`OpenRouter video download failed (${videoResponse.status})`);
  }

  await s3.send(
    new PutObjectCommand({
      Bucket: getBucketName(),
      Key: `videos/${item.id}.mp4`,
      Body: new Uint8Array(await videoResponse.arrayBuffer()),
      ContentType: "video/mp4",
    }),
  );
}

export async function handler(event: unknown): Promise<void> {
  const payload =
    event && typeof event === "object" && "item" in event ? (event.item as unknown) : undefined;
  if (!isVideoItem(payload)) {
    throw new Error("Invalid video generation event");
  }

  await setJobStatus(payload.id, "processing");
  try {
    await generateAndStore(payload);
    await setJobStatus(payload.id, "completed");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Video generation failed";
    try {
      await setJobStatus(payload.id, "failed", message);
    } catch (statusError) {
      console.error("Could not save failed video-job status:", statusError);
    }
    console.error(`Video generation failed for ${payload.id}:`, message);
    throw error;
  }
}
