"use client";

import { usePathname, useSearchParams } from "next/navigation";

/** Baut Links auf die aktuelle Seite; null entfernt einen Parameter. */
export function useProvisionHref() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (changes: Record<string, string | null>): string => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [name, value] of Object.entries(changes)) {
      if (value === null) params.delete(name);
      else params.set(name, value);
    }

    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };
}
