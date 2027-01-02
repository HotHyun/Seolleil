import { describe, expect, it } from "vitest";
import { instrumentalParticle, objectParticle, topicParticle, withObjectParticle, withTopicParticle } from "@/lib/korean-particles";

describe("korean particles", () => {
  it("picks 은/는 by the final consonant", () => {
    expect(topicParticle("자차 예상 교통비")).toBe("는");
    expect(topicParticle("리프트권")).toBe("은");
    expect(topicParticle("렌탈")).toBe("은");
    expect(topicParticle("숙박비")).toBe("는");
    expect(topicParticle("1일 장비·의류 렌탈")).toBe("은");
    expect(topicParticle("대중교통 예상 비용")).toBe("은");
    expect(withTopicParticle("자차 예상 교통비")).toBe("자차 예상 교통비는");
    expect(withTopicParticle("리프트권")).toBe("리프트권은");
  });

  it("picks 는 for vowel-ending resort names (오크밸리은 regression)", () => {
    expect(withTopicParticle("오크밸리")).toBe("오크밸리는");
    expect(withTopicParticle("오투")).toBe("오투는");
    expect(withTopicParticle("비발디")).toBe("비발디는");
    expect(withTopicParticle("무주")).toBe("무주는");
    expect(withTopicParticle("알펜시아")).toBe("알펜시아는");
    expect(withTopicParticle("웰리힐리")).toBe("웰리힐리는");
    expect(withTopicParticle("에덴밸리")).toBe("에덴밸리는");
    expect(withTopicParticle("용평")).toBe("용평은");
    expect(withTopicParticle("하이원")).toBe("하이원은");
    expect(withTopicParticle("휘닉스")).toBe("휘닉스는");
    expect(withTopicParticle("엘리시안")).toBe("엘리시안은");
    expect(withTopicParticle("곤지암")).toBe("곤지암은");
    expect(withTopicParticle("지산")).toBe("지산은");
  });

  it("picks 을/를 by the final consonant", () => {
    expect(objectParticle("4시간권")).toBe("을");
    expect(objectParticle("교통비")).toBe("를");
  });

  it("picks 으로/로 by the final consonant (ㄹ 받침 takes 로)", () => {
    expect(instrumentalParticle("6시간권")).toBe("으로");
    expect(instrumentalParticle("렌탈")).toBe("로");
    expect(instrumentalParticle("교통비")).toBe("로");
  });

  // Sentry KOREAN-SKI-S/N: 라벨 조회가 undefined를 돌려준 값이 그대로 들어와
  // text.trim()에서 터졌다. 빈 값은 받침 없는 것으로 보고 기본 조사를 돌려준다.
  it("does not throw on missing text (Sentry trim regression)", () => {
    expect(objectParticle(undefined)).toBe("를");
    expect(objectParticle(null)).toBe("를");
    expect(objectParticle("")).toBe("를");
    expect(topicParticle(undefined)).toBe("는");
    expect(instrumentalParticle(undefined)).toBe("로");
    expect(withTopicParticle(undefined)).toBe("");
    expect(withObjectParticle(undefined)).toBe("");
  });
});
