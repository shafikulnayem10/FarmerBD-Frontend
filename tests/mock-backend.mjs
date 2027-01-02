import { createServer } from "node:http";

const PASSWORD = "test-pass-123";

const USERS = {
  "buyer@test.com": { id: "u-buyer", fullName: "Test Buyer", role: "BUYER" },
  "emptycart@test.com": { id: "u-empty", fullName: "Test Empty Cart", role: "BUYER" },
  "farmer@test.com": { id: "u-farmer", fullName: "Test Farmer", role: "FARMER" },
  "suspended@test.com": { id: "u-suspended", fullName: "Test Suspended", role: "BUYER" },
};

const ADDRESS = {
  id: "11111111-1111-1111-1111-111111111111",
  label: "Home",
  recipientName: "Test Buyer",
  phone: "01700000000",
  division: "Dhaka",
  district: "Dhaka",
  upazila: "Mirpur",
  addressLine: "House 1, Road 2",
  isDefault: true,
};

const CART = {
  id: "cart-1",
  addressId: ADDRESS.id,
  groups: [
    {
      farmerId: "farmer-1",
      farmName: "Test Farm",
      farmerDistrict: "Rajshahi",
      subtotal: 900,
      deliveryFee: 180,
      deliveryDistanceKm: 12,
      deliveryErrorCode: null,
      deliveryMessage: null,
      items: [
        {
          id: "item-1",
          productId: "product-1",
          name: "Himsagar Mango",
          unit: "KG",
          pricePerUnit: 90,
          quantity: 10,
          lineTotal: 900,
          minOrderQuantity: 1,
          availableQuantity: 100,
          isAvailable: true,
          unavailableReason: null,
        },
      ],
    },
  ],
  itemsTotal: 900,
  deliveryTotal: 180,
  grandTotal: 1080,
  unavailableCount: 0,
};

const EMPTY_CART = { ...CART, groups: [], itemsTotal: 0, deliveryTotal: 0, grandTotal: 0 };

function checkoutResult(paymentMethod) {
  const online = paymentMethod === "STRIPE";
  return {
    checkoutGroup: {
      id: "group-1",
      groupNumber: "CHK-1001",
      paymentMethod,
      paymentStatus: online ? "PENDING" : "UNPAID",
      grandTotal: 1080,
    },
    orders: [
      {
        id: "order-1",
        orderNumber: "FBD-1001",
        checkoutGroupId: "group-1",
        status: "PENDING",
        farmName: "Test Farm",
        totalAmount: 1080,
      },
    ],
    payment: online ? { gatewayUrl: "https://checkout.stripe.test/pay/group-1", status: "PENDING" } : null,
  };
}

function send(response, status, body) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
}

const ok = (response, data) => send(response, 200, { success: true, data });
const fail = (response, status, message) => send(response, status, { success: false, message });

async function readBody(request) {
  let text = "";
  for await (const chunk of request) text += chunk;
  return text ? JSON.parse(text) : {};
}

function currentUser(request) {
  const id = (request.headers.authorization ?? "").replace("Bearer token-", "");
  return Object.values(USERS).find((user) => user.id === id);
}

createServer(async (request, response) => {
  const path = new URL(request.url, "http://localhost").pathname;

  if (path === "/api/health") return ok(response, { status: "ok" });
  if (path === "/api/auth/logout") return ok(response, {});

  if (path === "/api/auth/login") {
    const { email, password } = await readBody(request);
    if (email === "suspended@test.com") return fail(response, 403, "Account is suspended");
    const user = USERS[email];
    if (!user || password !== PASSWORD) return fail(response, 401, "Invalid email or password");
    return ok(response, {
      accessToken: `token-${user.id}`,
      user: { ...user, email, phone: "01700000000", status: "ACTIVE" },
    });
  }

  const user = currentUser(request);
  const needsBuyer = ["/api/cart", "/api/buyers/me/addresses", "/api/orders/checkout", "/api/checkout-groups/group-1"];
  if (needsBuyer.includes(path) && user?.role !== "BUYER") return fail(response, 401, "Unauthorized");

  if (path === "/api/cart") return ok(response, user.id === "u-empty" ? EMPTY_CART : CART);
  if (path === "/api/buyers/me/addresses") return ok(response, [ADDRESS]);
  if (path === "/api/checkout-groups/group-1") return ok(response, checkoutResult("CASH_ON_DELIVERY"));

  if (path === "/api/orders/checkout" && request.method === "POST") {
    const { addressId, paymentMethod, note } = await readBody(request);
    if (addressId !== ADDRESS.id || !paymentMethod) return fail(response, 400, "Validation failed");
    if (note === "no stock") return fail(response, 409, 'Not enough stock for "Himsagar Mango". Available: 4');
    if (note === "server down") return fail(response, 500, "Internal server error");
    return ok(response, checkoutResult(paymentMethod));
  }

  return fail(response, 404, "Not found");
}).listen(4100);
