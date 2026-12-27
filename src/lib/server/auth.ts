// Server only. Better Auth keeps the login in cookies.
// Passwords and users stay in the FarmerBD backend (NestJS).
import { betterAuth, type BetterAuthPlugin, type GenericEndpointContext } from "better-auth";
import { APIError, createAuthEndpoint, createAuthMiddleware } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import type { LoginResponse } from "@/types/api";

const BACKEND_URL = process.env.BACKEND_URL || "https://farmerbd-backend.onrender.com";
const ONE_HOUR = 60 * 60; 


async function callBackend<T>(method: string, path: string, body?: unknown, token?: string | null) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${BACKEND_URL}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new APIError("BAD_GATEWAY", { message: "Cannot reach the server. Please try again." });
  }

  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success) {
    const status = response.ok ? 502 : response.status;
    throw new APIError(status as ConstructorParameters<typeof APIError>[0], {
      message: json?.message ?? "Something went wrong. Please try again.",
      code: json?.code,
      details: json?.details,
    });
  }
  return json.data as T;
}


function tokenCookie(ctx: GenericEndpointContext) {
  return ctx.context.createAuthCookie("backend_token", { maxAge: ONE_HOUR, sameSite: "strict" });
}

function saveToken(ctx: GenericEndpointContext, token: string) {
  const cookie = tokenCookie(ctx);
  ctx.setCookie(cookie.name, token, cookie.attributes);
}


async function startSession(ctx: GenericEndpointContext, { accessToken, user }: LoginResponse) {
  const adapter = ctx.context.internalAdapter;
  const fields = {
    name: user.fullName,
    email: user.email,
    backendId: user.id,
    phone: user.phone,
    role: user.role,
    status: user.status,
  };
  const found = await adapter.findUserByEmail(user.email);
  const saved = found
    ? await adapter.updateUser(found.user.id, fields)
    : await adapter.createUser({ ...fields, emailVerified: false }, { method: "email-password" });
  const session = await adapter.createSession(saved.id);
  await setSessionCookie(ctx, { session, user: saved });
  saveToken(ctx, accessToken);
  return ctx.json({ user });
}


const farmerbdBackend = {
  id: "farmerbd-backend",
  endpoints: {
    signInFarmerbd: createAuthEndpoint("/sign-in/farmerbd", { method: "POST" }, async (ctx) =>
      startSession(ctx, await callBackend<LoginResponse>("POST", "/auth/login", ctx.body)),
    ),
    signUpFarmerbd: createAuthEndpoint("/sign-up/farmerbd", { method: "POST" }, async (ctx) =>
      startSession(ctx, await callBackend<LoginResponse>("POST", "/auth/register", ctx.body)),
    ),
    changePasswordFarmerbd: createAuthEndpoint("/change-password/farmerbd", { method: "POST" }, async (ctx) => {
      const token = ctx.getCookie(tokenCookie(ctx).name);
      const data = await callBackend<{ accessToken: string }>("PATCH", "/auth/password", ctx.body, token);
      saveToken(ctx, data.accessToken); // the old token stops working
      return ctx.json({ success: true });
    }),
  },
  hooks: {
    before: [
      {
        matcher: (context) => context.path === "/sign-out",
        handler: createAuthMiddleware(async (ctx) => {
          const cookie = tokenCookie(ctx);
          const token = ctx.getCookie(cookie.name);
          if (token) await callBackend("POST", "/auth/logout", undefined, token).catch(() => {});
          ctx.setCookie(cookie.name, "", { ...cookie.attributes, maxAge: 0 });
        }),
      },
    ],
  },
} satisfies BetterAuthPlugin;

export const auth = betterAuth({
  basePath: "/api/session", 
 
  session: {
    expiresIn: ONE_HOUR,
    disableSessionRefresh: true,
    cookieCache: { enabled: true, strategy: "jwe", maxAge: ONE_HOUR, refreshCache: false },
  },
  user: {
    additionalFields: {
      backendId: { type: "string", required: false, input: false },
      phone: { type: "string", required: false, input: false },
      role: { type: "string", required: false, input: false },
      status: { type: "string", required: false, input: false },
    },
  },
  disabledPaths: ["/update-user", "/update-session"], 
  advanced: { cookiePrefix: "farmerbd" },
  plugins: [farmerbdBackend],
});