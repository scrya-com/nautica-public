# Vendor Interoperability Guide: Scrya Packs (`scrya-pack/v1`)

Any third-party studio, ComfyUI custom-node author, or Nautica plugin can **read Scrya Packs** and **publish interoperable packs** without touching internal database tables or custom parsers.

Formal JSON Schema: [`registry/schema/scrya-pack.v1.schema.json`](../../registry/schema/scrya-pack.v1.schema.json).

## 1. The Portable `scrya-pack/v1` Payload

```json
{
  "schema": "scrya-pack/v1",
  "id": "scrya:poses/editorial-standing",
  "provider": "scrya.com",
  "type": "poses",
  "title": {
    "en": "Editorial Standing",
    "ja": "エディトリアル立ちポーズ",
    "ko": "에디토리얼 스탠딩"
  },
  "license": "CC-BY-4.0",
  "safety": { "nsfw": false, "rating": "general" },
  "items": [
    {
      "id": "item_kneel_bed",
      "key": "kneel_bed_side",
      "title": {
        "en": "Kneel on bed (side)",
        "ja": "ベッドで膝立ち（横）",
        "ko": "침대 위 무릎 꿇기 (측면)"
      },
      "tags": ["kneeling", "bed", "side-profile"],
      "prompt": {
        "canonical": "Side-profile kneeling pose on a bed, relaxed shoulders, natural weight shift.",
        "byModel": {
          "scrya/model-minimax-h3": "integrated_multimodal_description: [Shot 1] The subject from <Picture 1> assumes a side-profile kneeling pose..."
        }
      },
      "media": {
        "thumbUrl": "https://pub-a03f8ef7981c443b9941514f2cfd19bb.r2.dev/imagine/...jpg",
        "imageUrl": "https://pub-a03f8ef7981c443b9941514f2cfd19bb.r2.dev/imagine/...png",
        "videoUrl": null,
        "width": 832,
        "height": 1248
      },
      "slotHint": { "preferredGroup": "reference", "role": "pose" },
      "attribution": { "author": "Scrya", "url": "https://studio.scrya.com/packs" }
    }
  ]
}
```

## 2. How External Vendors Plug In

1. **Public Read-Only Catalog & REST API**
   - Unauthenticated clients can query public non-NSFW packs via HTTPS GET (as demonstrated directly in [`plugins/scrya-packs-browser/app.js`](../../plugins/scrya-packs-browser/app.js)).
   - Creators with private or purchased packs pass their Scrya OAuth/JWT token, automatically falling back to the public anon key when unsigned or expired.
   - Cache responses cleanly using HTTP `ETag` / `Cache-Control` and avoid hot-looping remote fetches.
2. **In-Nautica Pack Bus (`nautica.packs.*`)**
   - **Consume:** Plugins with `"packs.read"` call `packs.list({ type, lang })`, `packs.searchItems({ packId, q })`, and `packs.stageItem({ itemId })` (returns an opaque `MediaHandle` ready for `slots.assign`).
   - **Provide your own catalog:** Vendors declare `contributes.packProviders` in `manifest.json` and return `scrya-pack/v1` objects. Nautica merges your packs into the Reference Shelf and lets any workflow right-click `Send to Reference ▸` with them.
3. **Cross-Model Adaptation**
   - Model Adapters implement `formatPackItem(item, activeSlotTag)` (see [`plugins/model-minimax-h3/h3-linter.js`](../../plugins/model-minimax-h3/h3-linter.js)). If `item.prompt.byModel[adapterId]` exists, it wins; otherwise the adapter translates `item.prompt.canonical` into its native tag/prompt dialect.

## 3. Interop Compliance Checklist

- Always display `attribution` and preserve `license` when redistributing or caching pack assets.
- Respect `safety.nsfw` and `safety.rating` — never show mature items in public/default feeds without explicit user opt-in.
- Keep `prompt.canonical` model-neutral in English so downstream EN/JA/KO Model Adapters can localize UI labels separately from generation tokens.
