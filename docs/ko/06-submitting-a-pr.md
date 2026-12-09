# 플러그인 및 모델 어댑터 PR 제출 안내 (EN · 日本語 · 한국어)

[`scrya-com/nautica-public`](https://github.com/scrya-com/nautica-public) 기여는 **한국어, 일본어, 영어** 모두 환영합니다.

## PR 제출 절차

1. 공개 GitHub 저장소에 플러그인 소스를 호스팅하고 태그 릴리스를 생성합니다.
2. [`entry.v1.schema.json`](../../registry/schema/entry.v1.schema.json) 형식에 맞춰 `registry/plugins/<github-handle>/<plugin-slug>.json` 파일을 추가합니다.
3. `title`과 `summary`에 가능한 `en` / `ja` / `ko` 번역을 포함하고, 최소한의 `permissions`와 `host_permissions`를 선언합니다.
4. 로컬에서 검증 및 카탈로그 빌드를 실행합니다.
   ```bash
   python3 tools/validate_registry.py --build
   python3 tools/validate_registry.py
   ```
5. Pull Request를 등록합니다(PR 제목과 설명을 한국어로 작성해도 됩니다).

## 자동 CI 검증 항목

- 매니페스트 JSON 유효성 및 퍼블리셔 네임스페이스(`<publisher>/<slug>`) 확인
- 엄격한 CSP 준수(`eval`, `new Function`, 외부 스크립트, `*`, `localhost`, 사설 IP 금지)
- 번들 용량 제한(`model-adapter`: 512 KB, `panel`: 5 MB)
- SHA-256 체크섬 및 `registry.v1.json` 동기화 여부
- EN / JA / KO 개발자 문서 완비 여부

병합되면 **https://scrya.com/ko/nautica/developers** 공개 인덱스에 자동 반영됩니다.
