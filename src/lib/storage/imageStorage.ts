export interface ImageStorage {
  /** Persists image bytes and returns a URL the browser can load. */
  save(bytes: Buffer, filename: string): Promise<string>;
}
