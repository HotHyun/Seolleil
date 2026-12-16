"use client";

import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { RentalMapPicker, type RentalMapFilter, type RentalMapGroup } from "@/components/trip/rental-map-picker";
import { formatSummaryDate } from "@/components/trip/day-summary-panel";
import { AccessorySlotPicker, ShopPriceBreakdown, type AccessoryBreakdownRow } from "@/components/trip/rental-compare-parts";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { timeSlotLabels } from "@/lib/constants";
import { getSellableLiftSlots, isLiftSlotNotSold } from "@/lib/pricing";
import { isVerifiedRentalShop } from "@/lib/rental-comparison";
import { compareRentalShops } from "@/lib/rental-shop-comparison";
import { accessoryAddonByKind, accessorySlotKinds, getShopSlotAvailability, type AccessorySlotKind } from "@/lib/rental-slots";
import type { SkiDayPlan } from "@/lib/trip-ski-plan";
import type { RentalPriceRule, RideType } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

type Access = { name: string; value: string };

// 첫 질문 "어디서 빌리고 리프트권을 살까요?"에 답하는 지도. 핀에는 예상 총액이, 카드에는 리프트권·장비·의류 가격과 공식 대비 절약액이 나온다.
function accessoryRowsFor(options: RentalPriceRule[], days: SkiDayPlan[], kinds: AccessorySlotKind[]): AccessoryBreakdownRow[] {
  return accessoryAddonByKind(options, days, kinds).map((row) => ({ key: `accessory-${row.kind}`, label: `${row.label} 추가`, amount: row.amount }));
}

export function RentalCompare({ resortId, groups, days, peopleCount, rideType, ownsEquipment, ownsClothing, savedShopId, canEdit, access, save, onEditSchedule }: {
  resortId: string;
  groups: RentalMapGroup[];
  days: SkiDayPlan[];
  peopleCount: number;
  rideType: RideType;
  ownsEquipment: boolean;
  ownsClothing: boolean;
  savedShopId: string | null;
  canEdit: boolean;
  access: Access;
  save: (data: FormData) => Promise<boolean>;
  onEditSchedule?: () => void;
}) {
  const needs = useMemo(() => ({ equipment: !ownsEquipment, clothing: !ownsClothing }), [ownsClothing, ownsEquipment]);
  const [filter, setFilter] = useState<RentalMapFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showUnpriced, setShowUnpriced] = useState(false);

  const { baseline, results } = useMemo(() => compareRentalShops(groups, days, peopleCount, { rideType, needsEquipment: needs.equipment, needsClothing: needs.clothing }), [days, groups, needs, peopleCount, rideType]);
  const groupById = useMemo(() => new Map(groups.map(group => [group.shop.id, group])), [groups]);
  const resultById = useMemo(() => new Map(results.map(result => [result.shopId, result])), [results]);
  const visibleGroups = useMemo(() => results.flatMap(result => {
    const group = groupById.get(result.shopId);
    const shop = group?.shop;
    if (!group || !shop) return [];
    const matches = filter === "all" || (filter === "verified" && isVerifiedRentalShop(shop)) || (filter === "pickup" && shop.pickupAvailable) || (filter === "clothing" && shop.clothingRentalAvailable) || (filter === "lift" && shop.liftTicketSalesAvailable);
    // 가격을 확인하지 못한 샵은 기본으로 숨겨 빈 가격이 지도에 늘어서지 않게 한다. 이미 고른 샵은 항상 보인다.
    const visibleByPrice = result.complete || showUnpriced || shop.id === savedShopId;
    return matches && visibleByPrice ? [group] : [];
  }), [filter, groupById, results, savedShopId, showUnpriced]);
  // 리조트가 팔지 않는 시간권이 하루라도 있으면 그 날짜 때문에 총액이나 공식 비교가 빠지므로 이유를 알려 준다.
  const unsoldDays = useMemo(() => days.filter(day => isLiftSlotNotSold(resortId, day.timeSlot, day.date)), [days, resortId]);
  const noneComplete = results.every(result => !result.complete);
  const unpricedCount = results.filter(result => !result.complete).length;
  const chosen = savedShopId ? resultById.get(savedShopId) : undefined;
  const chosenShop = savedShopId ? groupById.get(savedShopId)?.shop : undefined;
  const confirmShop = confirmId ? groupById.get(confirmId)?.shop : undefined;
  const confirmResult = confirmId ? resultById.get(confirmId) : undefined;
  const confirmOptions = useMemo(() => (confirmId ? groupById.get(confirmId)?.options ?? [] : []), [confirmId, groupById]);

  // 샵 카드·확인 시트에서 고른 추가 슬롯 종류. 샵을 바꾸면 그 샵 기준으로
  // 다시 정한다. 이미 정한 샵을 다시 고르면 첫 날짜에 저장된 추가 슬롯을
  // 그대로 불러와, 날짜별 대화상자에서 고른 구성이 날아가지 않게 한다.
  const kindsSavedForShop = (shopId: string | null): AccessorySlotKind[] => {
    if (!shopId || shopId !== savedShopId) return [];
    const group = groupById.get(shopId);
    if (!group) return [];
    const kinds = new Set<AccessorySlotKind>();
    for (const id of days[0]?.accessoryOptionIds ?? []) {
      const option = group.options.find((item) => item.id === id);
      if (option && (accessorySlotKinds as readonly string[]).includes(option.itemType)) kinds.add(option.itemType as AccessorySlotKind);
    }
    return [...kinds];
  };
  const [accessoryKinds, setAccessoryKinds] = useState<AccessorySlotKind[]>(() => kindsSavedForShop(savedShopId));
  const handleSelect = (id: string | null) => {
    setSelectedId(id);
    if (id !== selectedId) setAccessoryKinds(kindsSavedForShop(id));
  };
  const toggleAccessory = (kind: AccessorySlotKind) =>
    setAccessoryKinds((current) => (current.includes(kind) ? current.filter((item) => item !== kind) : [...current, kind]));

  const selectedOptions = useMemo(() => (selectedId ? groupById.get(selectedId)?.options ?? [] : []), [selectedId, groupById]);
  const selectedAccessoryRows = useMemo(() => accessoryRowsFor(selectedOptions, days, accessoryKinds), [selectedOptions, days, accessoryKinds]);
  const confirmAccessoryRows = useMemo(() => accessoryRowsFor(confirmOptions, days, accessoryKinds), [confirmOptions, days, accessoryKinds]);
  // 샵 확정 때 날짜별로 미리 채울 추가 슬롯 규칙 id. 종류별 가장 싼 확정 규칙이다.
  const accessoryRuleIds = useMemo(() => {
    const availability = getShopSlotAvailability(selectedOptions);
    return accessoryKinds.flatMap((kind) => availability.find((slot) => slot.kind === kind)?.ruleId ?? []);
  }, [selectedOptions, accessoryKinds]);

  async function confirm() {
    if (!confirmId || pending) return;
    setPending(true);
    const data = new FormData();
    data.set(access.name, access.value);
    data.set("decision", "rental_shop_plan");
    data.set("selectedRentalShopId", confirmId);
    data.set("accessoryOptionIds", JSON.stringify(accessoryRuleIds));
    try {
      if (await save(data)) { setConfirmId(null); setSelectedId(null); setAccessoryKinds([]); }
    } finally { setPending(false); }
  }

  if (!days.length) return <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">먼저 스키를 탈 날짜를 저장하면 샵별 가격을 비교해 드려요.</p>;

  return <div className="space-y-2.5" data-testid="rental-compare">
    {chosen?.complete && chosenShop ? <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-emerald-500/40 bg-emerald-500/[0.06] px-3.5 py-2.5" role="status">
      <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200"><Check aria-hidden="true" className="h-4 w-4" />{chosenShop.name}으로 정했어요</p>
      <p className="text-sm font-semibold tabular-nums">{formatCurrency(chosen.total!)}{chosen.savings && chosen.savings.perPerson > 0 ? <span className="ml-2 text-emerald-800 dark:text-emerald-200">공식보다 {formatCurrency(chosen.savings.total)} 아낌</span> : null}</p>
    </div> : null}

    {unsoldDays.length ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-3" role="alert">
      <div className="min-w-0 text-sm leading-6">
        <p className="font-semibold">리조트가 팔지 않는 이용 시간이 있어요</p>
        <ul className="text-xs text-muted-foreground">{unsoldDays.map(day => <li key={day.date}>{formatSummaryDate(day.date)} {timeSlotLabels[day.timeSlot]} · 판매 중: {getSellableLiftSlots(resortId, day.date).map(slot => timeSlotLabels[slot]).join(", ")}</li>)}</ul>
        <p className="text-xs text-muted-foreground">{noneComplete ? "그래서 모든 샵의 총액을 계산할 수 없어요. 이용 시간을 바꾸면 가격이 보여요." : "이 날짜는 공식 가격과 비교할 수 없고, 가격이 빠지는 샵이 있어요."}</p>
      </div>
      {canEdit && onEditSchedule ? <Button type="button" variant="secondary" className="h-10 shrink-0 px-3 text-xs" onClick={onEditSchedule}>스키 일정 수정</Button> : null}
    </div> : null}

    <RentalMapPicker resortId={resortId} groups={visibleGroups} results={resultById} people={peopleCount} needs={needs} savedShopId={savedShopId} selectedId={selectedId} onSelect={handleSelect} filter={filter} onFilter={setFilter} canEdit={canEdit} onPick={setConfirmId} accessoryKinds={accessoryKinds} onToggleAccessory={toggleAccessory} accessoryRows={selectedAccessoryRows} unpricedToggle={unpricedCount ? { count: unpricedCount, active: showUnpriced, onToggle: () => setShowUnpriced(value => !value) } : undefined} />

    <p className="text-xs leading-5 text-muted-foreground">
      {peopleCount}명 · {days.length}일 · 리프트권{needs.equipment ? " + 장비" : ""}{needs.clothing ? " + 의류" : ""} 렌탈 기준이에요.{" "}
      {baseline.perPerson !== null
        ? `공식 리조트 구성은 1인 ${formatCurrency(baseline.perPerson)}이에요.`
        : baseline.lift !== null ? `공식 렌탈 가격을 확인하지 못해 공식 리프트권(1인 ${formatCurrency(baseline.lift)})과 비교해요.` : "공식 가격을 확인하지 못해 샵끼리 총액만 비교해요."}
    </p>

    <Drawer open={Boolean(confirmShop && confirmResult)} onOpenChange={open => { if (!open && !pending) setConfirmId(null); }}>
      <DrawerContent className="lg:mx-auto lg:max-w-xl">
        <DrawerTitle className="text-lg font-semibold">{confirmShop?.name}으로 계속 진행할까요?</DrawerTitle>
        <DrawerDescription className="mb-4 mt-1 text-sm leading-6 text-muted-foreground">모든 스키 날짜에 가장 저렴한 기본 구성이 채워져요. 날짜별로 바꾸고 싶으면 아래 <strong className="font-semibold">날짜별 확정 현황</strong>에서 수정할 수 있어요.</DrawerDescription>
        {confirmResult ? <div className="space-y-3"><ShopPriceBreakdown result={confirmResult} people={peopleCount} needs={needs} accessoryRows={confirmAccessoryRows} /><AccessorySlotPicker options={confirmOptions} selected={accessoryKinds} onToggle={toggleAccessory} /></div> : null}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button type="button" variant="secondary" className="h-11" onClick={() => setConfirmId(null)} disabled={pending}>다른 샵 더 보기</Button>
          <Button type="button" className="h-11" onClick={confirm} isLoading={pending} loadingText="적용 중…">이 샵으로 진행</Button>
        </div>
      </DrawerContent>
    </Drawer>
  </div>;
}
