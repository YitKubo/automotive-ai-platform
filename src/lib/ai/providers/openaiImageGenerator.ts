import OpenAI from "openai";
import { randomUUID } from "node:crypto";
import { env } from "@/lib/env";
import type { ImageGenerator, GeneratedImageResult } from "@/lib/ai/imageGenerator";
import type { ImageStorage } from "@/lib/storage/imageStorage";

export class OpenAIImageGenerator implements ImageGenerator {
  private readonly client: OpenAI;

  constructor(private readonly storage: ImageStorage) {
    this.client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }

  async generate(prompt: string): Promise<GeneratedImageResult> {
    const response = await this.client.images.generate({
      model: "gpt-image-1",
      prompt,
      size: "1024x1024",
      quality: "low",
    });

    const b64 = response.data?.[0]?.b64_json;
    if (!b64) {
      throw new Error("OpenAI image generation returned no image data.");
    }

    const url = await this.storage.save(Buffer.from(b64, "base64"), `${randomUUID()}.png`);
    return { url, provider: "openai:gpt-image-1" };
  }
}
