import { fetchFromGraph } from "./graph-client";
import { getGraphAppToken } from "./graph-app-token";

export type EntraGroup = {
  id: string;
  displayName: string;
};

type GroupsResponse = {
  value: EntraGroup[];
  "@odata.nextLink"?: string;
};

// Der Typ-Cast im Pfad liefert ausschließlich Gruppen zurück, also keine Verzeichnisrollen.
function buildFirstPageUrl(entraObjectId: string): string {
  return `/users/${entraObjectId}/memberOf/microsoft.graph.group?$select=id,displayName&$top=999`;
}

export async function getUserGroups(entraObjectId: string): Promise<EntraGroup[]> {
  const accessToken = await getGraphAppToken();

  const groups: EntraGroup[] = [];
  let nextUrl: string | undefined = buildFirstPageUrl(entraObjectId);

  while (nextUrl) {
    const page: GroupsResponse = await fetchFromGraph<GroupsResponse>({
      accessToken,
      url: nextUrl,
    });

    groups.push(...page.value);
    nextUrl = page["@odata.nextLink"];
  }

  return groups;
}
