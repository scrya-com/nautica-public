# Architecture & Security Model

Nautica's gallery app (`nautica://app`) holds per-launch loopback secrets for indexing local folders and launching local AI sidecars. Third-party plugins are strictly separated from that origin.

## Origin Isolation (`nautica-plugin://`)

- Each plugin loads inside `<iframe sandbox="allow-scripts allow-same-origin allow-forms">` on origin `nautica-plugin://<publisher>.<slug>/`.
- `window.parent` is cross-origin isolated; direct DOM or secret access raises a `SecurityError`.
- Direct calls to Nautica's loopback backend (`403 Origin`) or agent sidecar (`401 missing token`) are rejected.

## Strict Per-Plugin CSP

The host injects a Content Security Policy synthesized solely from `manifest.json`:

- `script-src 'self'` — remote `<script src>`, `eval()`, and `new Function()` are blocked and rejected by [`tools/validate_registry.py`](../../tools/validate_registry.py).
- `connect-src` / `img-src` — limited strictly to explicit `https://` origins declared in `host_permissions`. Wildcards (`*`, `<all_urls>`), plain `http://`, `file://`, `localhost`, `127.0.0.1`, and RFC1918 LAN CIDRs are forbidden.

## Opaque `MediaHandle` Tokens & Auth Proxy

- When a user right-clicks a local file and picks a plugin action, Nautica passes an opaque `MediaHandle` (`{ handle, kind, basename, width, height, durationSec, videoTimeSec }`) rather than raw OS filesystem paths unless `media.readPath` is explicitly granted.
- Authenticated Scrya API calls run through the host proxy (`net.fetch(url, { auth: 'scrya' })`) so user tokens never touch plugin storage.

## Signed Registry (`registry.v1.json`)

Published entries in [`registry/registry.v1.json`](../../registry/registry.v1.json) mirror `https://scrya.com/nautica/plugins/registry.v1.json`, pinned by deterministic archive `sha256` hashes and verified with Scrya's Ed25519 signing key.
