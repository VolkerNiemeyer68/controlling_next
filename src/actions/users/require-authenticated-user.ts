import { redirect } from "next/navigation";

import { getCurrentUser } from "@/actions/users/get-current-user";
import { ROUTES } from "@/lib/routes";

export async function requireAuthenticatedUser() {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect(ROUTES.HOME);

  return currentUser;
}
