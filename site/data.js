/*
 * 발표 정보·주소·숫자를 모아 둔 파일. 발표 직전에 값이 바뀌어도 이 파일만 고치면 됩니다.
 * - 비워 둔 값("")은 화면에서 "준비 중"으로 보입니다.
 * - 일시·시간·장소·소속·연락처처럼 data-hide-empty 가 붙은 줄은 비우면 줄째로 숨겨집니다.
 */
window.SITE = {
  // 발표 정보
  talk: {
    title: "우리들의 실험 노트: 멘토링 어플을 통한 신규교사 멘토링 사례나눔", // 쌍점(:) 뒤는 표지에서 부제로
    event: "신규(저경력)교사 멘토링 나눔데이",
    track: "멘토링 사례나눔", // 행사 이름 옆 작은 꼬리표. 비우면 숨김
    date: "2026. 12. 1.(화)",
    time: "", // 시작~끝 시각. 비우면 숨김
    room: "", // 장소. 비우면 숨김
    speaker: "조승호",
    org: "거원중학교, 멘토 교사",
    contact: "", // 마지막 장면의 연락처. 비우면 숨김
    closingLine: "", // 맺음말 한 줄. 비우면 index.html 의 data-default 문장
    siteUrl: "https://raph-alpaca.github.io/2026-mentoring-sharing/" // 배포한 주소 (마지막 장면 QR)
  },

  // 화면에 쓰는 낱말
  labels: {
    part: "부",
    opening: "여는 장면",
    closing: "마무리",
    etcLinks: "함께 본 자료"
  },

  // 부 구성. 표지 띠, 오늘의 순서, 부 여는 장면, 맺음말 띠, 진행 표시에 쓰입니다
  parts: [
    {
      name: "혼자 안던 고민",
      meta: "5분",
      desc: "세 번의 만남 사이, 고민은 어디로 갔을까",
      from: "멘토링 결과보고서",
      takeaway: "고민은 만남과 만남 사이에 생깁니다"
    },
    {
      name: "실험 노트 둘러보기",
      meta: "6분",
      desc: "쓰고, 답하고, 다시 보는 화면",
      from: "멘토링 앱 화면",
      takeaway: "5분이면 쓰는 양식이 기록을 만듭니다"
    },
    {
      name: "사례로 본 6주",
      meta: "12분",
      desc: "고민 7건과 피드백 10건에 담긴 이야기",
      from: "사례·피드백 기록",
      takeaway: "고민이 글이 되자 답이 모였습니다"
    },
    {
      name: "기록이 남긴 것",
      meta: "5분",
      desc: "숫자, 소감, 그리고 다른 학교로",
      from: "기록 모아 보기, 성찰 노트",
      takeaway: "쌓인 기록은 다음 멘토링의 자료가 됩니다"
    }
  ],

  // 단추가 여는 바깥 주소. index.html 에서 data-href="links.이름" 으로 씁니다
  links: {
    app: "https://sci-mentor-buddy.lovable.app/" // 멘토링 앱 (로그인 필요)
  },

  // 성찰 노트에서 인용할 한 줄. 비우면 "준비 중"
  quotes: {
    mentee: "", // 멘티 소감 한 줄
    mentor: "" // 멘토가 "다시 배운 것" 한 줄
  },

  qr: {},
  media: {},
  downloads: {}
};
