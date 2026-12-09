# モデルアダプター: モデル固有ロジックを Nautica 本体から分離する

フレーム計算（`17k+5` など）、`<Picture N>` タグ記法、構造化プロンプト、動画リファレンスの抽出ルールはモデルごとに異なります。`manifest_version: 1` の **`model-adapter`** を使うことで、これらをすべて宣言的な拡張機能として分離できます。

実装例は [`plugins/model-minimax-h3/`](../../plugins/model-minimax-h3/) を参照してください。

## `model-adapter` の主な構成要素

1. **`detect`**: `anyNodeClass` または `explicitTag` により、読み込んだ ComfyUI ワークフローを自動判別します。
2. **`frameGrid`**: `{ fps, minFrames, step, offset, hint }` でレンダリング実フレーム数と秒数表示を計算します（例: MiniMax H3 は `17k+5`, LTX-2 は `8k+1`, Wan は `4k+1`）。
3. **`slots`**: 入力枠グループ（`first`, `last`, `reference`, `audio`）、受け入れ形式（`image`, `video`）、種別上限（`maxByKind`）、`tokenGrammar` を宣言します。これにより右クリックの追加/置き換えメニューやインライン補完が自動で対応します。
4. **`promptDialect`**: セクション見出しと、DOM なしの純粋 ES モジュール `linter`（`parsePrompt`, `lintPrompt`, `formatPackItem`）を定義します。
5. **`graphRewrites`**: 安全な許可リストのみを用いた宣言的ノード書き換えです。サードパーティ製アダプターがサイドカー上で任意の Python を実行することはありません。
   - `bypassIfInputsMissing`
   - `splitTypedSlots`
   - `compactInputs`
   - `remapWidget`
