import { checkoutProducts, defaultCustomer, SALES_TAX_RATE } from "../../src/data/checkout";
import { expect, test } from "../../src/fixtures/ui.fixtures";
import type { UserRole } from "../../config/users";
import { formatMoney, sum, taxOf, type Cents } from "../../src/utils/money";

interface Scenario {
  role: UserRole;
  knownDefect?: string;
}

const scenarios: Scenario[] = [
  { role: "standard" },
  {
    role: "problem",
    knownDefect:
      "KNOWN DEFECT (problem_user): the Last Name field on checkout step one does not keep its value, " +
      "so the form is rejected and the overview page is never reached.",
  },
];

for (const { role, knownDefect } of scenarios) {
  test.describe(`Checkout as ${role}_user`, () => {
    test.use({ userRole: role });

    test("overview item total, tax and total match the prices of the added items", async ({
      inventoryPage,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
    }) => {
      test.fail(!!knownDefect, knownDefect);

      const prices = new Map<string, Cents>();

      await test.step("Add two products to the cart, remembering their listed prices", async () => {
        await inventoryPage.goto();
        for (const product of checkoutProducts) {
          prices.set(product, await inventoryPage.priceOf(product));
          await inventoryPage.addToCart(product);
        }
      });

      await test.step("Go through the cart to the checkout overview", async () => {
        await inventoryPage.openCart();
        await cartPage.expectLoaded();
        await cartPage.checkout();
        await checkoutInfoPage.expectLoaded();
        await checkoutInfoPage.submit(defaultCustomer);
        await expect(checkoutInfoPage.error, "checkout form should accept the customer data").toHaveCount(0);
        await checkoutOverviewPage.expectLoaded();
      });

      await test.step("Overview totals agree with the item prices", async () => {
        const summary = await checkoutOverviewPage.readSummary();

        const expectedItemTotal = sum([...prices.values()]);
        const expectedTax = taxOf(expectedItemTotal, SALES_TAX_RATE);
        const expectedTotal = expectedItemTotal + expectedTax;

        expect.soft(summary.itemPrices.toSorted(), "item prices on overview").toEqual([...prices.values()].toSorted());
        expect.soft(formatMoney(summary.itemTotal), "item total").toBe(formatMoney(expectedItemTotal));
        expect.soft(formatMoney(summary.tax), "tax").toBe(formatMoney(expectedTax));
        expect.soft(formatMoney(summary.total), "total").toBe(formatMoney(expectedTotal));
      });
    });
  });
}
