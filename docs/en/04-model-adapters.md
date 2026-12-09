# Model Adapters: Decoupling Models from Nautica Core

Historically, video models had bespoke UI and ComfyUI node logic (frame-grid rounding, `<Picture N>` tags, prompt sections, video reference extraction). Under `manifest_version: 1`, **every model dialect lives in a declarative `model-adapter` extension**, keeping Nautica core model-agnostic.

See the complete annotated reference in [`plugins/model-minimax-h3/`](../../plugins/model-minimax-h3/).

## Anatomy of a `model-adapter`

1. **`detect`**: Matches workflows by ComfyUI `anyNodeClass` or explicit metadata tag (`explicitTag`).
2. **`frameGrid`**: `{ fps, minFrames, step, offset, hint }` computes exact rendered frames and duration hints (e.g., MiniMax H3 `17k+5` at 24 fps, LTX-2 `8k+1`, Wan `4k+1`).
3. **`slots`**: Declares slot groups (`first`, `last`, `reference`, `audio`), accepted media kinds (`image`, `video`), per-kind caps (`maxByKind: { video: 3 }`), and `tokenGrammar` (`imageTag`, `videoTag`, `triggers`). Nautica's `Send to Reference ▸` right-click submenu and inline `@`/`<` pill editor adapt automatically.
4. **`promptDialect`**: Named structured sections plus an optional pure-JS `linter` module exporting `parsePrompt()`, `lintPrompt()`, and `formatPackItem()`.
5. **`graphRewrites`**: Safe, declarative transformations interpreted by Nautica's runner using a strict allowlist:
   - `bypassIfInputsMissing` — remove optional unattached conditioning/guide nodes
   - `splitTypedSlots` — route dropped videos from image slot groups into typed video loaders and compact remaining image indices
   - `compactInputs` — renumber sparse reference arrays cleanly
   - `remapWidget` — map UI values cleanly to ComfyUI widget keys

## Minimal Sketch for Another Model (e.g. LTX-2 or Wan)

```json
{
  "manifest_version": 1,
  "id": "community/model-wan22",
  "kind": "model-adapter",
  "version": "1.0.0",
  "detect": { "anyNodeClass": ["WanImageToVideo", "WanVaceToVideo"] },
  "frameGrid": { "fps": 16, "minFrames": 5, "step": 4, "offset": 1 },
  "slots": {
    "groups": [
      { "id": "first", "label": "First frame", "max": 1, "accepts": ["image"] },
      { "id": "last", "label": "Last frame", "max": 1, "accepts": ["image"] },
      { "id": "reference", "label": "References", "max": 4, "accepts": ["image"] }
    ],
    "tokenGrammar": { "imageTag": "@ref{n}", "triggers": ["@"] }
  }
}
```
