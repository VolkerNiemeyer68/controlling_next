import { signIn } from "@/auth";
import { AUTH_POPUP } from "@/lib/auth-popup";

export async function GET() {
  const authorizationUrl = await signIn("microsoft-entra-id", {
    redirect: false,
    redirectTo: AUTH_POPUP.path,
  });

  return Response.redirect(authorizationUrl);
}