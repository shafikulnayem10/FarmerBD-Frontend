import { createServer } from "node:http";

const PASSWORD = "test-pass-123";

const USERS = {
  "buyer@test.com": { id: "u-buyer", fullName: "Test Buyer", role: "BUYER" },
  "farmer@test.com": { id: "u-farmer", fullName: "Test Farmer", role: "FARMER" },
  "suspended@test.com": { id: "u-suspended", fullName: "Test Suspended", role: "BUYER" },
};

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
      accessToken: "test-token",
      user: { ...user, email, phone: "01700000000", status: "ACTIVE" },
    });
  }

  return fail(response, 404, "Not found");
}).listen(4100);
