"use client";

import { useLanguage } from "@/components/layout/language-provider";
import { formatNumber } from "@/lib/provisionen/format";
import type { ProvisionKennzahlen } from "@/types/provision";

export function KpiStrip({ kennzahlen }: { kennzahlen: ProvisionKennzahlen }) {
  const { language, messages } = useLanguage();

  const kpis = [
    {
      title: messages.kpiCommissionValue,
      subtitle: messages.kpiCommissionValueSub,
      value: formatNumber(kennzahlen.provisionswert, language),
    },
    {
      title: messages.kpiInvoiceAmount,
      subtitle: messages.kpiInvoiceAmountSub,
      value: formatNumber(kennzahlen.rechnungsbetrag, language),
    },
    {
      title: messages.kpiPositions,
      subtitle: messages.kpiPositionsSub,
      value: formatNumber(kennzahlen.positionen, language, 0),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {kpis.map((kpi) => (
        <div key={kpi.title} className="border border-brand-20 bg-brand p-4 text-white">
          <p className="text-sm font-medium text-brand-20">{kpi.title}</p>
          <p className="mt-1 text-3xl font-bold">{kpi.value}</p>
          <p className="mt-1 text-xs text-brand-30">{kpi.subtitle}</p>
        </div>
      ))}
    </div>
  );
}
