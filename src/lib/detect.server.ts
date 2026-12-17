import "server-only";

import { z } from "zod";
import { discoveryItems, getItem, type DetectionOutcome } from "./items";

const MODELS = [
  process.env["OPENROUTER_VISION_MODEL"] || "google/gemma-4-26b-a4b-it:free",
  process.env["OPENROUTER_VISION_FALLBACK_MODEL"] || "nvidia/nemotron-3.5-super-vl:free",
];
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const imageSchema = z.string().startsWith("data:image/");

const itemGuide = discoveryItems
  .map((item) => `${item.id}: ${item.name} (${item.type})`)
  .join("\n");

interface OpenRouterResponse {
  choices?: Array<{ message?: { content?: string | null } }>;
}

function parseDetection(content: string): DetectionOutcome {
  const json = content.match(/\{[\s\S]*\}/)?.[0];
  if (!json) throw new Error("OpenRouter returned an invalid detection");

  const parsed: unknown = JSON.parse(json);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("OpenRouter returned an invalid detection");
  }
  const result = parsed as { itemId?: unknown; confidence?: unknown };
  const item = typeof result.itemId === "string" ? getItem(result.itemId) : null;
  const confidenceValue = Number(result.confidence);
  const confidence = Math.max(
    0,
    Math.min(1, Number.isFinite(confidenceValue) ? confidenceValue : 0),
  );

  return {
    matches: item ? [{ item, confidence }] : [],
    best: item ? { item, confidence } : null,
    reliable: Boolean(item && confidence >= 0.6),
    confidence,
  };
}

export async function detectImageFromData(data: string): Promise<DetectionOutcome> {
  const parsedImage = imageSchema.safeParse(data);
  if (!parsedImage.success) {
    throw new Error("A camera image is required");
  }

  const apiKey = process.env["OPENROUTER_API_KEY"];
  if (!apiKey) {
    console.error(
      "Kidora object detection configuration error: OPENROUTER_API_KEY is not configured",
    );
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  try {
    let response: Response | undefined;
    for (let index = 0; index < MODELS.length; index += 1) {
      response = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "Kidora",
        },
        body: JSON.stringify({
          model: MODELS[index],
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Identify the main object or animal in this image. Only choose one supported item below. If the image is unclear or does not show one of these items, return itemId null and confidence 0.\n\nSupported items:\n${itemGuide}\n\nReturn only valid JSON in exactly this shape: {"itemId":"chair or null","confidence":0.0}. Confidence must be between 0 and 1. Do not guess from the list when the image is unclear.`,
                },
                { type: "image_url", image_url: { url: parsedImage.data } },
              ],
            },
          ],
          reasoning: { enabled: true },
        }),
      });

      if (response.status !== 429 || index === MODELS.length - 1) break;
      console.warn(
        `Kidora object detection model ${MODELS[index]} was rate-limited; trying ${MODELS[index + 1]}.`,
      );
    }

    if (!response) throw new Error("OpenRouter request could not be started");
    if (!response.ok) {
      throw new Error(`OpenRouter request failed (HTTP ${response.status})`);
    }

    const payload = (await response.json()) as OpenRouterResponse;
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("OpenRouter returned no detection");

    return parseDetection(content);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected detection error";
    console.error(`Kidora object detection failed: ${message}`);
    throw new Error(message);
  }
}
