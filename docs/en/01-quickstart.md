# Quickstart: Build Your First Nautica Plugin

Nautica plugins run as standard HTML/CSS/ES-module web apps inside an isolated Chromium/WebKitGTK iframe (`nautica-plugin://<id>/`), communicating with the host over `MessageChannel` JSON-RPC 2.0. **No Flutter, Dart, or Rust toolchain is required.**

## 1. Choose an extension kind

- **`panel`** ([`plugins/scrya-packs-browser/`](../../plugins/scrya-packs-browser/)): Adds custom tabs, visual search grids, storyboards, or external API browsers beside the gallery and workflow sheet.
- **`model-adapter`** ([`plugins/model-minimax-h3/`](../../plugins/model-minimax-h3/)): Declares workflow slot rules, frame grids, inline token grammar (`<Picture N>`, `@Image N`), prompt sections, and safe ComfyUI graph rewrites so Nautica core stays model-agnostic.

## 2. Minimal local setup

1. Copy [`plugins/scrya-packs-browser/`](../../plugins/scrya-packs-browser/) into a local dev folder:
   ```bash
   mkdir -p ~/.config/nautica/plugins-dev/my-studio.pose-panel
   cp -r plugins/scrya-packs-browser/* ~/.config/nautica/plugins-dev/my-studio.pose-panel/
   ```
2. Update `id` (`"my-studio/pose-panel"`), `name`, `description`, and `host_permissions` in `manifest.json`.
3. Add translations in `_locales/{en,ja,ko}/messages.json` using [`../GLOSSARY.md`](../GLOSSARY.md).
4. Test gestures and RPC contracts directly inside Nautica (or standalone in a browser, where RPC calls gracefully no-op).
5. Validate before opening a PR:
   ```bash
   python3 tools/validate_registry.py
   ```
