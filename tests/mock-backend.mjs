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

const CATEGORIES = [{ id: "cat-1", name: "Fruits", slug: "fruits" }];

const PRODUCTS = [
  ["product-1", "Himsagar Mango", 90, "KG"],
  ["product-2", "Miniket Rice", 2600, "MAUND"],
  ["product-3", "Farm Eggs", 140, "DOZEN"],
  ["product-4", "Green Chili", 120, "KG"],
].map(([id, name, pricePerUnit, unit]) => ({
  id,
  name,
  description: null,
  unit,
  pricePerUnit,
  availableQuantity: 100,
  minOrderQuantity: 1,
  harvestDate: null,
  availableFrom: null,
  status: "ACTIVE",
  ratingAvg: 4.5,
  ratingCount: 8,
  primaryImageUrl: null,
  category: CATEGORIES[0],
  farmer: { id: "farmer-1", farmName: "Test Farm", district: "Rajshahi", upazila: "Paba", verified: true },
  createdAt: "2027-01-01T00:00:00.000Z",
}));

const FARMER_PROFILE = {
  id: "farmer-1",
  userId: "u-farmer",
  farmName: "Test Farm",
  division: "Rajshahi",
  district: "Rajshahi",
  upazila: "Paba",
  addressLine: "Village Road",
  farmSizeAcres: 3,
  primaryCrops: ["Mango", "Rice"],
  bio: null,
  profileImageUrl: null,
  verificationStatus: "VERIFIED",
  profileComplete: true,
  createdAt: "2027-01-01T00:00:00.000Z",
  updatedAt: "2027-01-01T00:00:00.000Z",
};

const OVERVIEW = {
  tier: "FREE",
  sales: { revenue: 5400, orders: 4, quantity: 60, averageOrderValue: 1350 },
  pendingOrders: 1,
  topProducts: [
    { productId: "product-1", name: "Mango", revenue: 3600, quantity: 40, orders: 3 },
    { productId: "product-2", name: "Rice", revenue: 1800, quantity: 20, orders: 1 },
  ],
  lowStock: [],
  rating: { average: 4.5, count: 8 },
};

const PENDING_ORDER = {
  id: "order-1",
  orderNumber: "FBD-1001",
  status: "PENDING",
  subtotal: 900,
  paymentMethod: "CASH_ON_DELIVERY",
  paymentStatus: "UNPAID",
  shipping: { recipientName: "Test Buyer", upazila: "Mirpur", district: "Dhaka", division: "Dhaka" },
  note: null,
  rejectionReason: null,
  items: [
    {
      id: "item-1",
      productId: "product-1",
      productName: "Himsagar Mango",
      unit: "KG",
      unitPrice: 90,
      quantity: 10,
      lineTotal: 900,
    },
  ],
};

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
const page = (response, data, total = data.length) =>
  send(response, 200, { success: true, data, meta: { page: 1, limit: 8, total, totalPages: 1 } });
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

  if (path === "/api/categories") return ok(response, CATEGORIES);
  if (path === "/api/products") return page(response, PRODUCTS);

  const user = currentUser(request);
  if (user?.role === "FARMER") {
    if (path === "/api/farmers/me") return ok(response, FARMER_PROFILE);
    if (path === "/api/analytics/me/overview") return ok(response, OVERVIEW);
    if (path === "/api/farmers/me/orders") return page(response, [PENDING_ORDER]);
    if (path === "/api/farmers/me/products") return page(response, [], 3);
  }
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
