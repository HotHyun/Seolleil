import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow, planQuery } from "./helpers";

test.describe("core trip flow", () => {
  test("protects account routes and rejects invalid capability tokens", async ({ page }) => {
    await page.goto("/my-trips");
    await expect(page).toHaveURL(/\/login\?callbackUrl=/);

    await page.goto("/trips/not-a-valid-edit-token");
    await expect(page.getByRole("heading", { name: "페이지를 찾을 수 없어요" })).toBeVisible();

    await page.goto("/share/not-a-valid-share-token");
    await expect(page.getByRole("heading", { name: "페이지를 찾을 수 없어요" })).toBeVisible();
  });

  test("creates a private trip and opens the decision workspace", async ({ page }) => {
    let editUrl: string | undefined;
    try {
      await page.goto(planQuery);
      await page.getByRole("button", { name: /이 스키장으로 트립 만들기/ }).first().click();
      await page.getByRole("button", { name: "로그인 없이 링크로 만들기" }).click();

      await expect(page).toHaveURL(/\/trips\/[^?]+/);
      editUrl = page.url().split("?")[0];
      expect(new URL(page.url()).searchParams.get("share")).toBeNull();
      await expect(page.getByText("이 편집 링크를 가진 사람은 트립을 수정할 수 있습니다.")).toBeVisible();
      await expect(page.getByText("비공개 트립을 만들었어요.")).toBeVisible();
      await expect(page.getByRole("heading", { name: "이번 여행, 지금 정해진 것" })).toBeVisible();
      await expect(page.getByRole("button", { name: "트립 관리 메뉴" })).toBeVisible();
      await page.getByRole("link", { name: /스키 일정 & 렌탈/ }).first().click();
      await expect(page.getByTestId("trip-decision-workspace")).toBeVisible();
      await expect(page.getByRole("heading", { name: "어디서 빌리고 리프트권을 살까요?", level: 1 })).toBeFocused();
      await expect(page.getByTestId("rental-compare")).toBeVisible();
      await expect(page.getByRole("button", { name: "트립 관리 메뉴" })).toBeHidden();
      await expect(page.getByText(/편집 권한 링크 사용 중/)).toBeVisible();
      await expectNoHorizontalOverflow(page);
    } finally {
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
