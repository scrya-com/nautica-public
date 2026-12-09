# クイックスタート: 最初の Nautica プラグインを作る

Nautica のプラグインは、分離された iframe（`nautica-plugin://<id>/`）上で動作する標準的な HTML / CSS / ES モジュールです。`MessageChannel` JSON-RPC 2.0 経由でホストと通信し、**Flutter・Dart・Rust のツールチェーンは不要です**。

## 1. 拡張機能の種類を選ぶ

- **`panel`** ([`plugins/scrya-packs-browser/`](../../plugins/scrya-packs-browser/)): ギャラリーやワークフロー画面の横に、検索グリッド・ストーリーボード・外部 API ブラウザなどのタブを追加します。
- **`model-adapter`** ([`plugins/model-minimax-h3/`](../../plugins/model-minimax-h3/)): スロット構成、フレーム単位（グリッド）、インライントークン（`<Picture N>`, `@Image N`）、プロンプトセクション、ComfyUI ノードの宣言的書き換えを定義し、Nautica 本体を特定モデルに依存させません。

## 2. ローカル開発の手順

1. [`plugins/scrya-packs-browser/`](../../plugins/scrya-packs-browser/) をローカル開発用フォルダーへコピーします。
   ```bash
   mkdir -p ~/.config/nautica/plugins-dev/my-studio.pose-panel
   cp -r plugins/scrya-packs-browser/* ~/.config/nautica/plugins-dev/my-studio.pose-panel/
   ```
2. `manifest.json` の `id`（`"my-studio/pose-panel"`）、`name`、`description`、`host_permissions` を更新します。
3. [`../GLOSSARY.md`](../GLOSSARY.md) の用語統一に従って `_locales/{en,ja,ko}/messages.json` を追加します。
4. Nautica 上でクリック・ドラッグ・右クリックメニューの動作を確認します。
5. Pull Request を送る前に検証スクリプトを実行します。
   ```bash
   python3 tools/validate_registry.py
   ```
