"use client";

import { useEffect, useSyncExternalStore } from "react";
import { MousePointerClick } from "lucide-react";
import { Button } from "@/components/ui/button";

const storageKey = "korean-ski-guide-tip-seen";
// 저장소를 쓸 수 없는 브라우저에서도 닫기가 되도록 메모리 값을 함께 둔다.
let seen = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function readSeen() {
  if (seen) return true;
  try {
    return window.localStorage.getItem(storageKey) === "true";
  } catch {
    return false;
  }
}

function markSeen() {
  seen = true;
  try {
    window.localStorage.setItem(storageKey, "true");
  } catch {}
  listeners.forEach((listener) => listener());
}

/** 첫 방문 안내. 본문을 밀지 않도록 화면 아래에 띄우고, 닫거나 표의 링크를 한 번 누르면 다시 보이지 않는다. */
export function GuideTableTip({ tableId }: { tableId: string }) {
  const hidden = useSyncExternalStore(subscribe, readSeen, () => true);
  useEffect(() => {
    const table = document.getElementById(tableId);
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest("a")) markSeen();
    };
    table?.addEventListener("click", onClick);
    return () => table?.removeEventListener("click", onClick);
  }, [tableId]);

  if (hidden) return null;
  return (
    <aside aria-label="가이드 사용 안내" className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md rounded-2xl border bg-card p-4 shadow-lg" data-testid="guide-table-tip">
      <p className="flex items-center gap-2 font-semibold"><MousePointerClick aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />표에서 궁금한 칸을 눌러 보세요</p>
      <ul className="mt-2 space-y-1 text-sm leading-6 text-muted-foreground">
        <li><strong className="font-semibold text-foreground">스키장 이름</strong> 코스와 시설 등 스키장 상세</li>
        <li><strong className="font-semibold text-foreground">리프트권·렌탈 가격</strong> 시간권별 할인가와 샵별 비교</li>
        <li><strong className="font-semibold text-foreground">셔틀</strong> 노선별 정류장과 탑승 시간</li>
      </ul>
      <Button type="button" className="mt-3 h-11 w-full" onClick={markSeen}>알겠어요</Button>
    </aside>
  );
}
