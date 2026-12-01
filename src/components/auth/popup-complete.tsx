"use client";

import { useEffect } from "react";
import Link from "next/link";

import { AUTH_POPUP } from "@/lib/auth-popup";
import { useLanguage } from "@/components/layout/language-provider";

export function PopupComplete() {
  const { messages } = useLanguage();

  useEffect(() => {
    window.opener?.postMessage(AUTH_POPUP.completedMessage, window.location.origin);
    window.close();
  }, []);

  return (
    <div className="p-8 text-brand" role="status">
      <p>{messages.signInComplete}</p>
      <Link href="/" className="underline">{messages.returnToApp}</Link>
    </div>
  );
}