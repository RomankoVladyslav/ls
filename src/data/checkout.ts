export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const defaultCustomer: CustomerInfo = {
  firstName: "Test",
  lastName: "Buyer",
  postalCode: "00-001",
};

export const checkoutProducts = ["Sauce Labs Backpack", "Sauce Labs Bike Light"] as const;

export const SALES_TAX_RATE = 0.08;
