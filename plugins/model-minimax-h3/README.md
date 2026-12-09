# MiniMax H3 Model Adapter (`scrya/model-minimax-h3`)

Reference **Model Adapter** demonstrating how model-specific constraints stay completely separate from Nautica's core UI and runner:

- **17k+5 Frame Grid (24 fps):** Declared in `frameGrid` without hardcoding H3 math in core.
- **Typed Slot Limits:** 1 First frame, 1 Last frame, up to 9 References (images or up to 3 videos on `CodecOPSDRef2VAEncode`).
- **Inline Tokens:** `<Picture {n}>` and `<Video {n}>` pill triggers (`@` and `<`), switching cleanly between `refs_only` and `frames_first`.
- **Declarative Graph Rewrites:** Bypasses unattached `MiniMaxH3AddGuide` nodes and splits video references to `LoadVideo` (`ref_videos.ref_video_*`) inside `agent/comfy_runner.py` with zero custom Python execution.
- **Scrya Packs Interop:** `formatPackItem()` in [`h3-linter.js`](h3-linter.js) formats portable `scrya-pack/v1` items into MiniMax H3 structured prompts automatically.
