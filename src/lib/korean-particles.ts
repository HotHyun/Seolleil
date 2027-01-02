// 항목명 뒤에 붙는 한국어 조사를 받침 유무로 고른다. "은(는)"처럼
// 괄호로 두 조사를 나란히 적으면 "교통비은(는)"처럼 어색해진다.
// 라벨 조회가 실패해 undefined가 들어와도 화면이 터지지 않게 빈 값은
// 받침 없는 것으로 본다(Sentry KOREAN-SKI-S/N trim 에러 재발 방지).
function lastSyllableJongseong(text: string | null | undefined): number | null {
  const trimmed = text?.trim();
  if (!trimmed) return null;
  const code = trimmed.charCodeAt(trimmed.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return null;
  return (code - 0xac00) % 28; // 0이면 받침 없음, 8이면 ㄹ 받침
}

// 주격 조사: 받침 있음 "은", 없음 "는". ("리프트권은", "교통비는")
export function topicParticle(text: string | null | undefined): "은" | "는" {
  const jongseong = lastSyllableJongseong(text);
  return jongseong ? "은" : "는";
}

// 목적격 조사: 받침 있음 "을", 없음 "를". ("4시간권을", "종일권을")
export function objectParticle(text: string | null | undefined): "을" | "를" {
  const jongseong = lastSyllableJongseong(text);
  return jongseong ? "을" : "를";
}

// 도구격 조사: 받침 있음 "으로", 없음·ㄹ 받침 "로". ("6시간권으로", "렌탈로")
export function instrumentalParticle(text: string | null | undefined): "으로" | "로" {
  const jongseong = lastSyllableJongseong(text);
  if (!jongseong || jongseong === 8) return "로";
  return "으로";
}

export function withTopicParticle(text: string | null | undefined): string {
  return text ? `${text}${topicParticle(text)}` : "";
}

export function withObjectParticle(text: string | null | undefined): string {
  return text ? `${text}${objectParticle(text)}` : "";
}

export function withInstrumentalParticle(text: string | null | undefined): string {
  return text ? `${text}${instrumentalParticle(text)}` : "";
}
