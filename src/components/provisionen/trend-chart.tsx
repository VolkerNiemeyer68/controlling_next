"use client";

import { useLanguage } from "@/components/layout/language-provider";
import { ProvisionCard } from "@/components/provisionen/provision-card";
import { formatNumber, formatTrendLabel } from "@/lib/provisionen/format";
import type { ProvisionVerlauf } from "@/types/provision";

const MAX_VISIBLE_LABELS = 12;

export function TrendChart({ verlauf }: { verlauf: ProvisionVerlauf }) {
  const { language, messages } = useLanguage();
  const { granularity, punkte } = verlauf;

  const title = granularity === "day" ? messages.trendTitleDay : messages.trendTitle;
  const maxValue = Math.max(0, ...punkte.map((punkt) => punkt.provisionswert));
  const minValue = Math.min(0, ...punkte.map((punkt) => punkt.provisionswert));
  const valueSpan = maxValue - minValue || 1;
  const labelInterval = Math.ceil(punkte.length / MAX_VISIBLE_LABELS);
  // Bei vielen Säulen (z. B. Tagesansicht) werden die Werte senkrecht gedruckt, damit sie nicht überlappen.
  const hasManyBars = punkte.length > MAX_VISIBLE_LABELS;

  return (
    <ProvisionCard title={title} subtitle={messages.trendSubtitle}>
      {punkte.length === 0 ? (
        <p className="py-10 text-center text-sm text-brand-70">{messages.noData}</p>
      ) : (
        <div role="img" aria-label={title}>
          <div className="flex h-72 gap-1 border-b border-brand-30 py-10">
            {punkte.map((punkt) => {
              const label = formatTrendLabel(punkt.zeitraum, granularity, language);
              const barTop = ((maxValue - Math.max(punkt.provisionswert, 0)) / valueSpan) * 100;
              const barHeight = (Math.abs(punkt.provisionswert) / valueSpan) * 100;
              const isNegative = punkt.provisionswert < 0;
              return (
                <div
                  key={punkt.zeitraum}
                  title={`${label}: ${formatNumber(punkt.provisionswert, language)}`}
                  className="relative min-w-0 flex-1"
                >
                  <div className="absolute inset-x-0 bg-brand" style={{ top: `${barTop}%`, height: `${barHeight}%` }}>
                    <span
                      className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-brand ${
                        isNegative ? "top-full pt-0.5" : "bottom-full pb-0.5"
                      } ${hasManyBars ? "[writing-mode:vertical-rl]" : ""}`}
                    >
                      {formatNumber(punkt.provisionswert, language, 0)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex gap-1 text-xs text-brand-70">
            {punkte.map((punkt, index) => (
              <span key={punkt.zeitraum} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center">
                {index % labelInterval === 0 ? formatTrendLabel(punkt.zeitraum, granularity, language) : ""}
              </span>
            ))}
          </div>
        </div>
      )}
    </ProvisionCard>
  );
}
