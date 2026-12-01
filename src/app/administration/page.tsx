import { getPermissions } from "@/actions/administration/get-permissions";
import { requireModuleAccessForPage } from "@/actions/users/require-module-access";
import { AdministrationView } from "@/components/administration/administration-view";
import { AccessModule } from "@/generated/prisma/enums";

export default async function AdministrationPage() {
  await requireModuleAccessForPage(AccessModule.ADMINISTRATION);

  const { groups, entries } = await getPermissions();
  return <AdministrationView groups={groups} entries={entries} />;
}
