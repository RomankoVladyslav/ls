import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class CartPage extends BasePage {
  protected readonly path = "/cart.html";

  private readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.checkoutButton = page.getByTestId("checkout");
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
