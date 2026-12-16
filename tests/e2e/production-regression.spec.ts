import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";
import { expectNoEmptyMain, expectNoHorizontalOverflow, openRentalShopList, planQuery } from "./helpers";

async function selectShuttleRoute(explorer: Locator, name: RegExp) {
  const route = explorer.getByRole("button", { name });
  await expect(route).toBeVisible();
  await route.click();
}

test.describe("production regression", () => {
  test("public routes and mobile ski map remain usable", async ({ page }) => {
    test.setTimeout(120_000);
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
    const health = await page.request.get("/api/health");
    expect(health.ok()).toBeTruthy();

    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ["/", "/plan", "/resorts", "/login"]) {
      await page.goto(path);
      await expectNoEmptyMain(page);
      await expectNoHorizontalOverflow(page);
    }

    await page.goto("/resorts");
    const map = page.getByTestId("ski-map-viewport");
    const selection = page.getByTestId("ski-map-selection");
    await expect(map).toBeVisible();
    await expect(selection).toBeVisible();
    const [mapBox, selectionBox] = await Promise.all([map.boundingBox(), selection.boundingBox()]);
    expect(mapBox?.height ?? 0).toBeGreaterThanOrEqual(600);
    expect(selectionBox?.y ?? 0).toBeGreaterThanOrEqual(mapBox?.y ?? 0);
    await expect(selection.getByText(/렌탈 후보/).first()).toBeVisible();
    await expect(selection.getByText(/숙박 후보/).first()).toBeVisible();
    await expect(selection.getByText(/^초보\s*\d+$/)).toHaveCount(0);
    await expect(selection.getByText(/^접근\s*\d+$/)).toHaveCount(0);
    const fallback = page.getByRole("heading", { name: "실제 지도 연결을 준비하고 있어요" });
    if (await fallback.count()) await expect(page.getByRole("link", { name: /카카오맵에서 정확히 보기/ })).toBeVisible();
    await selection.getByRole("button", { name: "주변 보기" }).click();
    await page.getByRole("button", { name: "주변 렌탈·숙박 목록" }).click();
    await expect(page.getByRole("button", { name: "전체", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "픽업", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "가격 확인", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "가격 확인", exact: true }).click();

    await page.goto("/resorts/konjiam");
    await expect(page.getByRole("heading", { name: "퇴근 후에도 닿는 수도권 스키" })).toBeVisible();
    await expect(page.getByRole("link", { name: /곤지암리조트로 스키 여행 계획하기/ })).toBeVisible();
    const konjiamCoverage = page.getByTestId("shuttle-coverage");
    await expect(konjiamCoverage.getByText("확인된 25/26 제휴 셔틀 없음", { exact: true })).toBeVisible();
    await expect(konjiamCoverage.getByText("운행 없음", { exact: true })).toBeVisible();
    await expect(konjiamCoverage.getByRole("link", { name: /공식 교통 안내/ })).toHaveAttribute("href", /konjiamresort\.co\.kr/);

    await page.goto("/resorts/muju");
    const mujuShuttle = page.getByTestId("shuttle-route-explorer");
    await mujuShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("군산");
    await selectShuttleRoute(mujuShuttle, /군산·익산·전주 새벽선/);
    await expect(mujuShuttle.getByText("수송동 롯데마트 건너편 동양생명 앞", { exact: true })).toBeVisible();
    await expect(mujuShuttle.getByText(/군산 · 06:00 출발/)).toBeVisible();
    await expect(mujuShuttle.getByText("왕복 64,000원", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/jisan");
    const jisanShuttle = page.getByTestId("shuttle-route-explorer");
    await jisanShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("종합운동장");
    const jisanMorningRoute = jisanShuttle.getByRole("button", { name: /07:30 종합운동장선/ });
    await expect(jisanMorningRoute).toBeVisible();
    await jisanMorningRoute.click();
    await expect(jisanShuttle.getByText("종합운동장역 1번 출구", { exact: true })).toBeVisible();
    await expect(jisanShuttle.getByText(/서울 · 07:30 출발/)).toBeVisible();
    await expect(jisanShuttle.getByText("왕복 38,000원", { exact: true })).toBeVisible();
    await expect(jisanShuttle.getByText("온라인 또는 전화 사전 예약", { exact: true })).toBeVisible();

    await page.goto("/resorts/phoenix");
    await expect(page.getByRole("heading", { name: "넓은 설원과 역동적인 라이딩" })).toBeVisible();
    await expect(page.getByText("주변 렌탈샵 15곳")).toBeVisible();
    const phoenixShuttle = page.getByTestId("shuttle-route-explorer");
    await phoenixShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("수원");
    await selectShuttleRoute(phoenixShuttle, /수원·영통선/);
    await expect(phoenixShuttle.getByText("수원역", { exact: true })).toBeVisible();
    await expect(phoenixShuttle.getByText("수원 · 06:20 출발", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/edenvalley");
    const edenShuttle = page.getByTestId("shuttle-route-explorer");
    await edenShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("반월당");
    await selectShuttleRoute(edenShuttle, /대구 출발 겨울 스키투어/);
    await expect(edenShuttle.getByText("반월당역 21번 출구", { exact: true })).toBeVisible();
    await expect(edenShuttle.getByText("대구 · 08:30 출발", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/alpensia");
    const alpensiaShuttle = page.getByTestId("shuttle-route-explorer");
    await alpensiaShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("진부");
    await selectShuttleRoute(alpensiaShuttle, /11시 진부역선/);
    await expect(alpensiaShuttle.getByText("KTX 진부(오대산)역", { exact: true })).toBeVisible();
    await expect(alpensiaShuttle.getByText("평창 · 11:00 출발", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/vivaldi");
    const vivaldiShuttle = page.getByTestId("shuttle-route-explorer");
    await vivaldiShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("건대입구");
    await selectShuttleRoute(vivaldiShuttle, /새벽 신촌·건대선/);
    await expect(vivaldiShuttle.getByText("건대입구역", { exact: true })).toBeVisible();
    await expect(vivaldiShuttle.getByText("서울 · 07:05 출발", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/yongpyong");
    const yongpyongShuttle = page.getByTestId("shuttle-route-explorer");
    await yongpyongShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("수원역");
    await selectShuttleRoute(yongpyongShuttle, /수원·영통선/);
    await expect(yongpyongShuttle.getByText("수원역", { exact: true })).toBeVisible();
    await expect(yongpyongShuttle.getByText("수원 · 06:20 출발", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/wellihilli");
    const wellihilliShuttle = page.getByTestId("shuttle-route-explorer");
    await wellihilliShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("인덕원");
    await selectShuttleRoute(wellihilliShuttle, /산본·안양선/);
    await expect(wellihilliShuttle.getByText("인덕원역", { exact: true })).toBeVisible();
    await expect(wellihilliShuttle.getByText("성수기·비수기 토·일", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/o2");
    const o2Shuttle = page.getByTestId("shuttle-route-explorer");
    await o2Shuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("태백역");
    await selectShuttleRoute(o2Shuttle, /09시 태백역 연계선/);
    await expect(o2Shuttle.getByText("태백역 앞 시티투어 버스정류장", { exact: true })).toBeVisible();
    await expect(o2Shuttle.getByText("태백 · 09:00 출발", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/oakvalley");
    const oakvalleyShuttle = page.getByTestId("shuttle-route-explorer");
    await oakvalleyShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("만종역");
    await selectShuttleRoute(oakvalleyShuttle, /오전 원주 고객 셔틀/);
    await expect(oakvalleyShuttle.getByText("만종역", { exact: true })).toBeVisible();
    await expect(oakvalleyShuttle.getByText("원주 · 08:20 출발", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/elysian");
    const elysianShuttle = page.getByTestId("shuttle-route-explorer");
    await elysianShuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("백양리역");
    await selectShuttleRoute(elysianShuttle, /백양리역 무료 순환선/);
    await expect(elysianShuttle.getByText("백양리역 앞 셔틀 승강장", { exact: true })).toBeVisible();
    await expect(elysianShuttle.getByText(/춘천 · 07:40부터 약 20분 간격 출발/)).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/resorts/high1");
    const shuttle = page.getByTestId("shuttle-route-explorer");
    await expect(shuttle.getByText(/내 출발지에서 하이원.*까지/)).toBeVisible();
    await shuttle.getByRole("textbox", { name: "출발 도시 또는 탑승지 검색" }).fill("동래");
    await selectShuttleRoute(shuttle, /부산·서마산선/);
    await expect(shuttle.getByText("동래역 3번 출구", { exact: true })).toBeVisible();
    await expect(shuttle.getByText("부산 · 04:00 출발", { exact: true })).toBeVisible();
    await expect(shuttle.getByRole("link", { name: /운영사 예약·원문 확인/ })).toHaveAttribute("href", /es365\.co\.kr/);
    await expectNoHorizontalOverflow(page);
    expect(pageErrors, `Page errors: ${pageErrors.join("\n")}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join("\n")}`).toEqual([]);
  });

  test("anonymous trip supports identity, decisions, checklist, and budget lifecycle", async ({ page, context }, testInfo) => {
    test.setTimeout(120_000);
    test.skip(process.env.E2E_ALLOW_PRODUCTION_WRITES !== "1", "Production writes require an explicit opt-in.");
    test.skip(testInfo.project.name !== "chromium", "Run the mutation lifecycle once, then cover mobile with read-only checks.");

    let editUrl: string | undefined;
    const serverErrors: string[] = [];
    page.on("response", (response) => {
      if (response.url().startsWith("https://seolleil.com") && response.status() >= 500) serverErrors.push(`${response.status()} ${response.url()}`);
    });
    try {
      await page.goto(`${planQuery.replace("tripDuration=same_day", "tripDuration=overnight")}&endDate=2027-01-12`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: /이 스키장으로 트립 만들기/ }).first().click();
      await page.getByRole("button", { name: "로그인 없이 링크로 만들기" }).click();
      await expect(page).toHaveURL(/\/trips\/[^?]+/, { timeout: 30_000 });
      editUrl = page.url().split("?")[0];
      await expect(page.getByText("비공개 트립을 만들었어요.")).toBeVisible();

      // 첫 로딩 중에는 React 스트리밍의 숨김 사본이 잠깐 생기므로 접근성 역할로 찾는다.
      await expect(page.getByRole("heading", { name: "이번 여행, 지금 정해진 것" })).toBeVisible();
      await expect(page.getByRole("menuitem", { name: "공유 관리" })).toHaveCount(0);

      const tripName = `회귀 스키 트립 ${Date.now()}`;
      await page.getByRole("button", { name: "트립 이름 수정" }).click();
      await page.getByRole("dialog", { name: "트립 이름 수정" }).getByRole("textbox", { name: "트립 이름" }).fill(tripName);
      await page.getByRole("dialog", { name: "트립 이름 수정" }).getByRole("button", { name: "저장하기" }).click();
      await expect(page.getByText("트립 정보를 저장했어요.")).toBeVisible();
      await expect(page.getByRole("heading", { name: tripName })).toBeVisible();
      await page.getByRole("link", { name: /스키 일정 & 렌탈/ }).first().click();
      const decisions = page.getByTestId("trip-decision-workspace");
      const compare = decisions.getByTestId("rental-compare");
      await expect(compare.getByRole("button", { name: "가격 확인", exact: true })).toBeVisible();
      await compare.getByRole("button", { name: "픽업", exact: true }).click();
      const shopList = await openRentalShopList(page, compare);
      await shopList.getByRole("listitem").first().getByRole("button").click();
      const shopCard = page.getByRole("region", { name: /가격 카드$/ });
      const shopName = (await shopCard.getByRole("heading").innerText()).trim();
      await shopCard.getByRole("button", { name: "이 샵으로 정하기" }).click();
      await page.getByRole("dialog", { name: /계속 진행할까요/ }).getByRole("button", { name: "이 샵으로 진행" }).click();
      await expect(page.getByText("선택을 트립에 저장했어요.").last()).toBeVisible();
      const daySummary = decisions.getByTestId("day-summary-panel");
      await expect(daySummary.getByText(shopName, { exact: true }).first()).toBeVisible();
      await daySummary.getByRole("button", { name: /이 날짜 렌탈/ }).first().click();
      await page.getByRole("tab", { name: "리프트권" }).click();
      await page.locator("#lift").getByRole("combobox").click();
      await page.getByRole("option", { name: "6시간권" }).click();
      await page.locator("#lift").getByRole("button", { name: "이 날짜에 공식권 적용" }).click();
      await expect(daySummary.getByText(/6시간권/).first()).toBeVisible();
      await page.getByRole("link", { name: /^교통/ }).first().click();
      const transportDecisions = page.getByTestId("trip-decision-workspace");
      await transportDecisions.locator("#transport").getByRole("combobox").click();
      await page.getByRole("option", { name: "대중교통", exact: true }).click();
      await transportDecisions.getByText("가는 길과 돌아오는 길에 같이 적용").click();
      await transportDecisions.locator("#transport").getByRole("button", { name: "이동수단 저장" }).click();
      await expect(transportDecisions.getByRole("tab", { name: /돌아오는 길.*대중교통/ })).toBeVisible();
      await page.getByRole("link", { name: /^숙박/ }).first().click();
      const lodgingDecisions = page.getByTestId("trip-decision-workspace");
      await lodgingDecisions.getByRole("button", { name: "직접 입력", exact: true }).click();
      const lodgingForm = page.getByRole("dialog", { name: /숙박 기록$/ });
      await lodgingForm.getByLabel("숙소 이름").fill("Playwright 테스트 숙소");
      await lodgingForm.getByLabel("예약·숙소 링크").fill("https://example.com/test-lodging");
      await lodgingForm.getByLabel("이 밤의 숙박비").fill("160000");
      await lodgingForm.getByText("모든 숙박 밤에 적용").click();
      await lodgingForm.getByRole("button", { name: /숙박 저장/ }).click();
      await expect(lodgingForm).toBeHidden();
      await expect(lodgingDecisions.getByTestId("lodging-summary")).toContainText("2/2박 선택");

      await page.getByRole("link", { name: /트립 개요/ }).first().click();
      await expect(page.getByRole("heading", { name: "이번 여행, 지금 정해진 것" })).toBeVisible();
      const overviewRow = (label: string) => page.getByRole("listitem").filter({ has: page.getByRole("link", { name: label, exact: true }) });
      await expect(overviewRow("숙박")).toContainText("Playwright 테스트 숙소");
      await expect(overviewRow("리프트권")).toContainText("6시간권");
      await expect(overviewRow("교통")).toContainText("대중교통");

      const marker = `회귀 체크 ${Date.now()}`;
      await page.getByRole("link", { name: /준비 체크리스트/ }).first().click();
      await page.getByText("예약/구매", { exact: true }).click();
      await expect(page.getByRole("link", { name: "선택·예약 도우미 열기" }).first()).toBeVisible();
      await page.getByRole("textbox", { name: "새 체크 항목 이름" }).fill(marker);
      await page.getByRole("button", { name: "항목 추가" }).click();
      await expect(page.getByText(marker).first()).toBeVisible();

      await page.getByRole("link", { name: /비용·정산/ }).first().click();
      const budget = page.getByTestId("trip-budget-workspace");
      await expect(budget.getByRole("heading", { name: "비용 확정과 1/N 정산" })).toBeVisible();
      await budget.getByRole("spinbutton", { name: /^숙박비/ }).fill("240000");
      await budget.getByRole("button", { name: "추가", exact: true }).click();
      await budget.getByLabel("비용 이름").fill("테스트 식비");
      await budget.getByLabel("금액", { exact: true }).fill("60000");
      await budget.getByLabel("몇 명이 나눌까요?").fill("4");
      await budget.getByRole("button", { name: "변경사항 저장" }).click();
      await expect(page.getByText("비용과 정산 정보를 저장했어요.")).toBeVisible();
      await page.reload();
      await expect(page.getByTestId("trip-budget-workspace").getByText("Playwright 테스트 숙소")).toBeVisible();
      await expect(page.getByTestId("trip-budget-workspace").getByRole("spinbutton", { name: /^숙박비/ })).toHaveValue("240000");
      await expect(page.getByTestId("trip-budget-workspace").getByLabel("비용 이름")).toHaveValue("테스트 식비");
      await expect(page.getByTestId("trip-budget-workspace").getByLabel("몇 명이 나눌까요?")).toHaveValue("4");

      await expectNoHorizontalOverflow(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${editUrl}?view=rental_lift`);
      const mobileDecisions = page.getByTestId("trip-decision-workspace");
      await expect(mobileDecisions.getByTestId("rental-compare")).toBeVisible();
      await expect(mobileDecisions.getByTestId("trip-place-map").or(mobileDecisions.getByTestId("trip-place-map-fallback")).first()).toBeVisible();
      await expect(mobileDecisions.getByRole("button", { name: "가격 확인", exact: true })).toBeVisible();
      await page.getByRole("button", { name: "트립 메뉴 열기" }).click();
      await page.getByRole("navigation", { name: "트립 기능" }).getByRole("link", { name: /^숙박/ }).click();
      await expect(page).toHaveURL(/view=lodging/, { timeout: 20_000 });
      await expect(page.getByTestId("trip-decision-workspace").getByRole("heading", { name: "숙박 밤별 계획" })).toBeVisible({ timeout: 20_000 });
      await expectNoHorizontalOverflow(page);
      expect(serverErrors, `Production 5xx responses: ${serverErrors.join("\n")}`).toEqual([]);
    } finally {
      for (const candidate of context.pages()) {
        if (candidate !== page) await candidate.close();
      }
      if (editUrl) {
        await page.goto(editUrl);
        await page.getByRole("button", { name: "트립 관리 메뉴" }).click();
        await page.getByRole("menuitem", { name: "트립 삭제" }).click();
        await page.getByRole("button", { name: "트립 삭제" }).click();
        await expect(page).toHaveURL(/\/$/, { timeout: 30_000 });
      }
    }
  });
});
