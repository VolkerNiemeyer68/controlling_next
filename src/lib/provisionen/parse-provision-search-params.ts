import {
  DEFAULT_PERIOD_PRESET,
  isPeriodPreset,
  resolvePeriod,
  type PeriodSelection,
} from "@/lib/provisionen/period";
import type { ProvisionFilter } from "@/types/provision";

export const PROVISION_PARAMS = {
  PERIOD: "zeitraum",
  FROM: "von",
  TO: "bis",
  VERTRETER: "vertreter",
  PRODUKTKLASSE: "klasse",
} as const;

const MAX_PRODUKTKLASSE_LENGTH = 5;

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseVertreterNr(value: string | undefined): number | undefined {
  const vertreterNr = Number(value);
  return value && Number.isSafeInteger(vertreterNr) ? vertreterNr : undefined;
}

function parseProduktklasse(value: string | undefined): string | undefined {
  return value && value.length <= MAX_PRODUKTKLASSE_LENGTH ? value : undefined;
}

export function parseProvisionSearchParams(searchParams: SearchParams): {
  selection: PeriodSelection;
  filter: ProvisionFilter;
} {
  const preset = firstValue(searchParams[PROVISION_PARAMS.PERIOD]);
  const selection: PeriodSelection = {
    preset: isPeriodPreset(preset) ? preset : DEFAULT_PERIOD_PRESET,
    from: firstValue(searchParams[PROVISION_PARAMS.FROM]),
    to: firstValue(searchParams[PROVISION_PARAMS.TO]),
  };

  const filter: ProvisionFilter = {
    ...resolvePeriod(selection),
    vertreterNr: parseVertreterNr(firstValue(searchParams[PROVISION_PARAMS.VERTRETER])),
    produktklasse: parseProduktklasse(firstValue(searchParams[PROVISION_PARAMS.PRODUKTKLASSE])),
  };

  return { selection, filter };
}
