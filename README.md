<p align="center">
  <img src="assets/icon.png" width="112" alt="Nautica icon">
</p>

<h1 align="center">Nautica</h1>

<p align="center">
  <b>Your AI pictures and videos, with the workflow inside.</b><br>
  A fast local gallery for Linux, Windows and macOS.
</p>

<p align="center">
  <a href="https://scrya.com/nautica"><b>Download</b></a> ·
  <a href="https://scrya.com/nautica/developers"><b>Developers & Plugins</b></a> ·
  <a href="https://scrya.com/ja/nautica/developers"><b>日本語ドキュメント</b></a> ·
  <a href="https://scrya.com/ko/nautica/developers"><b>한국어 문서</b></a> ·
  <a href="https://github.com/scrya-com/nautica-public/issues/new?template=feature.yml"><b>Suggest a feature</b></a> ·
  <a href="https://github.com/scrya-com/nautica-public/issues/new?template=bug.yml"><b>Report a bug</b></a>
</p>

<p align="center">
  <img src="assets/gallery.jpg" width="820" alt="Nautica showing a folder of isometric scenes">
</p>

## Developers & Plugin Ecosystem (English · 日本語 · 한국어)

Build zero-Flutter **Panel Plugins** (`kind: "panel"`) and declarative **Model Adapters** (`kind: "model-adapter"`) inside Nautica's origin-isolated sandbox, and interoperate with **`scrya-pack/v1`** pose, camera, lighting, and expression packs across vendors and models.

- **Public Plugin Index & Web Docs:** [scrya.com/nautica/developers](https://scrya.com/nautica/developers) · [日本語](https://scrya.com/ja/nautica/developers) · [한국어](https://scrya.com/ko/nautica/developers)
- **Developer Guides:**
  - **English:** [`docs/en/`](docs/en/01-quickstart.md) (`01-quickstart` · `02-architecture-and-security` · `03-mouse-and-menus` · `04-model-adapters` · `05-scrya-packs-interop` · `06-submitting-a-pr`)
  - **日本語:** [`docs/ja/`](docs/ja/01-quickstart.md) (`クイックスタート` · `セキュリティ` · `マウス操作` · `モデルアダプター` · `Scrya パック連携` · `PR 手順`)
  - **한국어:** [`docs/ko/`](docs/ko/01-quickstart.md) (`빠른 시작` · `아키텍처 및 보안` · `마우스 및 메뉴` · `모델 어댑터` · `Scrya 팩 연동` · `PR 안내`)
  - **Shared Glossary:** [`docs/GLOSSARY.md`](docs/GLOSSARY.md)
- **Reference Plugins:**
  - [`plugins/scrya-packs-browser/`](plugins/scrya-packs-browser/) — Zero-Flutter Scrya Packs browser & Reference Shelf panel (`scrya/packs-browser`)
  - [`plugins/model-minimax-h3/`](plugins/model-minimax-h3/) — Declarative MiniMax H3 & CodecOPSD Model Adapter (`scrya/model-minimax-h3`)
- **Schemas & Registry:** [`registry/schema/`](registry/schema/) · [`registry/registry.v1.json`](registry/registry.v1.json) · [`tools/validate_registry.py`](tools/validate_registry.py)

## This is the place for suggestions

Nautica gets better from what people ask for. If something is missing, slow, or awkward, tell us:

- **💡 [Suggest a feature](https://github.com/scrya-com/nautica-public/issues/new?template=feature.yml):** an idea, a workflow you wish it handled, a rough edge.
- **🐞 [Report a bug](https://github.com/scrya-com/nautica-public/issues/new?template=bug.yml):** something that doesn't work as it should.
- **🧩 [Submit a plugin PR](docs/en/06-submitting-a-pr.md):** add an entry under `registry/plugins/<handle>/<slug>.json` (PRs welcome in English, 日本語, and 한국어).
- **👍 Vote:** add a 👍 to an [existing issue](https://github.com/scrya-com/nautica-public/issues) you'd like too. We look at the most-wanted first.

The core app source code isn't in this repository; public schemas, developer docs, reference plugins, and the community plugin registry live here.

## What Nautica does

- **Opens big folders fast.** Thousands of pictures and videos in a justified grid, with ratings and colour labels.
- **Keeps the workflow.** Right-click any ComfyUI picture or video to copy its workflow, send frames to First / Last / Reference (`Add` or `Replace`), or send to chat.
- **Plays video natively.** Smooth playback and scrubbing, theatre mode, and a filmstrip.
- **Runs your workflows.** Send the picture on screen into a ComfyUI workflow and watch the queue.
- **Stays local.** Your files never leave your computer.

<p align="center">
  <img src="assets/workflows.jpg" width="820" alt="The viewer with the Workflows panel open">
</p>

## Before you report a bug

1. Search the [open issues](https://github.com/scrya-com/nautica-public/issues) in case it's known.
2. Note your **version** from the About window:
   - **Linux:** menu › About Nautica
   - **macOS:** Nautica Files › About Nautica Files
   - **Windows:** right-click `NauticaFiles.exe` › Properties › Details
3. Everything here is public: please don't attach pictures, videos or logs you wouldn't want others to see.

**Security problems:** please don't open an issue. Email [support@scrya.com](mailto:support@scrya.com) instead (see [SECURITY.md](SECURITY.md)).

---

<p align="center">
  Made with ♥ in Castle Hill by <a href="https://scrya.com">Scrya</a>
</p>
