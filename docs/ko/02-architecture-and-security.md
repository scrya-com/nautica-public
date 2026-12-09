# 아키텍처 및 보안 모델

Nautica 본체 화면(`nautica://app`)은 로컬 폴더 인덱싱과 사이드카 실행을 위한 실행별 비밀 토큰을 보관합니다. 서드파티 플러그인은 이 특권 오리진에서 완전히 격리됩니다.

## 오리진 격리 (`nautica-plugin://`)

- 각 플러그인은 `<iframe sandbox="allow-scripts allow-same-origin allow-forms">` 안의 `nautica-plugin://<publisher>.<slug>/` 오리진에서 실행됩니다.
- `window.parent`는 교차 오리진으로 차단되며 DOM이나 비밀 값 접근 시 `SecurityError`가 발생합니다.
- 로컬 백엔드나 사이드카로의 직접 요청도 오리진 검사 및 토큰 검증으로 차단됩니다.

## 플러그인별 엄격한 CSP

호스트는 `manifest.json`만으로 Content Security Policy를 생성합니다.

- `script-src 'self'` — 외부 `<script src>`, `eval()`, `new Function()`은 차단되며 [`tools/validate_registry.py`](../../tools/validate_registry.py)에서도 거부됩니다.
- `connect-src` / `img-src` — `host_permissions`에 명시된 `https://` 오리진만 허용합니다. 와일드카드(`*`, `<all_urls>`), 평문 `http://`, `file://`, `localhost`, `127.0.0.1`, 사설 LAN IP는 금지됩니다.

## 불투명 `MediaHandle` 토큰과 호스트 프록시

- 사용자가 갤러리 파일을 우클릭해 플러그인 액션을 실행할 때 `media.readPath` 권한이 명시되지 않으면 실제 OS 경로 대신 불투명 토큰 `MediaHandle`만 전달됩니다.
- 인증이 필요한 Scrya API 호출은 호스트 프록시(`net.fetch(url, { auth: 'scrya' })`)가 처리하므로 사용자 토큰이 플러그인에 노출되지 않습니다.

## 서명된 레지스트리 (`registry.v1.json`)

[`registry/registry.v1.json`](../../registry/registry.v1.json)은 `https://scrya.com/nautica/plugins/registry.v1.json`과 동기화되며 SHA-256 해시와 Ed25519 서명으로 무결성을 검증합니다.
