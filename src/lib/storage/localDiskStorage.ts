import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ImageStorage } from "./imageStorage";

// Dev-only: writes to public/generated/ so Next.js serves it as a static asset.
// NOTE: this will not work on a read-only-filesystem serverless deploy (e.g. Vercel
// functions) — swap in a real object-storage ImageStorage implementation before shipping.
export class LocalDiskStorage implements ImageStorage {
  private readonly dir = path.join(process.cwd(), "public", "generated");

  async save(bytes: Buffer, filename: string): Promise<string> {
    await mkdir(this.dir, { recursive: true });
    await writeFile(path.join(this.dir, filename), bytes);
    return `/generated/${filename}`;
  }
}
