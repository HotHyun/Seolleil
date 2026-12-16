import { describe, expect, it } from "vitest";
import { instrumentalParticle, objectParticle, topicParticle, withTopicParticle } from "@/lib/korean-particles";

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

  it("picks 을/를 by the final consonant", () => {
    expect(objectParticle("4시간권")).toBe("을");
    expect(objectParticle("교통비")).toBe("를");
  });

  it("picks 으로/로 by the final consonant (ㄹ 받침 takes 로)", () => {
    expect(instrumentalParticle("6시간권")).toBe("으로");
    expect(instrumentalParticle("렌탈")).toBe("로");
    expect(instrumentalParticle("교통비")).toBe("로");
  });
});
