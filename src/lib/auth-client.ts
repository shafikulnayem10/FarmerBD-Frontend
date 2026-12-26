import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "@/lib/server/auth"; 

export const authClient = createAuthClient({
  basePath: "/api/session",
  plugins: [inferAdditionalFields<typeof auth>()],
  sessionOptions: { refetchOnWindowFocus: false }, 
});
