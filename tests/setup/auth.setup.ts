import { test as setup } from "@playwright/test";
import { users } from "../../config/users";
import { InventoryPage, LoginPage } from "../../src/ui/pages";

for (const user of Object.values(users)) {
  setup(`authenticate as ${user.role} user`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await new InventoryPage(page).expectLoaded();

    await page.context().storageState({ path: user.storageStatePath });
  });
}
