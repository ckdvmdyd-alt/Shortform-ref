# 숏폼 레퍼런스 — 아이폰 홈 화면 앱 (PWA)

성장엔진 영상팀 외식업 숏폼 레퍼런스 보드 70건을 **GitHub Pages 정적 사이트**로 배포한 버전입니다.
사파리에서 열고 **홈 화면에 추가**하면 주소창 없는 앱처럼 뜹니다.

- 배포 주소: https://ckdvmdyd-alt.github.io/shortform-ref/
- 데이터: `data.json` (70건 + 8개 고정 카테고리 + `feed_date` + `counts`)
- 썸네일: `thumbs/NN.jpg` · 영상: `media/<feed_date>/NN.mp4` (15초 초과분은 원본 그대로, 앱에서는 카드 안에서 재생)
- 앱 아이콘: `icons/icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`
- PWA: `manifest.json` + `sw.js`(서비스 워커) + iOS 전용 `apple-mobile-web-app-*` 메타
- 모든 경로는 상대경로라 저장소 이름이 바뀌어도 그대로 동작합니다.

## 기능

- 8개 고정 카테고리 탭: 전체 / ⭐ 찜 보관함 / 카페 감성 / B급 / 밈 / 음식 연출 / 매장·사장님 / 조리·불맛 / 메뉴 클로즈업 / 시즌·이벤트
- `#태그`·제목 실시간 검색(전부 이 기기에서 계산, 서버 없음) + 추천 태그 칩
- 카드: 어울리는 우리 업체 배지, HOOK 요약, 메모, 카드 안에서 바로 재생, 원본 링크
- ⭐ 찜 / 써먹음

## 찜 영구 보존 방식

찜은 서버가 아니라 **이 기기의 localStorage**(`srf_favs_v1`)에 **카드 객체 전체**
(제목·URL·태그·카테고리·업체 매칭·썸네일 경로·영상 경로)로 저장됩니다.

1. 앱을 열면 `data.json`(오늘 피드)과 `srf_favs_v1`을 병합한다. 오늘 피드에 없는 찜도
   보관함에 그대로 붙고, 검색·태그 필터도 그대로 동작한다.
2. 찜하는 순간 영상·썸네일을 **Cache Storage**(`srf-fav-media-v1`)에 복사한다.
   `sw.js`가 `media/`, `thumbs/` 요청을 캐시 우선으로 응답하므로, 나중에 서버에서
   해당 파일이 정리되어도 찜한 영상은 계속 재생된다.
3. 찜을 해제하면 저장 객체와 보관함에서 빠진다(오늘 피드에 없는 카드는 목록에서도 제거).

## 매일 피드 교체(향후 자동화 시)

새 날짜의 피드는 **날짜별 폴더**로 넣는다. 이전 날짜 폴더를 지우지 않으면 찜 경로가 살아 있고,
지우더라도 위 2번 캐시 덕분에 이미 찜한 영상은 이 기기에서 재생된다.

```
media/2026-12-06/01.mp4 ... 70.mp4
thumbs/01.jpg ... 70.jpg          # 썸네일은 최신 피드 기준으로 덮어씀
data.json                          # feed_date, items[].video_path = "media/2026-12-06/NN.mp4"
```

- 저장소 용량: 1일 약 12~15MB(영상+썸네일). GitHub 권장 1GB를 넘기 전에 `media/`의 오래된
  날짜 폴더를 정리한다(찜한 영상은 기기 캐시로 유지됨).

## 배포

```bash
# 이 폴더 내용이 저장소 루트다
git add -A && git commit -m "..." && git push origin main
# Pages: Settings → Pages → Source: Deploy from a branch → main / (root)
```
