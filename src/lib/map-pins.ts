export type PinPosition = { id: string; x: number; y: number };

// 핀 크기(최대 너비 132px, 높이 약 40px)를 기준으로, 이만큼 가까우면 아래 핀이 거의 가려진다.
export const PIN_OVERLAP = { width: 112, height: 40 };

// 화면에서 겹치는 핀을 한 묶음으로 만든다. 목록 앞쪽(우선순위가 높은 샵)이 묶음의 대표가 된다.
export function groupOverlappingPins(pins: PinPosition[], overlap = PIN_OVERLAP) {
  const groups: Array<{ leader: PinPosition; ids: string[] }> = [];
  for (const pin of pins) {
    const group = groups.find(({ leader }) => Math.abs(leader.x - pin.x) < overlap.width && Math.abs(leader.y - pin.y) < overlap.height);
    if (group) group.ids.push(pin.id);
    else groups.push({ leader: pin, ids: [pin.id] });
  }
  return groups;
}
