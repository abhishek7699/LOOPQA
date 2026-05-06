import { test, expect } from "@playwright/test";
import { testCases } from "../data/testCases";
import { LoginPage, BoardPage } from "../utils/pages";

test.describe("Asana Demo App -- Kanban Board Verification", () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login();
    await expect(page).not.toHaveURL(/login/, { timeout: 10_000 });
  });

  for (const tc of testCases) {
    test(
      `[${tc.id}] "${tc.task}" is in "${tc.column}" under "${tc.project}"`,
      async ({ page }) => {
        const board = new BoardPage(page);
        await board.navigateToProject(tc.project);
        await board.verifyTaskInColumn(tc.task, tc.column, tc.tags);
      }
    );
  }

});