# アーキテクチャとセキュリティモデル

Nautica 本体の画面（`nautica://app`）はローカルフォルダー索引やサイドカー起動のための認証秘密を保持しています。サードパーティ製プラグインはこの特権オリジンから厳格に隔離されます。

## オリジン分離 (`nautica-plugin://`)

- プラグインは `<iframe sandbox="allow-scripts allow-same-origin allow-forms">` 内で `nautica-plugin://<publisher>.<slug>/` として読み込まれます。
- `window.parent` はクロスオリジン分離されており、親 DOM や秘密情報へのアクセスは `SecurityError` で遮断されます。
- ローカルバックエンドやサイドカーへの直接リクエストもオリジンチェックおよびトークン検証で拒否されます。

## プラグインごとの厳格な CSP

ホストは `manifest.json` から次の Content Security Policy を生成します。

- `script-src 'self'` — 外部 `<script src>`、`eval()`、`new Function()` は許可されず、[`tools/validate_registry.py`](../../tools/validate_registry.py) でも拒否されます。
- `connect-src` / `img-src` — `host_permissions` に明記された `https://` オリジンのみ許可します。ワイルドカード（`*`、`<all_urls>`）、非暗号化 `http://`、`file://`、`localhost`、`127.0.0.1`、プライベート LAN IP は禁止です。

## 不透明 `MediaHandle` トークンとホストプロキシ

- ユーザーが画像を右クリックしてプラグインアクションを呼び出す際、明示的に `media.readPath` が付与されていない限り、Nautica は OS のフルパスではなく不透明トークン `MediaHandle` のみを渡します。
- 認証が必要な Scrya API 通信はホスト側のプロキシ（`net.fetch(url, { auth: 'scrya' })`）を経由し、トークン自体はプラグインへ公開されません。

## 署名付きカタログ (`registry.v1.json`)

[`registry/registry.v1.json`](../../registry/registry.v1.json) は `https://scrya.com/nautica/plugins/registry.v1.json` として配信され、SHA-256 チェックサムと Ed25519 署名で改ざんを防止します。
