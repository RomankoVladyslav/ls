import type { Locator, Page } from "@playwright/test";
import type { CustomerInfo } from "../../data/checkout";
import { BasePage } from "./BasePage";

export class CheckoutInfoPage extends BasePage {
  protected readonly path = "/checkout-step-one.html";

  private readonly firstName: Locator;
  private readonly lastName: Locator;
  private readonly postalCode: Locator;
  private readonly continueButton: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.getByTestId("firstName");
    this.lastName = page.getByTestId("lastName");
    this.postalCode = page.getByTestId("postalCode");
    this.continueButton = page.getByTestId("continue");
    this.error = page.getByTestId("error");
  }

  async submit(customer: CustomerInfo): Promise<void> {
    await this.firstName.fill(customer.firstName);
    await this.lastName.fill(customer.lastName);
    await this.postalCode.fill(customer.postalCode);
    await this.continueButton.click();
  }
}
