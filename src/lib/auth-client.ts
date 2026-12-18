"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { env } from "./env";

/**
 * BetterAuth client. It talks to THIS app's origin (`/api/auth/*`), which next.config.ts
 * rewrites to the Express server, so the session cookie is first-party here.
 *
 * - useSession()          reactive session (name, image, role…) for UI state
 * - signIn / signUp / signOut / updateUser
 * - token()               short-lived JWT for the Express API (jwt plugin), see lib/api/token.ts
 */
export const authClient = createAuthClient({
  baseURL: env.APP_URL,
  plugins: [
    jwtClient(),
    // Mirrors USER_ADDITIONAL_FIELDS on the server (separate repo, so declared explicitly).
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false },
        phone: { type: "string", required: false },
        district: { type: "string", required: false },
        address: { type: "string", required: false },
        farmName: { type: "string", required: false },
        isVerified: { type: "boolean", required: false, input: false },
      },
    }),
  ],
});

export const { useSession, signIn, signUp, signOut } = authClient;
