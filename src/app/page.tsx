import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 py-24 text-center">
      <h1 className="text-3xl font-bold text-slate-900">誰でも、自動車パーツメーカーになれる世界をつくる</h1>
      <p className="text-slate-600">
        AIとの対話でパーツを企画し、その集合知を需要インサイトに変えるデータプラットフォーム。
      </p>
      <div className="flex gap-4">
        <Link href="/create">
          <Button>企画をはじめる</Button>
        </Link>
        <Link href="/gallery">
          <Button variant="secondary">ギャラリーを見る</Button>
        </Link>
      </div>
    </main>
  );
}
