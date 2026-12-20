# 12/27 "차 없음" 릴스 제작 기록

- 영상: `marketing/videos/seolleil_reel_nocar_1227.mp4` (43.2초, 1080x1920, 30fps)
- 커버: `marketing/videos/reel-1227/cover.jpg`
- 편집 원본: `marketing/videos/reel-1227/` (`record.mjs`, `index.html`, `mix.sh`). 렌더는 `REEL=reel-1227`로 `marketing/videos/reel-1225/render.mjs`를 쓴다.

## 화면과 시각

- 2026-12-19에 seolleil.com의 셔틀 가이드(`/guides/elysian/shuttle`, `/guides/alpensia/shuttle`)를 녹화했다. 조회만 했고 방문 통계 호출은 막았다.
- 같은 날 공식 페이지와 대조했고 시각이 일치했다.
  - 엘리시안: https://www.elysian.co.kr/shuttle-bus-reservation 의 "내부순환" 탭. 첫차 07:40, 막차 금·토 20:00, 월~목·일 19:00. 콘도까지만 가고 스키하우스에는 서지 않는다.
  - 알펜시아: https://www.alpensia.com/guide/directions-public.do 진부역 11:00, 14:10 출발. 알펜시아 10:30, 13:40 출발. 운행기간은 "별도 안내일까지"이고 시즌 표기가 없다.
- "당일치기는 어려워요"는 첫 셔틀 도착(11:20)과 마지막 귀가편(13:40) 간격을 보고 쓴 판단이다.
- 단톡방 대화는 연출이다.

## 소리

- 내레이션: AI 음성 (로컬 Qwen3-TTS 1.7B CustomVoice, `sohee`, 말투 지시 "친한 친구에게 꿀팁을 알려주듯 밝고 또렷하게, 조금 빠르게 말해줘."), 약 1.17배속. 모델 라이선스 Apache 2.0. 이전 Ainsley 버전은 `marketing/videos/ainsley/`
- 배경음악: 12/25 편과 같은 AI 생성 곡
- 효과음: earshot으로 로컬 생성

## 올리기 전 확인 (12/26)

- 알펜시아에 전화해 진부역 셔틀이 여전히 하루 2회인지 확인한다. 23/24 시즌 성수기에는 하루 4~6회로 늘었던 표가 있다. 횟수가 늘었으면 "하루 두 번", 막차 13:40, "당일치기는 어려워요"가 모두 틀리므로 올리지 않고 고친다.
- 엘리시안 막차 시각과 두 스키장의 운영 여부를 다시 확인한다.
