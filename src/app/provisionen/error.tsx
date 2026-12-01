"use client";

import { useEffect } from "react";

import { useLanguage } from "@/components/layout/language-provider";

export default function ProvisionenError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const { messages } = useLanguage();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-start gap-3 p-6">
      <p role="alert" className="font-medium text-brand">{messages.provisionLoadFailed}</p>
      <button
        type="button"
        onClick={() => retry()}
        className="bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-70 focus-visible:outline-2 focus-visible:outline-brand"
      >
        {messages.retry}
      </button>
    </div>
  );
}
