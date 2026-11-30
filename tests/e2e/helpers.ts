import { expect, type Locator, type Page } from "@playwright/test";

export const planQuery =
  "/recommendations?visitDate=2027-01-10&departureLocation=seoul-gangnam&peopleCount=2&tripDuration=same_day&transportType=car&skillLevel=beginner&rideType=ski&ownsEquipment=false&ownsClothing=false&priority1=beginner&priority2=close&priority3=rental&liftTicketTimeSlot=4h&lodgingCostInput=";

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return Math.max(0, root.scrollWidth - window.innerWidth);
  });

  expect(overflow).toBeLessThanOrEqual(2);
}

export async function expectNoEmptyMain(page: Page) {
  const main = page.locator("main");
  await expect(main).toBeVisible();

  const box = await main.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThan(360);
}

export async function expectClickablePrimaryNav(page: Page) {
  await expect(page.getByRole("navigation").getByRole("link", { name: "스키장", exact: true })).toBeVisible();
  await expect(page.getByRole("navigation").getByRole("link", { name: "여행 시작", exact: true })).toBeVisible();
}

// 지도가 연결되면 목록은 서랍에 있고, 지도를 못 쓰는 환경에서는 화면에 바로 나온다.
export async function openRentalShopList(page: Page, compare: Locator) {
  await expect(compare.getByTestId("trip-place-map").or(compare.getByTestId("trip-place-map-fallback"))).toBeVisible();
  const openList = compare.getByRole("button", { name: /^목록 \d+/ });
  if (!(await openList.isVisible())) return compare.getByTestId("trip-place-map-fallback");
  await openList.click();
  return page.getByRole("dialog", { name: "렌탈샵 목록" });
}
