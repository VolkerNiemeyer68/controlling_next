import { redirect } from "next/navigation";

import { getCurrentUser } from "@/actions/users/get-current-user";
import { PopupComplete } from "@/components/auth/popup-complete";

export default async function AuthPopupPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/");

  return <PopupComplete />;
}