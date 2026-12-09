# 벤더 상호운용 가이드: Scrya 팩 표준 (`scrya-pack/v1`)

서드파티 스튜디오, ComfyUI 커스텀 노드 개발자, 외부 제작 도구는 내부 DB 테이블 구조에 결합하지 않고도 **Scrya 팩을 읽고** **호환 팩을 공급**할 수 있습니다.

JSON 스키마: [`registry/schema/scrya-pack.v1.schema.json`](../../registry/schema/scrya-pack.v1.schema.json)

## 1. 모델 독립적 다국어 포맷 `scrya-pack/v1`

- `title` / `items[].title`: `en` / `ja` / `ko` UI 표시 제목
- `prompt.canonical`: 특정 모델 문법에 의존하지 않는 표준 영문 프롬프트
- `prompt.byModel`: `scrya/model-minimax-h3` 등 특정 모델에 맞춘 오버라이드(없으면 활성 모델 어댑터의 `formatPackItem()`이 `canonical`을 자동 변환)
- `media`: `thumbUrl`, `imageUrl`, `videoUrl`, `width`, `height`, `sha256`
- `slotHint`: `preferredGroup`(`reference` / `first` / `last` / `audio`) 및 `role`
- `safety` & `attribution`: NSFW 여부, 라이선스, 원저작자 정보

## 2. 외부 벤더 연동 방법 3가지

1. **공개 HTTPS REST API (인증 + 공개 폴백)**
   - 공개 팩은 별도 로그인 없이 조회할 수 있습니다([`plugins/scrya-packs-browser/app.js`](../../plugins/scrya-packs-browser/app.js) 참고).
   - 사용자의 개인·구매 팩을 함께 불러오려면 Scrya JWT를 우선 전달하고, 미로그인·만료 시 공개 익명 키로 자연스럽게 폴백하세요.
2. **Nautica 내부 팩 버스 (`nautica.packs.*`)**
   - **소비 (`packs.read`)**: `packs.list()`, `packs.searchItems()`, `packs.stageItem()`으로 어떤 모델 슬롯에도 바로 넣을 수 있는 `MediaHandle`을 받습니다.
   - **공급 (`contributes.packProviders`)**: `scrya-pack/v1` 형식으로 자체 포즈·조명·카메라 카탈로그를 반환하면 Nautica 레퍼런스 보관함과 우클릭 메뉴에 즉시 통합됩니다.
3. **모델 어댑터 간 호환**
   - 신규 모델 제작자가 자신의 `model-adapter`에 `formatPackItem()`만 구현하면 기존 모든 Scrya 팩을 곧바로 해당 모델에서 활용할 수 있습니다.

## 3. 상호운용 준수 사항

- `attribution`과 `license` 표기를 유지하세요.
- `safety.nsfw`가 `true`인 항목은 사용자 명시적 동의 없이 기본 공개 목록에 노출하지 마세요.
- `prompt.canonical`은 모든 모델 어댑터가 안정적으로 변환할 수 있도록 중립적인 영문 서술을 유지하세요.
