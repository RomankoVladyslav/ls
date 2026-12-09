import type { Locator, Page } from "@playwright/test";
import { parseMoney, type Cents } from "../../utils/money";
import { BasePage } from "./BasePage";

export interface OverviewSummary {
  itemPrices: Cents[];
  itemTotal: Cents;
  tax: Cents;
  total: Cents;
}

export class CheckoutOverviewPage extends BasePage {
  protected readonly path = "/checkout-step-two.html";

  private readonly itemPrices: Locator;
  private readonly subtotalLabel: Locator;
  private readonly taxLabel: Locator;
  private readonly totalLabel: Locator;

  constructor(page: Page) {
    super(page);
    this.itemPrices = page.getByTestId("inventory-item-price");
    this.subtotalLabel = page.getByTestId("subtotal-label");
    this.taxLabel = page.getByTestId("tax-label");
    this.totalLabel = page.getByTestId("total-label");
  }

  async readSummary(): Promise<OverviewSummary> {
    const prices = await this.itemPrices.allInnerTexts();
    return {
      itemPrices: prices.map(parseMoney),
      itemTotal: parseMoney(await this.subtotalLabel.innerText()),
      tax: parseMoney(await this.taxLabel.innerText()),
      total: parseMoney(await this.totalLabel.innerText()),
    };
  }
}
