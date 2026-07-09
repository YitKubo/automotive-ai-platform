# AI Automotive Creator Platform

「誰でも、自動車パーツメーカーになれる世界をつくる」— AIとの対話で自動車パーツを企画し、
その集合知（欲しい・価格・フォーク）を需要インサイトに変えるプラットフォームの Phase 1 実装です。

## できること

1. **チャットで企画する** — 自然言語で要望を入力すると、AIがタイトル・素材・寸法・スタイルノートなどの仕様と、コンセプト画像を提案します。
2. **対話で磨き上げる** — 追加のメッセージで仕様と画像を更新できます（見た目に関わる変更のときだけ画像を再生成）。
3. **保存・共有** — 完成した企画をギャラリーに公開できます（公開後は他ユーザーの反応履歴を守るため、スナップショットとして固定されます）。
4. **需要シグナルを集める** — ギャラリーの各投稿に対して「欲しい」トグル、「いくらなら買うか」の価格申告、「フォーク」（他人の企画から派生して自分の企画を始める）ができ、匿名の需要データとして蓄積されます。

## 技術スタック

- Next.js (App Router) + TypeScript, Tailwind CSS
- Prisma ORM — 開発は SQLite（ゼロセットアップ）、本番は Postgres（`docker-compose.yml` 参照）
- チャット/仕様提案: Anthropic Claude API（`@anthropic-ai/sdk`, 構造化出力）
- 画像生成: OpenAI `gpt-image-1`（差し替え可能な `ImageGenerator` インターフェース経由）
- APIキー未設定でも動作する **MOCK MODE**（決定的なダミー応答・SVGプレースホルダー画像）

## セットアップ

```bash
npm install
cp .env.example .env   # 必要に応じて DATABASE_URL / ANTHROPIC_API_KEY / OPENAI_API_KEY を設定
npx prisma generate
npx prisma db push     # SQLite に dev.db を作成
npx prisma db seed     # デモ用のギャラリー投稿を3件投入（任意）
npm run dev
```

`http://localhost:3000` を開いてください。

### 環境変数（すべて未設定でも起動できます）

| 変数 | 説明 | 未設定時の挙動 |
|---|---|---|
| `DATABASE_URL` | 例: `file:./dev.db`（開発） / `postgres://...`（本番） | `file:./dev.db` がデフォルト |
| `ANTHROPIC_API_KEY` | Claude API キー | チャット応答はモック実装で動作 |
| `OPENAI_API_KEY` | OpenAI API キー（`gpt-image-1`） | 画像生成はSVGプレースホルダーで動作 |

APIキーを設定すると、コードの変更なしに同じ画面のまま実際のAI連携（Claudeとの対話・実画像生成）に切り替わります
（`src/lib/ai/index.ts` のファクトリ関数がキーの有無で実装を自動選択します）。

### 本番DB（Postgres）を使う場合

Docker が使える環境であれば:

```bash
docker compose up -d postgres
# .env の DATABASE_URL を postgres://... に変更後
npx prisma migrate dev
```

## 動作確認手順

1. `curl localhost:3000/api/health` — DB接続とAIプロバイダーの状態（`claude`/`mock`, `openai`/`mock`）を確認。
2. `/create` でアイデアを入力 → AIの提案（仕様・画像）が表示されることを確認。
3. 追加メッセージを送信 → 仕様・画像が更新されることを確認（`npx prisma studio` でDBの中身も確認可）。
4. 「ギャラリーに保存」→ `/gallery` に投稿が表示されることを確認。
5. 投稿詳細ページで「欲しい」「価格を送信」「フォークして改善する」を操作し、需要シグナルが記録されることを確認。

## ディレクトリ構成（抜粋）

```
prisma/schema.prisma       DBスキーマ（Creator, PartIdea, ChatMessage, GeneratedImage, GalleryPost, DemandSignal）
prisma/seed.ts             デモ投稿の投入スクリプト
src/lib/ai/                Claude連携・画像生成・モック実装・プロンプト
src/lib/project.ts          企画プロジェクトの状態管理・チャットターン実行・フォーク生成
src/lib/gallery.ts          ギャラリー投稿の集計（欲しい数・平均価格など）
src/app/api/                REST APIルート（projects, gallery, signals, health）
src/components/chat/         企画チャットのUI（ChatWorkspace, SpecPanel, ImagePanel）
src/components/gallery/      ギャラリーのUI（GalleryGrid, GalleryCard, DemandSignalBar）
```

## 既知のスコープ上の前提

- 匿名Cookieによる識別（`creatorId`）を使用しており、ログイン機能はありません。デバイスをまたいだ同一性は保証されません。
- 生成画像はローカルディスク（`public/generated/`）に保存されます。サーバーレス環境（例: Vercel）へ本番デプロイする際は、S3等のオブジェクトストレージ実装への差し替えが必要です（`src/lib/storage/imageStorage.ts` のインターフェースを実装するだけで差し替え可能）。
- 需要シグナルの重複排除はアプリケーション層で行っています（DB制約ではありません）。
