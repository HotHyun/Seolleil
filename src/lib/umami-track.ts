// Umami 커스텀 이벤트 전송 헬퍼.
//
// layout의 Umami 스크립트는 afterInteractive + defer로 늦게 로드된다.
// 그래서 마운트 시점에 window.umami?.track을 한 번만 부르면 직접 진입
// (공유 링크·검색 유입)에서는 스크립트가 아직 없어 이벤트가 조용히
// 버려졌다(share_page_view 0건 등). 이 헬퍼는 스크립트가 나타날 때까지
// 기다렸다가 한 번만 전송하고, 기다리는 동안 같은 이벤트가 중복으로
// 쌓이지 않게 한다. 전송 실패·미로드는 분석 문제일 뿐이므로 절대 throw하지 않는다.

export type UmamiEventData = Record<string, unknown>;

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, eventData?: UmamiEventData) => void;
    };
  }
}

const WAIT_TIMEOUT_MS = 10_000;
const POLL_INTERVAL_MS = 100;

type PendingEvent = {
  key: string;
  eventName: string;
  eventData?: UmamiEventData;
};

const pending: PendingEvent[] = [];
let poller: ReturnType<typeof setInterval> | null = null;
let waitedMs = 0;

function getUmami(): Window["umami"] | undefined {
  try {
    return typeof window !== "undefined" ? window.umami : undefined;
  } catch {
    return undefined;
  }
}

function sendNow(eventName: string, eventData?: UmamiEventData): boolean {
  const umami = getUmami();
  if (!umami) return false;
  try {
    umami.track(eventName, eventData);
  } catch {
    // 전송 시도 자체가 실패해도 재시도하면 중복이 될 수 있으니 보낸 것으로 본다.
  }
  return true;
}

function stopPolling(): void {
  if (poller !== null) {
    clearInterval(poller);
    poller = null;
  }
  waitedMs = 0;
}

function flush(): void {
  const umami = getUmami();
  if (!umami) return;
  const queued = pending.splice(0, pending.length);
  for (const event of queued) {
    try {
      umami.track(event.eventName, event.eventData);
    } catch {
      // 한 건이 실패해도 나머지는 보낸다.
    }
  }
}

function startPolling(): void {
  if (poller !== null || typeof window === "undefined") return;
  waitedMs = 0;
  poller = setInterval(() => {
    waitedMs += POLL_INTERVAL_MS;
    if (getUmami()) {
      flush();
      stopPolling();
      return;
    }
    if (waitedMs >= WAIT_TIMEOUT_MS) {
      // 스크립트가 끝내 안 뜨면(차단 등) 대기열을 버린다. 분석 누락이지 앱 오류가 아니다.
      pending.splice(0, pending.length);
      stopPolling();
    }
  }, POLL_INTERVAL_MS);
}

/**
 * Umami 커스텀 이벤트를 보낸다. 스크립트가 아직 로드되지 않았으면
 * 최대 10초까지 기다렸다가 전송한다. 기다리는 동안 같은
 * 이벤트(이름+데이터)가 이미 대기 중이면 중복으로 쌓지 않는다.
 */
export function trackUmami(eventName: string, eventData?: UmamiEventData): void {
  if (sendNow(eventName, eventData)) return;
  const key = `${eventName}\n${JSON.stringify(eventData ?? null)}`;
  if (pending.some((event) => event.key === key)) return;
  pending.push({ key, eventName, eventData });
  startPolling();
}
