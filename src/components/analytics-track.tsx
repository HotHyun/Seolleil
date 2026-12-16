"use client";

import { useEffect } from "react";
import { trackUmami, type UmamiEventData } from "@/lib/umami-track";

export function AnalyticsTrack({
  eventName,
  eventData
}: {
  eventName: string;
  eventData?: UmamiEventData;
}) {
  // 인라인 객체가 렌더마다 새로 만들어져도 같은 값이면 이벤트를 다시 보내지 않는다.
  const dataKey = JSON.stringify(eventData ?? null);
  useEffect(() => {
    // 스크립트가 늦게 로드돼도 버려지지 않게 trackUmami가 로드를 기다렸다가 보낸다.
    trackUmami(eventName, dataKey === "null" ? undefined : (JSON.parse(dataKey) as UmamiEventData));
  }, [eventName, dataKey]);

  return null;
}
