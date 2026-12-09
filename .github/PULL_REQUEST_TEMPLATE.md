## Summary / 概要 / 요약
<!-- English, 日本語, or 한국어 are all welcome! -->

- Plugin ID (`<publisher>/<slug>`):
- Kind (`panel` | `model-adapter`):
- Supported languages (`en`, `ja`, `ko`):
- Repository & release tag URL:

## Checklist / チェックリスト / 체크리스트
- [ ] Only added/updated `registry/plugins/<publisher>/<slug>.json` and/or updated `registry/registry.v1.json` via `python3 tools/validate_registry.py --build`
- [ ] `python3 tools/validate_registry.py` passes locally
- [ ] Minimal permissions & explicit `https://` `host_permissions` only (no `*`, `localhost`, or LAN IPs)
- [ ] Localized UI chrome (`_locales/{en,ja,ko}/messages.json`) without translating prompt syntax or file names
- [ ] Tested inside Nautica (`click`, `Shift+Click`, middle-click, right-click `Send to Reference ▸ Add / Replace`)
