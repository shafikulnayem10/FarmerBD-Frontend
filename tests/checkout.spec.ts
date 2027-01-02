import type { Page } from "@playwright/test";
import { expect, logIn, test } from "./fixtures";

async function openCheckout(page: Page, email = "buyer@test.com") {
  await logIn(page, email);
  await expect(page).toHaveURL(/\/marketplace$/);
  await page.goto("/checkout");
}

const placeOrder = (page: Page) => page.getByRole("button", { name: /Place order/ });

test("checkout shows the address and the totals from the server", async ({ page }) => {
  await openCheckout(page);

  await expect(page.getByText("House 1, Road 2, Mirpur, Dhaka")).toBeVisible();
  await expect(page.getByText("Grand total")).toBeVisible();
  await expect(placeOrder(page)).toContainText("1,080");
});

test("cash on delivery order opens the order placed page", async ({ page }) => {
  await openCheckout(page);
  await placeOrder(page).click();

  await expect(page).toHaveURL(/\/checkout\/placed\/group-1$/);
  await expect(page.getByRole("heading", { name: "Order placed!" })).toBeVisible();
  await expect(page.getByText("FBD-1001")).toBeVisible();
});

test("online payment sends the buyer to the payment page", async ({ page }) => {
  await page.route("https://checkout.stripe.test/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<h1>Test payment page</h1>" }),
  );
  await openCheckout(page);
  await page.getByText("Online card payment (Stripe)").click();
  await placeOrder(page).click();

  await expect(page).toHaveURL("https://checkout.stripe.test/pay/group-1");
});

test("a refused order shows the server message", async ({ page }) => {
  await openCheckout(page);
  await page.getByLabel("Note (optional)").fill("no stock");
  await placeOrder(page).click();

  await expect(page.getByText('Not enough stock for "Himsagar Mango". Available: 4')).toBeVisible();
  await expect(page).toHaveURL(/\/checkout$/);
});

test("a server failure warns that the order may already be placed", async ({ page }) => {
  await openCheckout(page);
  await page.getByLabel("Note (optional)").fill("server down");
  await placeOrder(page).click();

  await expect(page.getByText("your order may already be placed")).toBeVisible();
  await expect(page).toHaveURL(/\/checkout$/);
});

test("an empty cart cannot be checked out", async ({ page }) => {
  await openCheckout(page, "emptycart@test.com");

  await expect(page.getByText("Your cart is empty.")).toBeVisible();
  await expect(placeOrder(page)).toHaveCount(0);
});

test("a farmer cannot open checkout", async ({ page }) => {
  await logIn(page, "farmer@test.com");
  await expect(page).toHaveURL(/\/farmer$/);
  await page.goto("/checkout");

  await expect(page.getByText("You don’t have access")).toBeVisible();
});
