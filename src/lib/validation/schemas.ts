import { z } from "zod";

export const createProjectSchema = z.object({
  initialMessage: z.string().min(1).max(2000),
});

export const postMessageSchema = z.object({
  message: z.string().min(1).max(2000),
});

export const regenerateImageSchema = z.object({
  prompt: z.string().min(1).max(2000).optional(),
});

export const publishSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(4000).optional(),
  tags: z.array(z.string().max(40)).max(10).optional(),
});

export const demandSignalSchema = z
  .object({
    type: z.enum(["WANT", "PRICE", "FORK"]),
    priceCents: z.number().int().positive().max(100_000_000).optional(),
  })
  .refine((data) => data.type !== "PRICE" || typeof data.priceCents === "number", {
    message: "priceCents is required when type is PRICE",
    path: ["priceCents"],
  });
