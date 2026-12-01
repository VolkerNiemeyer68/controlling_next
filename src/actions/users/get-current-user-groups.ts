import { cache } from "react";

import { getUserGroups, type EntraGroup } from "@/lib/microsoft-graph/get-user-groups";

// Gruppen stehen bewusst nicht im Session-Cookie: Viele Gruppen würden den Cookie
// aufblähen und zu "431 Request Header Fields Too Large" führen.
export const getCurrentUserGroups = cache(async function getCurrentUserGroups(
  entraObjectId: string,
): Promise<EntraGroup[]> {
  try {
    return await getUserGroups(entraObjectId);
  } catch (error) {
    // Fehler gelten nie als Freigabe: ohne Gruppen gibt es keine Funktionen.
    console.error("Gruppen konnten nicht aus Microsoft Graph geladen werden.", error);
    return [];
  }
});
