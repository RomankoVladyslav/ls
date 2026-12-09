import type { Locator, Page } from "@playwright/test";
import { parseMoney, type Cents } from "../../utils/money";
import { BasePage } from "./BasePage";

export class InventoryPage extends BasePage {
  protected readonly path = "/inventory.html";

  private readonly cartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.cartLink = page.getByTestId("shopping-cart-link");
  }

  private item(name: string): Locator {
    return this.page
      .getByTestId("inventory-item")
      .filter({ has: this.page.getByTestId("inventory-item-name").getByText(name, { exact: true }) });
  }

  async priceOf(name: string): Promise<Cents> {
    return parseMoney(await this.item(name).getByTestId("inventory-item-price").innerText());
  }

  async addToCart(name: string): Promise<void> {
    await this.item(name).getByRole("button", { name: "Add to cart" }).click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
