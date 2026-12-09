# ベンダー連携ガイド: Scrya パック相互運用仕様 (`scrya-pack/v1`)

外部ツール、ComfyUI カスタムノード作者、他社スタジオのワークフローは、内部のデータベース構造に直接依存することなく **Scrya パックの読み取り** および **互換パックの提供** を行えます。

正式な JSON スキーマ: [`registry/schema/scrya-pack.v1.schema.json`](../../registry/schema/scrya-pack.v1.schema.json)

## 1. モデル非依存・多言語フォーマット `scrya-pack/v1`

- `title` / `items[].title`: `en` / `ja` / `ko` の UI 表示名
- `prompt.canonical`: モデル固有構文を含まない汎用英語プロンプト
- `prompt.byModel`: `scrya/model-minimax-h3` など特定アダプター向けの最適化済みプロンプト（省略時は各モデルアダプターの `formatPackItem()` が `canonical` から自動生成）
- `media`: `thumbUrl`, `imageUrl`, `videoUrl`, `width`, `height`, `sha256`
- `slotHint`: `preferredGroup`（`reference` / `first` / `last` / `audio`）と `role`
- `safety` & `attribution`: NSFW フラグ、ライセンス、作者クレジット

## 2. 他社ベンダー・外部アプリからの接続方法

1. **公開 HTTPS API（読み取り＋フォールバック）**
   - 公開パックは認証なしで参照できます（[`plugins/scrya-packs-browser/app.js`](../../plugins/scrya-packs-browser/app.js) 参照）。
   - サインイン済みクリエイターの個人パック・購入済みパックを参照する場合は Bearer JWT を送信し、未ログインや期限切れ時は自動で公開カタログへフォールバックする設計が推奨されます。
2. **Nautica 内パックバス (`nautica.packs.*`)**
   - **利用側 (`packs.read`)**: `packs.list()`, `packs.searchItems()`, `packs.stageItem()` を呼び出し、どのモデルのスロットにもそのまま渡せる `MediaHandle` を取得します。
   - **提供側 (`contributes.packProviders`)**: `scrya-pack/v1` 形式で自社のポーズ・ライティング・カメラカタログを返すと、Nautica のリファレンス棚および右クリックメニューに自動で統合されます。
3. **モデル間の相互変換**
   - 別のモデルベンダーが独自の `model-adapter` を作成し、`formatPackItem(item, activeTag)` を実装すれば、既存のすべての Scrya パックがそのまま新モデルで利用できます。

## 3. 相互運用の原則

- `attribution` と `license` を保持・表示してください。
- `safety.nsfw` が `true` の項目はユーザーの明示的な許可なしに一般表示へ混在させないでください。
- `prompt.canonical` は下流のどのモデルアダプターでも変換できるよう中立的な記述に保ってください。
