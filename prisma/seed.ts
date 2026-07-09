import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";

const url = process.env.DATABASE_URL || "file:./dev.db";
const adapter = url.startsWith("file:") ? new PrismaBetterSqlite3({ url }) : new PrismaPg(url);
const prisma = new PrismaClient({ adapter });

const DEMO_CREATOR_ID = "seed-demo-creator";

const demoPosts = [
  {
    title: "スポーツSUV用 軽量カーボングリル",
    description: "走行風の抜けを意識した攻撃的なフロントグリル。純正比で約30%軽量化。",
    materials: "カーボンファイバー製",
    dimensions: "純正グリル形状に準拠",
    styleNotes: "艶消しブラック仕上げ、シャープなライン",
    vehicleModel: "スポーツSUV",
    partCategory: "グリル",
    tags: ["SUV", "グリル", "カーボン"],
  },
  {
    title: "軽自動車向け 木目調インテリアパネル",
    description: "無機質な内装に温かみを加える貼り替え式の木目調パネル。",
    materials: "天然木突板 + ABS樹脂ベース",
    dimensions: "純正センターパネルに合わせたカット",
    styleNotes: "ウォールナット調、マット仕上げ",
    vehicleModel: "軽自動車",
    partCategory: "インテリアパネル",
    tags: ["軽自動車", "内装", "木目調"],
  },
  {
    title: "ミニバン用 大型ルーフスポイラー",
    description: "高速走行時の安定性向上を狙ったルーフエンドスポイラー。",
    materials: "ポリウレタン成形",
    dimensions: "全幅1,500mm 高さ80mm",
    styleNotes: "純正塗装色に合わせたペイント対応可",
    vehicleModel: "ミニバン",
    partCategory: "スポイラー",
    tags: ["ミニバン", "スポイラー"],
  },
];

function placeholderImage(title: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768" viewBox="0 0 768 768">
    <rect width="768" height="768" fill="#e2e8f0"/>
    <rect x="16" y="16" width="736" height="736" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="8 8"/>
    <text x="32" y="80" font-size="24" font-weight="bold" fill="#1e293b" font-family="sans-serif">${title}</text>
    <text x="32" y="120" font-size="16" fill="#64748b" font-family="sans-serif">SEED DEMO IMAGE (placeholder)</text>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

async function main() {
  await prisma.creator.upsert({
    where: { id: DEMO_CREATOR_ID },
    create: { id: DEMO_CREATOR_ID },
    update: {},
  });

  for (const [i, demo] of demoPosts.entries()) {
    const imageUrl = placeholderImage(demo.title);

    const partIdea = await prisma.partIdea.create({
      data: {
        creatorId: DEMO_CREATOR_ID,
        title: demo.title,
        description: demo.description,
        materials: demo.materials,
        dimensions: demo.dimensions,
        styleNotes: demo.styleNotes,
        vehicleModel: demo.vehicleModel,
        partCategory: demo.partCategory,
        status: "saved",
      },
    });

    const image = await prisma.generatedImage.create({
      data: { partIdeaId: partIdea.id, url: imageUrl, prompt: demo.title, provider: "seed:svg" },
    });
    await prisma.partIdea.update({ where: { id: partIdea.id }, data: { currentImageId: image.id } });

    const post = await prisma.galleryPost.create({
      data: {
        partIdeaId: partIdea.id,
        creatorId: DEMO_CREATOR_ID,
        title: demo.title,
        description: demo.description,
        materials: demo.materials,
        dimensions: demo.dimensions,
        styleNotes: demo.styleNotes,
        vehicleModel: demo.vehicleModel,
        partCategory: demo.partCategory,
        tagsJson: JSON.stringify(demo.tags),
        imageUrl,
      },
    });

    await prisma.demandSignal.create({
      data: { galleryPostId: post.id, creatorId: DEMO_CREATOR_ID, type: "WANT", active: true },
    });
    await prisma.demandSignal.create({
      data: { galleryPostId: post.id, creatorId: DEMO_CREATOR_ID, type: "PRICE", priceCents: (i + 1) * 1_500_000 },
    });
  }

  console.log(`Seeded ${demoPosts.length} demo gallery posts.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
