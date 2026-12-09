import { test as base } from "@playwright/test";
import { users, type SauceUser, type UserRole } from "../../config/users";
import { CartPage, CheckoutInfoPage, CheckoutOverviewPage, InventoryPage } from "../ui/pages";

type Options = {
  userRole: UserRole;
};

type Fixtures = {
  user: SauceUser;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
};

export const test = base.extend<Options & Fixtures>({
  userRole: ["standard", { option: true }],

  user: async ({ userRole }, use) => {
    await use(users[userRole]);
  },

  storageState: async ({ user }, use) => {
    await use(user.storageStatePath);
  },

  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
});

export { expect } from "@playwright/test";
