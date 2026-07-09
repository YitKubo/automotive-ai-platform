export interface GeneratedImageResult {
  url: string;
  provider: string;
}

export interface ImageGenerator {
  generate(prompt: string): Promise<GeneratedImageResult>;
}
