import { randomBytes } from "node:crypto";
import { expect, test, type Browser, type Page } from "@playwright/test";

const RUN = Date.now().toString().slice(-7);
const PASSWORD = process.env.E2E_DEMO_PASSWORD || `Aa1${randomBytes(12).toString("hex")}`;
const ADMIN = {
  email: process.env.E2E_ADMIN_EMAIL ?? "",
  password: process.env.E2E_ADMIN_PASSWORD ?? "",
};
const FARM = `Demo Farm ${RUN}`;
const PRODUCT = `Demo Mango ${RUN}`;
const PLACE = { division: "Rajshahi", district: "Rajshahi", upazila: "Boalia", address: "Demo Road 1" };

const person = (role: string, digit: string) => ({
  name: `Demo ${role} ${RUN}`,
  email: `${role.toLowerCase()}${RUN}@demo.farmerbd.com`,
  phone: `01${digit}${RUN}0`.slice(0, 11),
});
const farmer = person("Farmer", "7");
const transporter = person("Transporter", "8");
const buyer = person("Buyer", "9");

const pages: Record<string, Page> = {};
let visitor = 0;
let orderNumber = "";
let buyerOrderPath = "";

async function openPage(browser: Browser, baseURL: string) {
  visitor += 1;
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 360, height: 800 },
    extraHTTPHeaders: { "x-forwarded-for": `10.2.0.${visitor}` },
  });
  return context.newPage();
}

const button = (page: Page, name: string | RegExp) => page.getByRole("main").getByRole("button", { name });

async function logIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  const form = page.getByRole("main");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Password", { exact: true }).fill(password);
  await button(page, "Log in").click();
  await expect(page).not.toHaveURL(/\/login$/);
}

async function register(page: Page, role: "Buyer" | "Farmer" | "Transporter", user: ReturnType<typeof person>) {
  await page.goto("/register");
  await page.getByRole("main").getByText(role, { exact: true }).click();
  await page.getByLabel("Full name").fill(user.name);
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel(/^Phone/).fill(user.phone);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await button(page, "Create account").click();
  await expect(page).not.toHaveURL(/\/register$/);
}

async function approve(page: Page, kind: "farmers" | "transporters", text: string) {
  await page.goto(`/admin/verification?tab=${kind}`);
  if (kind === "transporters") await page.getByRole("main").getByText("Transporters", { exact: false }).first().click();
  await page.getByRole("main").getByText(text).first().click();
  await button(page, "Approve").click();
  await expect(page.getByText("Approved").first()).toBeVisible();
}

test.describe.serial("one order across all four roles", () => {
  test.beforeAll(async ({ browser }, testInfo) => {
    if (!ADMIN.email || !ADMIN.password) throw new Error("Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD first.");
    const baseURL = testInfo.project.use.baseURL!;
    for (const role of ["admin", "farmer", "transporter", "buyer"]) pages[role] = await openPage(browser, baseURL);
  });

  test("admin logs in and sets the diesel price", async () => {
    const page = pages.admin;
    await logIn(page, ADMIN.email, ADMIN.password);
    const loaded = page.waitForResponse(
      (response) => response.url().includes("/api/admin/fuel-prices") && response.request().method() === "GET",
    );
    await page.goto("/admin/settings?tab=fuel");
    const prices = (await (await loaded).json()) as { data: unknown[] };
    if (prices.data.length > 0) return;
    await page.getByLabel("Price per liter (৳)").fill("110");
    await button(page, "Save price").click();
    await expect(page.getByText("Price saved")).toBeVisible();
  });

  test("farmer registers and completes the farm profile", async () => {
    const page = pages.farmer;
    await register(page, "Farmer", farmer);
    await page.goto("/farmer/profile");
    await page.getByLabel("Farm name").fill(FARM);
    await page.getByLabel("Farm size (acres)").fill("3");
    await page.getByLabel(/^Primary crops/).fill("Mango, Rice");
    await page.locator('select[name="division"]').selectOption(PLACE.division);
    await page.locator('select[name="district"]').selectOption(PLACE.district);
    await page.getByLabel("Upazila").fill(PLACE.upazila);
    await page.getByLabel("Address line").fill(PLACE.address);
    await button(page, "Save profile").click();
    await expect(page.getByText("Profile saved")).toBeVisible();
  });

  test("admin verifies the farmer", async () => {
    await approve(pages.admin, "farmers", FARM);
  });

  test("farmer adds and publishes a product", async () => {
    const page = pages.farmer;
    await page.goto("/farmer/products/new");
    await page.getByLabel("Product name").fill(PRODUCT);
    await page.locator('select[name="categoryId"]').selectOption({ label: "Fruits" });
    await page.locator('select[name="unit"]').selectOption("KG");
    await page.getByLabel("Price per unit").fill("90");
    await page.getByLabel("Available quantity").fill("100");
    await page.getByLabel("Minimum order").fill("5");
    await button(page, "Publish").click();
    await expect(page.getByText("Product published.")).toBeVisible();
  });

  test("transporter registers and saves the vehicle", async () => {
    const page = pages.transporter;
    await register(page, "Transporter", transporter);
    await page.goto("/transporter/vehicle");
    await page.locator('select[name="vehicleType"]').selectOption({ index: 1 });
    await page.getByLabel("Vehicle number").fill(`Demo Metro ${RUN}`);
    await page.getByLabel("Capacity (kg)").fill("1200");
    await page.getByLabel("Driving licence number").fill(`DL-${RUN}`);
    await page.locator('select[name="baseDistrict"]').selectOption(PLACE.district);
    await page.getByLabel("Add a service district").selectOption(PLACE.district);
    await button(page, "Save").click();
    await expect(page.getByText("Vehicle profile saved")).toBeVisible();
  });

  test("admin verifies the transporter", async () => {
    await approve(pages.admin, "transporters", transporter.name);
  });

  test("transporter becomes available", async () => {
    const page = pages.transporter;
    await page.goto("/transporter");
    await button(page, "Go available").click();
    await expect(page.getByText("You are AVAILABLE")).toBeVisible();
  });

  test("buyer registers, adds an address and places a cash order", async () => {
    const page = pages.buyer;
    await register(page, "Buyer", buyer);
    await page.goto("/account/addresses/new");
    await page.getByLabel("Label").fill("Home");
    await page.getByLabel("Recipient name").fill(buyer.name);
    await page.getByLabel("Phone").fill(buyer.phone);
    await page.locator('select[name="division"]').selectOption(PLACE.division);
    await page.locator('select[name="district"]').selectOption(PLACE.district);
    await page.getByLabel("Upazila").fill(PLACE.upazila);
    await page.getByLabel("Address line").fill(PLACE.address);
    await button(page, "Save address").click();
    await expect(page.getByText("Address saved")).toBeVisible();

    await page.goto(`/marketplace?search=${encodeURIComponent(PRODUCT)}`);
    await page.getByRole("link", { name: /View details/ }).first().click();
    await expect(page.getByRole("heading", { name: PRODUCT })).toBeVisible();
    await button(page, "Add to cart").click();
    await expect(page.getByText("Added to cart")).toBeVisible();

    await page.goto("/checkout");
    await button(page, /Place order/).click();
    await expect(page.getByRole("heading", { name: "Order placed!" })).toBeVisible();
    const link = page.getByRole("main").locator('a[href^="/orders/"]').first();
    buyerOrderPath = (await link.getAttribute("href"))!;
    orderNumber = (await link.locator("p").first().innerText()).split(" · ")[0];
  });

  test("farmer accepts the order and marks it ready", async () => {
    const page = pages.farmer;
    await page.goto("/farmer/orders");
    await page.getByRole("main").getByText(orderNumber).first().click();
    for (const step of ["Accept order", "Start preparing", "Mark ready for pickup"]) {
      await button(page, step).click();
      await expect(button(page, step)).toHaveCount(0);
    }
  });

  test("transporter claims the job and delivers it", async () => {
    const page = pages.transporter;
    await page.goto("/transporter/jobs");
    await button(page, `Claim job: ${orderNumber}`).click();
    await expect(page).toHaveURL(/\/transporter\/deliveries\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { level: 1, name: new RegExp(orderNumber) })).toBeVisible();
    for (const step of ["Mark picked up", "Start trip (in transit)", "Mark delivered"]) {
      await button(page, step).click();
      await expect(button(page, step)).toHaveCount(0);
    }
    await expect(page.getByText("Delivered!")).toBeVisible();
  });

  test("buyer confirms the delivery and writes a review", async () => {
    const page = pages.buyer;
    await page.goto(buyerOrderPath);
    await button(page, "Confirm delivery received").click();
    await page.getByRole("button", { name: "Yes, received" }).click();
    await expect(page.getByText("Order completed")).toBeVisible();
    await page.getByRole("link", { name: "Write a review" }).first().click();
    await page.getByRole("radio", { name: "5 stars" }).check({ force: true });
    await page.getByLabel("Comment").fill("Fresh produce.");
    await button(page, "Submit review").click();
    await expect(page.getByText("Review submitted")).toBeVisible();
  });

  test("admin sees the completed order", async () => {
    const page = pages.admin;
    await page.goto("/admin/orders");
    await expect(page.getByRole("main").getByText(orderNumber).first()).toBeVisible();
  });
});
