"use client";

import Link from "next/link";
import CloseOutlined from "@mui/icons-material/CloseOutlined";

import { useLanguage } from "@/components/layout/language-provider";
import { DetailTable } from "@/components/provisionen/detail-table";
import { KpiStrip } from "@/components/provisionen/kpi-strip";
import { PeriodFilter } from "@/components/provisionen/period-filter";
import { RankingCard, type RankingItem } from "@/components/provisionen/ranking-card";
import { TrendChart } from "@/components/provisionen/trend-chart";
import { useProvisionHref } from "@/components/provisionen/use-provision-href";
import { PROVISION_PARAMS } from "@/lib/provisionen/parse-provision-search-params";
import type { PeriodSelection } from "@/lib/provisionen/period";
import type { ProvisionDashboardData } from "@/types/provision";

type ProvisionDashboardProps = {
  data: ProvisionDashboardData;
  selection: PeriodSelection;
  isInvalidPeriod: boolean;
  selectedVertreterNr?: number;
  selectedProduktklasse?: string;
};

export function ProvisionDashboard({
  data,
  selection,
  isInvalidPeriod,
  selectedVertreterNr,
  selectedProduktklasse,
}: ProvisionDashboardProps) {
  const { messages } = useLanguage();
  const buildHref = useProvisionHref();

  const hasSelection = selectedVertreterNr !== undefined || selectedProduktklasse !== undefined;

  const vertreterItems: RankingItem[] = data.vertreter.map((vertreter) => {
    const isSelected = vertreter.vertreterNr === selectedVertreterNr;
    return {
      key: String(vertreter.vertreterNr),
      label: vertreter.vertreterName ?? `${messages.colRep} ${vertreter.vertreterNr ?? "-"}`,
      value: vertreter.provisionswert,
      isSelected,
      href:
        vertreter.vertreterNr === null
          ? undefined
          : buildHref({ [PROVISION_PARAMS.VERTRETER]: isSelected ? null : String(vertreter.vertreterNr) }),
    };
  });

  const produktklasseItems: RankingItem[] = data.produktklassen.map((klasse) => {
    const isSelected = klasse.produktklasse === selectedProduktklasse;
    return {
      key: String(klasse.produktklasse),
      label: [klasse.produktklasse, klasse.produktklasseBezeichnung].filter(Boolean).join(" – ") || "-",
      value: klasse.provisionswert,
      isSelected,
      href:
        klasse.produktklasse === null
          ? undefined
          : buildHref({ [PROVISION_PARAMS.PRODUKTKLASSE]: isSelected ? null : klasse.produktklasse }),
    };
  });

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand">{messages.provisionen}</h1>
          <p className="text-sm text-brand-70">{messages.provisionSubtitle}</p>
        </div>
        {hasSelection && (
          <Link
            href={buildHref({ [PROVISION_PARAMS.VERTRETER]: null, [PROVISION_PARAMS.PRODUKTKLASSE]: null })}
            className="flex items-center gap-1 border border-brand-20 bg-white px-3 py-1.5 text-sm hover:bg-brand-20/40 focus-visible:outline-2 focus-visible:outline-brand"
          >
            <CloseOutlined fontSize="small" />
            {messages.clearSelection}
          </Link>
        )}
      </header>

      <PeriodFilter selection={selection} isInvalid={isInvalidPeriod} />

      <KpiStrip kennzahlen={data.kennzahlen} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TrendChart verlauf={data.verlauf} />
        </div>
        <div className="lg:col-span-5">
          <RankingCard
            title={messages.repTitle}
            subtitle={messages.repSubtitle}
            items={vertreterItems}
            hasSelection={selectedVertreterNr !== undefined}
          />
        </div>
        <div className="lg:col-span-12">
          <RankingCard
            title={messages.classTitle}
            subtitle={messages.classSubtitle}
            items={produktklasseItems}
            hasSelection={selectedProduktklasse !== undefined}
          />
        </div>
      </div>

      <DetailTable zeilen={data.detailZeilen} />
    </div>
  );
}
