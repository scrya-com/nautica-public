# 모델 어댑터: 모델별 규칙을 Nautica 코어에서 분리하기

프레임 그리드(`17k+5` 등), `<Picture N>` 태그 문법, 구조화 프롬프트, 동영상 레퍼런스 추출 규칙은 모델마다 다릅니다. `manifest_version: 1`의 **`model-adapter`**를 사용하면 이러한 차이를 선언형 확장으로 분리할 수 있습니다.

전체 레퍼런스는 [`plugins/model-minimax-h3/`](../../plugins/model-minimax-h3/)를 확인하세요.

## `model-adapter` 핵심 구성

1. **`detect`**: `anyNodeClass` 또는 `explicitTag`로 불러온 ComfyUI 워크플로를 자동 식별합니다.
2. **`frameGrid`**: `{ fps, minFrames, step, offset, hint }`로 실제 렌더링 프레임 수와 안내 문구를 계산합니다(예: MiniMax H3 `17k+5`, LTX-2 `8k+1`, Wan `4k+1`).
3. **`slots`**: 슬롯 그룹(`first`, `last`, `reference`, `audio`), 허용 미디어(`image`, `video`), 유형별 제한(`maxByKind`), `tokenGrammar`를 선언하면 우클릭 추가/교체 메뉴와 인라인 태그 편집기가 자동으로 연동됩니다.
4. **`promptDialect`**: 구조화된 섹션과 DOM 없는 순수 ES 모듈 `linter`(`parsePrompt`, `lintPrompt`, `formatPackItem`)를 정의합니다.
5. **`graphRewrites`**: 허용 목록 기반의 안전한 선언형 그래프 변환을 수행하므로 서드파티 어댑터가 백엔드에서 임의의 Python 코드를 실행할 필요가 없습니다.
   - `bypassIfInputsMissing`
   - `splitTypedSlots`
   - `compactInputs`
   - `remapWidget`
