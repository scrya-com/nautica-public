# Submitting a Plugin or Model Adapter PR (EN · 日本語 · 한국어)

Contributions to [`scrya-com/nautica-public`](https://github.com/scrya-com/nautica-public) are welcome in **English**, **日本語**, and **한국어**.

## Step-by-Step PR Flow

1. Host your plugin source in a public repository and cut a tagged release.
2. Add one file per plugin under `registry/plugins/<your-github-handle>/<plugin-slug>.json` matching [`entry.v1.schema.json`](../../registry/schema/entry.v1.schema.json).
3. Include localized `title` and `summary` strings (at least `en`, and `ja` / `ko` wherever possible) plus minimal `permissions` and `host_permissions`.
4. Run the validator locally and rebuild the compiled catalog:
   ```bash
   python3 tools/validate_registry.py --build
   python3 tools/validate_registry.py
   ```
5. Open a Pull Request (PR titles and descriptions may be written in English, Japanese, or Korean).

## Automated CI Review Gates

[`validate-pr.yml`](../../.github/workflows/validate-pr.yml) checks every PR automatically:
- Manifest JSON validity & publisher namespace ownership (`<publisher>/<slug>`)
- Strict CSP compatibility (no `eval`, `new Function`, remote scripts, `*`, `localhost`, or LAN IPs)
- Bundle size cap (`512 KB` for `model-adapter`, `5 MB` for `panel`)
- Exact SHA-256 checksum match & `registry.v1.json` sync
- Trilingual docs presence (`docs/{en,ja,ko}/`)

Once merged, entries are published to the live searchable index at **https://scrya.com/nautica/developers**.
