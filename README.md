# 지엠코리아 뷰익 쉐보레 이미지 자료실 — 미러(GitHub Pages + Google Drive)

원본: https://gmkorea-image-library.vercel.app/index.html

원본 사이트의 트래픽을 나누기 위한 복제 사이트입니다.

| 무엇 | 어디서 제공 |
|---|---|
| 페이지(HTML·CSS·글꼴·썸네일·로고, 약 10MB) | **GitHub Pages** |
| 다운로드 원본 160개(PNG·SVG·AI·JPG·글꼴, 약 490MB) | **Google Drive** (바로 다운로드) |

화면, 메뉴, 스크롤할 때 메뉴 강조, 모바일 메뉴 버튼, 다운로드 버튼 구성은 원본과 같습니다.
다운로드 버튼을 누르면 Drive 미리보기 화면 없이 파일이 바로 저장됩니다. 쓰는 주소는 다음과 같습니다.

```
https://drive.usercontent.google.com/download?id=<파일ID>&export=download&confirm=t
```

`confirm=t` 는 큰 파일에서 뜨는 "바이러스 검사를 할 수 없음" 안내 화면을 건너뜁니다.

---

## 폴더 구성

```
src/                 원본과 같은 페이지·CSS·글꼴·썸네일(_thumb)·로고
drive-map.json       "파일 경로 → Drive 파일 ID" 표 (처음에는 비어 있음 {})
tools/build.py       src → _site 로 만들면서 다운로드 링크를 Drive 주소로 바꿈
tools/drive-map.gs   Drive 에서 drive-map.json 을 만들어 주는 Apps Script
tools/fetch_originals.py  원본 사이트에서 원본 파일 160개를 drive_upload/ 에 받아 옴
.github/workflows/pages.yml  main 에 올리면 자동으로 빌드하고 GitHub Pages 에 배포
```

`drive-map.json` 에 ID 가 없는 파일은 **원본 사이트 주소로 연결**됩니다. 그래서 Drive 준비가 끝나기 전에도 링크가 끊기지 않습니다.

---

## 설정 순서

### 1. GitHub 에 올리고 Pages 켜기
1. GitHub 에서 새 저장소를 만들고 이 폴더 내용을 올립니다(`main` 브랜치).
2. 저장소 **Settings → Pages → Build and deployment → Source** 에서 **GitHub Actions** 를 선택합니다.
3. **Actions** 탭에서 *Deploy to GitHub Pages* 가 끝나면 `https://<아이디>.github.io/<저장소>/` 로 열립니다.
   이 단계에서는 다운로드가 아직 원본 사이트에서 나갑니다.

### 2. 원본 파일을 Google Drive 에 올리기
1. 원본 파일 모으기(PC 에서 실행):
   ```bash
   python3 tools/fetch_originals.py
   ```
   `drive_upload/` 안에 `img`, `자료실` 두 폴더가 원본과 같은 구조로 생깁니다.
   원본 파일을 이미 가지고 있다면 같은 구조로 넣어도 됩니다.
2. Google Drive 에 새 폴더(예: `gmkorea-image-library`)를 만들고, `img` 와 `자료실` **폴더 두 개를 통째로** 끌어다 놓습니다.
   폴더 이름과 파일 이름은 바꾸면 안 됩니다. 경로로 짝을 찾습니다.

### 3. drive-map.json 만들기(공유 설정 포함)
1. https://script.google.com → **새 프로젝트** → `tools/drive-map.gs` 내용을 붙여넣습니다.
2. `ROOT_FOLDER_ID` 에 2번에서 만든 폴더의 ID 를 넣습니다(폴더 주소 `.../folders/여기` 부분).
3. `buildDriveMap` 을 실행하고 권한을 허용합니다.
   - 모든 파일이 **링크가 있는 모든 사용자 · 뷰어** 로 공유됩니다(바로 다운로드에 꼭 필요).
   - 같은 폴더에 `drive-map.json` 이 생기고 실행 로그에도 출력됩니다.
4. 그 내용을 저장소의 `drive-map.json` 에 붙여넣고 커밋·푸시합니다. 자동으로 다시 배포됩니다.
   Actions 로그에 `Drive 연결: 160개 / 원본 사이트로 대체: 0개` 가 나오면 모두 연결된 것입니다.

### 4. 확인
배포된 사이트에서 다운로드 버튼을 몇 개 눌러 봅니다. Drive 화면 없이 파일이 바로 받아지면 됩니다.

---

## 자료를 추가하거나 바꿀 때
1. 원본 사이트의 `index.html` 이 바뀌었으면 `src/index.html` 을 새 파일로 바꿉니다.
   썸네일(`src/자료실/_thumb/…`)이 새로 생겼으면 그것도 넣습니다.
2. 새 원본 파일을 Drive 의 **같은 경로**에 올리고 `buildDriveMap` 을 다시 실행합니다.
3. 새 `drive-map.json` 을 커밋하면 끝납니다.
   로컬에서 확인할 때는 `python3 tools/build.py` 를 실행하면 `_site/` 가 만들어지고, ID 가 빠진 파일 목록이 출력됩니다.
   `--strict` 를 붙이면 빠진 파일이 있을 때 실패합니다.

## 알아 둘 점
- **Drive 다운로드 한도**: 한 파일을 짧은 시간에 아주 많이 받으면 Google 이 그 파일을 최대 24시간 동안
  "다운로드 할당량 초과"로 막을 수 있습니다. 이때는 Drive 에서 파일 사본을 만들고 `buildDriveMap` 을 다시 실행하면 새 ID 로 바뀝니다.
  같은 파일을 다른 Google 계정 Drive 에도 올려 두면 더 나눌 수 있습니다.
- Drive 에서 받은 파일 이름은 **Drive 에 올라간 파일 이름**을 따릅니다. 파일 이름을 바꾸지 마세요.
- Mac 에서 올린 한글 파일 이름(NFD)도 `build.py` 가 자동으로 맞춰 비교합니다.
- 원본으로 대신 연결할 주소는 환경변수 `FALLBACK_BASE` 로 바꿀 수 있습니다.
