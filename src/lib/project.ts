import { prisma } from "@/lib/prisma";
import { getChatRunner, getImageGenerator } from "@/lib/ai";
import type { ChatHistoryMessage, PartSpec } from "@/types/spec";

export interface ProjectState {
  projectId: string;
  status: string;
  spec: PartSpec;
  messages: Array<{ id: string; role: string; content: string; createdAt: Date }>;
  image: { id: string; url: string; provider: string } | null;
  forkedFromPostId: string | null;
}

function toSpec(partIdea: {
  title: string | null;
  description: string | null;
  materials: string | null;
  dimensions: string | null;
  styleNotes: string | null;
}): PartSpec {
  return {
    title: partIdea.title ?? "",
    description: partIdea.description ?? "",
    materials: partIdea.materials ?? "",
    dimensions: partIdea.dimensions ?? "",
    styleNotes: partIdea.styleNotes ?? "",
  };
}

export async function getProjectState(projectId: string): Promise<ProjectState | null> {
  const partIdea = await prisma.partIdea.findUnique({
    where: { id: projectId },
    include: {
      chatMessages: { orderBy: { createdAt: "asc" } },
      currentImage: true,
    },
  });
  if (!partIdea) return null;

  return {
    projectId: partIdea.id,
    status: partIdea.status,
    spec: toSpec(partIdea),
    messages: partIdea.chatMessages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt,
    })),
    image: partIdea.currentImage
      ? { id: partIdea.currentImage.id, url: partIdea.currentImage.url, provider: partIdea.currentImage.provider }
      : null,
    forkedFromPostId: partIdea.forkedFromPostId,
  };
}

export async function runTurnAndPersist(projectId: string, userMessage: string): Promise<void> {
  const partIdea = await prisma.partIdea.findUniqueOrThrow({
    where: { id: projectId },
    include: { chatMessages: { orderBy: { createdAt: "asc" } } },
  });

  const history: ChatHistoryMessage[] = partIdea.chatMessages.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.content,
  }));

  const previousSpec: PartSpec | null = partIdea.title ? toSpec(partIdea) : null;

  const runChat = getChatRunner();
  const result = await runChat(history, userMessage, previousSpec);

  await prisma.chatMessage.create({ data: { partIdeaId: projectId, role: "user", content: userMessage } });
  await prisma.chatMessage.create({
    data: {
      partIdeaId: projectId,
      role: "assistant",
      content: result.reply,
      rawSpecJson: JSON.stringify(result.spec),
    },
  });

  let currentImageId = partIdea.currentImageId;
  if (result.shouldRegenerateImage) {
    const generator = getImageGenerator();
    const { url, provider } = await generator.generate(result.imagePrompt);
    const image = await prisma.generatedImage.create({
      data: { partIdeaId: projectId, url, prompt: result.imagePrompt, provider },
    });
    currentImageId = image.id;
  }

  await prisma.partIdea.update({
    where: { id: projectId },
    data: {
      title: result.spec.title,
      description: result.spec.description,
      materials: result.spec.materials,
      dimensions: result.spec.dimensions,
      styleNotes: result.spec.styleNotes,
      currentImageId,
    },
  });
}

export async function regenerateProjectImage(projectId: string, explicitPrompt?: string): Promise<void> {
  const partIdea = await prisma.partIdea.findUniqueOrThrow({ where: { id: projectId } });
  const spec = toSpec(partIdea);
  const prompt =
    explicitPrompt ||
    [spec.title, spec.styleNotes, spec.materials, "automotive part concept render"].filter(Boolean).join(", ");

  const generator = getImageGenerator();
  const { url, provider } = await generator.generate(prompt);
  const image = await prisma.generatedImage.create({
    data: { partIdeaId: projectId, url, prompt, provider },
  });
  await prisma.partIdea.update({ where: { id: projectId }, data: { currentImageId: image.id } });
}

export async function createForkProject(postId: string, creatorId: string) {
  const post = await prisma.galleryPost.findUniqueOrThrow({ where: { id: postId } });

  const partIdea = await prisma.partIdea.create({
    data: {
      creatorId,
      vehicleModel: post.vehicleModel,
      partCategory: post.partCategory,
      title: post.title,
      description: post.description,
      materials: post.materials,
      dimensions: post.dimensions,
      styleNotes: post.styleNotes,
      forkedFromPostId: post.id,
    },
  });

  const image = await prisma.generatedImage.create({
    data: {
      partIdeaId: partIdea.id,
      url: post.imageUrl,
      prompt: `Forked from gallery post "${post.title}"`,
      provider: "fork:copy",
    },
  });

  await prisma.partIdea.update({ where: { id: partIdea.id }, data: { currentImageId: image.id } });

  await prisma.chatMessage.create({
    data: {
      partIdeaId: partIdea.id,
      role: "assistant",
      content: `このアイデアは「${post.title}」からフォークしました。続けて改善したい点をチャットで伝えてください。`,
    },
  });

  return partIdea;
}
