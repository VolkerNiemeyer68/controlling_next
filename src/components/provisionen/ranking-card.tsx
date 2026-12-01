"use client";

import Link from "next/link";

import { useLanguage } from "@/components/layout/language-provider";
import { ProvisionCard } from "@/components/provisionen/provision-card";
import { formatNumber } from "@/lib/provisionen/format";

export type RankingItem = {
  key: string;
  label: string;
  value: number;
  isSelected: boolean;
  /** Ziel beim Klick; fehlt, wenn der Eintrag nicht auswählbar ist. */
  href?: string;
};

export function RankingCard({
  title,
  subtitle,
  items,
  hasSelection,
}: {
  title: string;
  subtitle: string;
  items: RankingItem[];
  hasSelection: boolean;
}) {
  const { language, messages } = useLanguage();
  const maxValue = Math.max(...items.map((item) => Math.abs(item.value)), 1);

  return (
    <ProvisionCard title={title} subtitle={subtitle}>
      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-brand-70">{messages.noData}</p>
      ) : (
        <ul className="flex max-h-96 flex-col gap-1 overflow-y-auto">
          {items.map((item) => {
            const isDimmed = hasSelection && !item.isSelected;
            const content = (
              <>
                <span className="flex justify-between gap-2 text-sm">
                  <span className="truncate" title={item.label}>{item.label}</span>
                  <span className="shrink-0 font-medium">{formatNumber(item.value, language, 0)}</span>
                </span>
                <span className="mt-0.5 block h-2 bg-brand-20/40">
                  <span
                    className={`block h-full ${isDimmed ? "bg-brand-40" : "bg-brand"}`}
                    style={{ width: `${(Math.abs(item.value) / maxValue) * 100}%` }}
                  />
                </span>
              </>
            );

            return (
              <li key={item.key}>
                {item.href ? (
                  <Link
                    href={item.href}
                    aria-current={item.isSelected ? "true" : undefined}
                    className={`block px-2 py-1 hover:bg-brand-20/40 focus-visible:outline-2 focus-visible:outline-brand ${item.isSelected ? "bg-brand-20/60" : ""}`}
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="px-2 py-1">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </ProvisionCard>
  );
}
