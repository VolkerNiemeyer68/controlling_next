import { getGraphAppToken } from "./graph-app-token";
import { fetchFromGraph } from "./graph-client";
import type { EntraGroup } from "./get-user-groups";

type GroupsResponse = {
  value: EntraGroup[];
  "@odata.nextLink"?: string;
};

export async function listGroups(): Promise<EntraGroup[]> {
  const accessToken = await getGraphAppToken();
  const groups: EntraGroup[] = [];
  let nextUrl: string | undefined = "/groups?$select=id,displayName&$top=999";

  while (nextUrl) {
    const page: GroupsResponse = await fetchFromGraph({ accessToken, url: nextUrl });
    groups.push(...page.value);
    nextUrl = page["@odata.nextLink"];
  }

  return groups.sort((first, second) => first.displayName.localeCompare(second.displayName, "de"));
}

export async function getGroup(groupId: string): Promise<EntraGroup> {
  const accessToken = await getGraphAppToken();
  return fetchFromGraph({ accessToken, url: `/groups/${groupId}?$select=id,displayName` });
}
