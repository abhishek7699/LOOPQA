import { Page, expect, Locator } from "@playwright/test";

const CREDENTIALS = {
  username: process.env.APP_USER ?? "admin",
  password: process.env.APP_PASS ?? "password123",
} as const;

export class LoginPage {
  constructor(private readonly page: Page) {}

  async login(): Promise<void> {
    await this.page.goto("/");

    await this.page
      .locator('input[id="username"], input[name="username"], input[placeholder*="sername" i]')
      .fill(CREDENTIALS.username);

    await this.page
      .locator('input[id="password"], input[name="password"], input[type="password"]')
      .fill(CREDENTIALS.password);

    await this.page.locator('button[type="submit"]').click();

    await this.page.waitForURL((url) => !url.pathname.includes("login"), {
      timeout: 15_000,
    });
  }
}

export class BoardPage {
  constructor(private readonly page: Page) {}

  async navigateToProject(project: string): Promise<void> {
  await this.page
    .locator("div.w-64.bg-gray-800")
    .getByText(project, { exact: true })
    .first()
    .click();

  // Target h1 specifically — the main page header, not the sidebar h2
  await expect(
    this.page.locator("h1").filter({ hasText: project })
  ).toBeVisible({ timeout: 10_000 });
}

  async verifyTaskInColumn(
    taskTitle: string,
    expectedColumn: string,
    expectedTags: string[]
  ): Promise<void> {
    // Find the column div using its h2 heading
    const columnDiv: Locator = this.page
      .locator("div.flex.flex-col.w-80.bg-gray-50.rounded-lg.p-4")
      .filter({
        has: this.page
          .locator("h2")
          .filter({ hasText: new RegExp(`^${expectedColumn}`, "i") }),
      });

    await expect(columnDiv).toBeVisible({ timeout: 10_000 });

    // Find the cards wrapper then the specific task card
    const cardsWrapper: Locator = columnDiv.locator("div.flex.flex-col.gap-3");

    const taskCard: Locator = cardsWrapper
      .locator("> div")
      .filter({ hasText: taskTitle })
      .first();

    await expect(taskCard).toBeVisible({ timeout: 10_000 });

    // Verify each tag badge is visible on the card
    for (const tag of expectedTags) {
      await expect(
        taskCard.locator("span").filter({ hasText: tag }).first()
      ).toBeVisible({ timeout: 5_000 });
    }
  }
}