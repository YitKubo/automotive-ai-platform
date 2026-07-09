import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "creatorId";
const ONE_YEAR = 60 * 60 * 24 * 365;

/** Reads the anonymous creator cookie without creating one. Safe to call anywhere. */
export async function getCreatorId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}

/** Reads or creates the anonymous creator identity. Only call from Route Handlers (mutating requests). */
export async function getOrCreateCreatorId(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(COOKIE_NAME)?.value;

  if (existing) {
    const creator = await prisma.creator.findUnique({ where: { id: existing } });
    if (creator) return existing;
  }

  const id = crypto.randomUUID();
  await prisma.creator.create({ data: { id } });
  cookieStore.set(COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
  });
  return id;
}
