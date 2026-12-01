import { getProvisionDetail } from "@/actions/provisionen/get-provision-detail";
import { getProvisionJeProduktklasse } from "@/actions/provisionen/get-provision-je-produktklasse";
import { getProvisionJeVertreter } from "@/actions/provisionen/get-provision-je-vertreter";
import { getProvisionKennzahlen } from "@/actions/provisionen/get-provision-kennzahlen";
import { getProvisionVerlauf } from "@/actions/provisionen/get-provision-verlauf";
import { requireModuleAccessForPage } from "@/actions/users/require-module-access";
import { ProvisionDashboard } from "@/components/provisionen/provision-dashboard";
import { AccessModule } from "@/generated/prisma/enums";
import { parseProvisionSearchParams } from "@/lib/provisionen/parse-provision-search-params";
import { isInvalidRange } from "@/lib/provisionen/period";

export default async function ProvisionenPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireModuleAccessForPage(AccessModule.PROVISIONEN);
  const { selection, filter } = parseProvisionSearchParams(await searchParams);

  const [kennzahlen, verlauf, vertreter, produktklassen, detailZeilen] = await Promise.all([
    getProvisionKennzahlen(filter),
    getProvisionVerlauf(filter),
    getProvisionJeVertreter(filter),
    getProvisionJeProduktklasse(filter),
    getProvisionDetail(filter),
  ]);

  return (
    <ProvisionDashboard
      data={{ kennzahlen, verlauf, vertreter, produktklassen, detailZeilen }}
      selection={selection}
      isInvalidPeriod={isInvalidRange(filter)}
      selectedVertreterNr={filter.vertreterNr}
      selectedProduktklasse={filter.produktklasse}
    />
  );
}
