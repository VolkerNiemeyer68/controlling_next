"use client";

import { useRouter } from "next/navigation";
import CalendarMonthOutlined from "@mui/icons-material/CalendarMonthOutlined";

import { useLanguage } from "@/components/layout/language-provider";
import { useProvisionHref } from "@/components/provisionen/use-provision-href";
import { PERIOD_PRESETS, isPeriodPreset, type PeriodPreset, type PeriodSelection } from "@/lib/provisionen/period";
import { PROVISION_PARAMS } from "@/lib/provisionen/parse-provision-search-params";
import type { Messages } from "@/lib/translations";

const PRESET_LABELS: Record<PeriodPreset, keyof Messages> = {
  lastMonth: "periodLastMonth",
  lastYear: "periodLastYear",
  thisMonth: "periodThisMonth",
  thisYear: "periodThisYear",
  custom: "periodCustom",
};

const FIELD_CLASS = "border border-brand-20 bg-white px-2 py-1 text-sm focus-visible:outline-2 focus-visible:outline-brand";

export function PeriodFilter({ selection, isInvalid }: { selection: PeriodSelection; isInvalid: boolean }) {
  const router = useRouter();
  const buildHref = useProvisionHref();
  const { messages } = useLanguage();

  const changePreset = (preset: PeriodPreset) => {
    const customRange = preset === "custom";
    router.push(
      buildHref({
        [PROVISION_PARAMS.PERIOD]: preset,
        [PROVISION_PARAMS.FROM]: customRange ? (selection.from ?? null) : null,
        [PROVISION_PARAMS.TO]: customRange ? (selection.to ?? null) : null,
      }),
    );
  };

  const changeDate = (name: string, value: string) => router.push(buildHref({ [name]: value || null }));

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm">
        <CalendarMonthOutlined fontSize="small" className="text-brand" />
        <span className="font-medium text-brand">{messages.period}</span>
        <select
          value={selection.preset}
          onChange={(event) => isPeriodPreset(event.target.value) && changePreset(event.target.value)}
          className={FIELD_CLASS}
        >
          {PERIOD_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {messages[PRESET_LABELS[preset]]}
            </option>
          ))}
        </select>
      </label>

      {selection.preset === "custom" && (
        <>
          <label className="flex items-center gap-2 text-sm">
            {messages.periodFrom}
            <input
              type="date"
              value={selection.from ?? ""}
              max={selection.to || undefined}
              onChange={(event) => changeDate(PROVISION_PARAMS.FROM, event.target.value)}
              className={FIELD_CLASS}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            {messages.periodTo}
            <input
              type="date"
              value={selection.to ?? ""}
              min={selection.from || undefined}
              onChange={(event) => changeDate(PROVISION_PARAMS.TO, event.target.value)}
              className={FIELD_CLASS}
            />
          </label>
        </>
      )}

      {isInvalid && (
        <span role="alert" className="text-sm font-medium text-red-700">
          {messages.periodInvalid}
        </span>
      )}
    </div>
  );
}
