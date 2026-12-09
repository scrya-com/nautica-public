# 빠른 시작: 첫 번째 Nautica 플러그인 만들기

Nautica 플러그인은 격리된 iframe(`nautica-plugin://<id>/`)에서 동작하는 표준 HTML / CSS / ES 모듈 웹 앱이며, 호스트와 `MessageChannel` JSON-RPC 2.0으로 통신합니다. **Flutter, Dart, Rust 툴체인은 필요하지 않습니다.**

## 1. 확장 유형 선택

- **`panel`** ([`plugins/scrya-packs-browser/`](../../plugins/scrya-packs-browser/)): 갤러리와 워크플로 패널 옆에 검색 그리드, 스토리보드, 외부 API 브라우저 같은 커스텀 탭을 추가합니다.
- **`model-adapter`** ([`plugins/model-minimax-h3/`](../../plugins/model-minimax-h3/)): 슬롯 규칙, 프레임 그리드, 인라인 토큰 문법(`<Picture N>`, `@Image N`), 프롬프트 섹션, 선언적 ComfyUI 그래프 변환을 정의하여 Nautica 코어를 모델 독립적으로 유지합니다.

## 2. 로컬 개발 절차

1. [`plugins/scrya-packs-browser/`](../../plugins/scrya-packs-browser/)를 로컬 개발 폴더로 복사합니다.
   ```bash
   mkdir -p ~/.config/nautica/plugins-dev/my-studio.pose-panel
   cp -r plugins/scrya-packs-browser/* ~/.config/nautica/plugins-dev/my-studio.pose-panel/
   ```
2. `manifest.json`의 `id`(`"my-studio/pose-panel"`), `name`, `description`, `host_permissions`를 수정합니다.
3. [`../GLOSSARY.md`](../GLOSSARY.md) 용어 기준에 맞춰 `_locales/{en,ja,ko}/messages.json`을 작성합니다.
4. Nautica에서 클릭, 드래그, 우클릭 메뉴 동작을 테스트합니다.
5. Pull Request를 열기 전에 검증 스크립트를 실행합니다.
   ```bash
   python3 tools/validate_registry.py
   ```
