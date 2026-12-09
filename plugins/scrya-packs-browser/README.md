# Scrya Prompt & Pose Packs (`scrya/packs-browser`)

Zero-Flutter reference **Panel Plugin** for Nautica (`manifest_version: 1`), translated into **English**, **日本語**, and **한국어**.

## What it demonstrates

- **Origin isolation (`nautica-plugin://scrya.packs-browser/`):** runs cleanly without Dart/Flutter or access to local files/ports.
- **Scrya Packs interop (`scrya-pack/v1`):** reads and provides pose/camera/lighting/expression packs across Nautica workflows.
- **Full mouse & pointer fidelity:**
  - `Click` → inject prompt
  - `Shift+Click` → append to active prompt
  - `Middle-click` or `Drag` → send image to next open Reference slot
  - `Right-click` → opens Nautica's native context menu (including `Send to First frame`, `Send to Last frame`, and `Send to Reference ▸ Add / Replace Ref N`)
- **Trilingual localization:** `_locales/{en,ja,ko}/messages.json` synchronized with `events.localeChanged`.
