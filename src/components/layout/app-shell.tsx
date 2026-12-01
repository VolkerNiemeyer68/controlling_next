"use client";

import { useSyncExternalStore, type ReactNode } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";

function subscribeToEmbedding() {
  return () => {};
}

function getIsEmbedded() {
  return window.self !== window.top;
}

function getServerIsEmbedded() {
  return true;
}

export function AppShell({
  fullName,
  version,
  children,
}: {
  fullName: string;
  version: string;
  children: ReactNode;
}) {
  const isEmbedded = useSyncExternalStore(
    subscribeToEmbedding,
    getIsEmbedded,
    getServerIsEmbedded,
  );

  return (
    <div className="flex h-dvh min-w-0 flex-col overflow-hidden">
      {!isEmbedded && <Header fullName={fullName} />}
      <div className="flex min-h-0 flex-1">
        <Sidebar fullName={isEmbedded ? fullName : undefined} version={version} />
        <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}