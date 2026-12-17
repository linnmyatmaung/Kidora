import "server-only";

import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getItem, type DiscoveryItem } from "./items";

const SIGNED_URL_TTL_SECONDS = 3600;
const STALE_JOB_MS = 17 * 60 * 1000;

let cachedS3Client: { region: string | undefined; client: S3Client } | undefined;
let cachedLambdaClient: { region: string | undefined; client: LambdaClient } | undefined;

function getAwsRegion(): string | undefined {
  const explicitRegion = process.env["KIDORA_AWS_REGION"];
  if (explicitRegion) return explicitRegion;
  const arn = process.env["KIDORA_VIDEO_LAMBDA_ARN"];
  const match = arn?.match(/^arn:[^:]+:lambda:([^:]+):/);
  return match?.[1] || process.env["AWS_REGION"];
}

function getS3Client(): S3Client {
  const region = getAwsRegion();
  if (!cachedS3Client || cachedS3Client.region !== region) {
    cachedS3Client = { region, client: new S3Client(region ? { region } : {}) };
  }
  return cachedS3Client.client;
}

function getLambdaClient(): LambdaClient {
  const region = getAwsRegion();
  if (!cachedLambdaClient || cachedLambdaClient.region !== region) {
    cachedLambdaClient = { region, client: new LambdaClient(region ? { region } : {}) };
  }
  return cachedLambdaClient.client;
}

export type VideoJobStatus = "processing" | "completed" | "failed";

interface StoredJob {
  status: VideoJobStatus;
  updatedAt: string;
  error?: string;
}

export interface VideoJobResult {
  id: string;
  status: VideoJobStatus;
  videoUrl: string | null;
  generated: boolean;
  error?: string;
}

function getBucketName(): string {
  const bucket = process.env["KIDORA_VIDEO_BUCKET"];
  if (!bucket) throw new Error("KIDORA_VIDEO_BUCKET is not configured");
  return bucket;
}

function getLambdaArn(): string {
  const arn = process.env["KIDORA_VIDEO_LAMBDA_ARN"];
  if (!arn) throw new Error("KIDORA_VIDEO_LAMBDA_ARN is not configured");
  return arn;
}

function getS3StatusCode(error: unknown): number | undefined {
  if (!error || typeof error !== "object" || !("$metadata" in error)) return undefined;
  const metadata = error.$metadata;
  if (!metadata || typeof metadata !== "object" || !("httpStatusCode" in metadata))
    return undefined;
  return typeof metadata.httpStatusCode === "number" ? metadata.httpStatusCode : undefined;
}

function getObjectKeys(item: DiscoveryItem) {
  return {
    video: `videos/${item.id}.mp4`,
    job: `jobs/${item.id}.json`,
  };
}

async function getStoredVideoUrl(item: DiscoveryItem): Promise<string | null> {
  const bucket = getBucketName();
  const { video } = getObjectKeys(item);
  const s3 = getS3Client();

  try {
    await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: video }));
  } catch (error) {
    if (getS3StatusCode(error) === 404) return null;
    throw error;
  }

  return getSignedUrl(s3, new GetObjectCommand({ Bucket: bucket, Key: video }), {
    expiresIn: SIGNED_URL_TTL_SECONDS,
  });
}

async function readJob(item: DiscoveryItem): Promise<StoredJob | null> {
  const bucket = getBucketName();
  const { job } = getObjectKeys(item);

  try {
    const response = await getS3Client().send(new GetObjectCommand({ Bucket: bucket, Key: job }));
    const parsed: unknown = JSON.parse(await response.Body!.transformToString());
    if (
      parsed &&
      typeof parsed === "object" &&
      "status" in parsed &&
      (parsed.status === "processing" ||
        parsed.status === "completed" ||
        parsed.status === "failed") &&
      "updatedAt" in parsed &&
      typeof parsed.updatedAt === "string"
    ) {
      return {
        status: parsed.status,
        updatedAt: parsed.updatedAt,
        ...("error" in parsed && typeof parsed.error === "string" ? { error: parsed.error } : {}),
      };
    }
    throw new Error(`Invalid video job state stored for ${item.id}`);
  } catch (error) {
    if (getS3StatusCode(error) === 404) return null;
    throw error;
  }
}

async function writeJob(item: DiscoveryItem, state: StoredJob, ifNoneMatch?: "*"): Promise<void> {
  const bucket = getBucketName();
  const { job } = getObjectKeys(item);
  await getS3Client().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: job,
      Body: JSON.stringify(state),
      ContentType: "application/json",
      ...(ifNoneMatch ? { IfNoneMatch: ifNoneMatch } : {}),
    }),
  );
}

async function invokeVideoLambda(item: DiscoveryItem): Promise<void> {
  const response = await getLambdaClient().send(
    new InvokeCommand({
      FunctionName: getLambdaArn(),
      InvocationType: "Event",
      Payload: JSON.stringify({
        item: {
          id: item.id,
          name: item.name,
          type: item.type,
          steps: item.steps.map((step) => step.title),
        },
      }),
    }),
  );
  if (response.StatusCode !== 202) {
    throw new Error(
      `Video generation Lambda rejected the job (HTTP ${response.StatusCode ?? "unknown"})`,
    );
  }
}

function result(
  item: DiscoveryItem,
  status: VideoJobStatus,
  videoUrl: string | null = null,
  error?: string,
): VideoJobResult {
  return {
    id: item.id,
    status,
    videoUrl,
    generated: status === "completed" && !item.video,
    ...(error ? { error } : {}),
  };
}

export async function getVideoJob(itemId: string): Promise<VideoJobResult | null> {
  const item = getItem(itemId);
  if (!item) return null;
  if (item.video) return result(item, "completed", item.video);

  const videoUrl = await getStoredVideoUrl(item);
  if (videoUrl) return result(item, "completed", videoUrl);

  const job = await readJob(item);
  if (!job) return null;
  if (job.status === "processing" && Date.now() - Date.parse(job.updatedAt) > STALE_JOB_MS) {
    return result(item, "failed", null, "Video generation timed out. Please try again.");
  }

  return result(item, job.status, null, job.error);
}

export async function startVideoJob(itemId: string): Promise<VideoJobResult | null> {
  const item = getItem(itemId);
  if (!item) return null;
  if (item.video) return result(item, "completed", item.video);

  const videoUrl = await getStoredVideoUrl(item);
  if (videoUrl) return result(item, "completed", videoUrl);

  const currentJob = await readJob(item);
  if (
    currentJob?.status === "processing" &&
    Date.now() - Date.parse(currentJob.updatedAt) <= STALE_JOB_MS
  ) {
    return result(item, "processing");
  }

  if (currentJob) {
    await writeJob(item, { status: "processing", updatedAt: new Date().toISOString() });
  } else {
    try {
      await writeJob(item, { status: "processing", updatedAt: new Date().toISOString() }, "*");
    } catch (error) {
      if (getS3StatusCode(error) !== 412 && getS3StatusCode(error) !== 409) throw error;
      const competingJob = await readJob(item);
      if (competingJob?.status === "processing") return result(item, "processing");
      throw new Error("Video generation is already being started. Please retry shortly.");
    }
  }

  try {
    await invokeVideoLambda(item);
    return result(item, "processing");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start video generation";
    await writeJob(item, {
      status: "failed",
      updatedAt: new Date().toISOString(),
      error: message,
    });
    throw error;
  }
}
