// 개인정보처리방침·이용약관·푸터에서 같이 쓰는 운영자 정보와 시행일.
// 내용을 바꾸면 시행일(effectiveDate)을 함께 갱신하고 화면의 변경 고지를 확인한다.
// siteUrl만 환경에 따라 달라진다(운영 https://seolleil.com, 개발
// https://dev.seolleil.com). URL은 문서 내용이 아니라 배포 환경 표시라
// 시행일을 바꾸지 않는다. 값이 없으면 운영 URL이 기본값이다.
export const legal = {
  serviceName: "설레일",
  operatorName: "Seolleil",
  contactEmail: "seolleilkr@gmail.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://seolleil.com",
  privacyEffectiveDate: "2026년 11월 19일",
  termsEffectiveDate: "2026년 11월 19일"
} as const;
