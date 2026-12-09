# プラグイン・モデルアダプターの Pull Request 手順

[`scrya-com/nautica-public`](https://github.com/scrya-com/nautica-public) への貢献は、**日本語・英語・韓国語** のいずれでも歓迎します。

## 投稿手順

1. ご自身の公開 GitHub リポジトリでプラグインをタグ付きリリースとして公開します。
2. [`entry.v1.schema.json`](../../registry/schema/entry.v1.schema.json) に準拠した定義ファイルを `registry/plugins/<github-handle>/<plugin-slug>.json` に追加します。
3. `title` と `summary` には可能な限り `en` / `ja` / `ko` を用意し、必要最小限の `permissions` と `host_permissions` を記載してください。
4. 手元で検証・インデックス更新を実行します。
   ```bash
   python3 tools/validate_registry.py --build
   python3 tools/validate_registry.py
   ```
5. Pull Request を作成します（PR のタイトルや説明文は日本語のままで構いません）。

## 自動 CI チェック内容

- マニフェスト形式およびネームスペース（`<publisher>/<slug>`）の整合性
- 厳格な CSP 準拠（`eval`、`new Function`、外部スクリプト、`*`、`localhost`、LAN IP の禁止）
- バンドルサイズ上限（`model-adapter`: 512 KB、`panel`: 5 MB）
- SHA-256 ハッシュおよび `registry.v1.json` との一致確認
- EN / JA / KO ドキュメントの存在チェック

マージ後、**https://scrya.com/ja/nautica/developers** および公式インデックスへ自動反映されます。
