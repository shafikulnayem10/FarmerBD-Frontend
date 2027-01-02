import { expect, logIn, test } from "./fixtures";

test("empty form shows validation messages", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("main").getByRole("button", { name: "Log in" }).click();

  await expect(page.getByText("Enter a valid email address")).toBeVisible();
  await expect(page.getByText("Enter your password")).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

test("wrong password shows an error and stays on the login page", async ({ page }) => {
  await logIn(page, "buyer@test.com", "wrong-pass-1");

  await expect(page.getByText("Invalid email or password.")).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

test("suspended account is told why it cannot log in", async ({ page }) => {
  await logIn(page, "suspended@test.com");

  await expect(page.getByText("Your account is suspended.")).toBeVisible();
});

test("buyer goes to the marketplace after login", async ({ page }) => {
  await logIn(page, "buyer@test.com");

  await expect(page).toHaveURL(/\/marketplace$/);
  await expect(page.getByText("Himsagar Mango")).toBeVisible();
});

test("farmer goes to the farmer home and stays logged in after reload", async ({ page }) => {
  await logIn(page, "farmer@test.com");
  await expect(page).toHaveURL(/\/farmer$/);

  await page.reload();

  await expect(page).toHaveURL(/\/farmer$/);
  await expect(page.getByRole("heading", { name: "Orders by product" })).toBeVisible();
  await expect(page.getByText("FBD-1001")).toBeVisible();
});

test("signed-out visitor is sent from a farmer page to login", async ({ page }) => {
  await page.goto("/farmer");

  await expect(page).toHaveURL(/\/login$/);
});
