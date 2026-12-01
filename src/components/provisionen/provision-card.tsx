import type { ReactNode } from "react";

export function ProvisionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col border border-brand-20 bg-white p-4">
      <h2 className="text-base font-bold text-brand">{title}</h2>
      {subtitle && <p className="mb-3 text-sm text-brand-70">{subtitle}</p>}
      {children}
    </section>
  );
}
