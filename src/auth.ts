import NextAuth from "next-auth";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import type { MicrosoftEntraIDProfile } from "next-auth/providers/microsoft-entra-id";

import { syncUser } from "@/actions/users/sync-user";
import { getUserGroups } from "@/lib/microsoft-graph/get-user-groups";
import type { EntraGroup } from "@/lib/microsoft-graph/get-user-groups";

// Bewusst nur Standard-Scopes: Gruppen werden serverseitig per App-only Zugriff aus
// Microsoft Graph geladen, damit der Benutzer beim Login keine Zustimmung erteilen muss.
const ENTRA_SCOPES = "openid profile email offline_access User.Read";

const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "none",
  secure: true,
  path: "/",
} as const;
const AUTH_LOGIN_COOKIE_MAX_AGE = 15 * 60;

async function loadUserGroups(entraObjectId: string): Promise<EntraGroup[]> {
  try {
    return await getUserGroups(entraObjectId);
  } catch (error) {
    // Der Login soll auch dann funktionieren, wenn Graph gerade nicht erreichbar ist.
    console.error("Gruppen konnten nicht aus Microsoft Graph geladen werden.", error);
    return [];
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  useSecureCookies: true,
  cookies: {
    sessionToken: {
      name: "__Secure-authjs.session-token",
      options: AUTH_COOKIE_OPTIONS,
    },
    callbackUrl: {
      name: "__Secure-authjs.callback-url",
      options: AUTH_COOKIE_OPTIONS,
    },
    csrfToken: {
      name: "__Host-authjs.csrf-token",
      options: AUTH_COOKIE_OPTIONS,
    },
    pkceCodeVerifier: {
      name: "__Secure-authjs.pkce.code_verifier",
      options: { ...AUTH_COOKIE_OPTIONS, maxAge: AUTH_LOGIN_COOKIE_MAX_AGE },
    },
    state: {
      name: "__Secure-authjs.state",
      options: { ...AUTH_COOKIE_OPTIONS, maxAge: AUTH_LOGIN_COOKIE_MAX_AGE },
    },
    nonce: {
      name: "__Secure-authjs.nonce",
      options: AUTH_COOKIE_OPTIONS,
    },
    webauthnChallenge: {
      name: "__Secure-authjs.challenge",
      options: { ...AUTH_COOKIE_OPTIONS, maxAge: AUTH_LOGIN_COOKIE_MAX_AGE },
    },
  },
  providers: [
    MicrosoftEntraID({
      clientId: process.env.AUTH_MICROSOFT_ENTRA_ID_ID!,
      clientSecret: process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET!,
      issuer: `https://login.microsoftonline.com/${process.env.AUTH_MICROSOFT_ENTRA_ID_TENANT_ID}/v2.0`,
      authorization: {
        params: {
          scope: ENTRA_SCOPES,
        },
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, account, profile: rawProfile }) {
      // Benutzerdaten und Gruppen nur beim initialen Login laden, nicht bei jedem Request.
      if (account && rawProfile) {
        const profile = rawProfile as unknown as MicrosoftEntraIDProfile;

        token.entraObjectId = profile.oid;
        token.groups = await loadUserGroups(profile.oid);

        await syncUser({
          entraObjectId: profile.oid,
          fullName: profile.name,
          email: profile.email ?? null,
        });
      }

      return token;
    },
    async session({ session, token }) {
      if (token.entraObjectId) {
        session.user.entraObjectId = token.entraObjectId;
        session.user.groups = token.groups ?? [];
      }

      return session;
    },
  },
});
