"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

import { AUTH_POPUP } from "@/lib/auth-popup";
import { useLanguage } from "@/components/layout/language-provider";

export function SignInButton() {
  const router = useRouter();
  const { messages } = useLanguage();
  const popupRef = useRef<Window | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending || !popupRef.current) return;

    const popup = popupRef.current;
    let isDisposed = false;
    let isCheckingSession = false;
    let shouldShowSessionError = false;

    async function checkSession(showError: boolean) {
      if (showError) shouldShowSessionError = true;
      if (isCheckingSession) return;
      isCheckingSession = true;

      try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });
        if (!response.ok) throw new Error("Session request failed");

        const session: { user?: unknown } = await response.json();
        if (isDisposed) return;

        if (session.user) {
          popup.close();
          setIsPending(false);
          router.refresh();
          return;
        }

        if (shouldShowSessionError) {
          setErrorMessage(messages.sessionUnavailable);
          setIsPending(false);
        }
      } catch {
        if (shouldShowSessionError && !isDisposed) {
          setErrorMessage(messages.sessionCheckFailed);
          setIsPending(false);
        }
      } finally {
        isCheckingSession = false;
      }
    }

    function handleMessage(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== popup ||
        event.data !== AUTH_POPUP.completedMessage
      ) return;

      void checkSession(true);
    }

    window.addEventListener("message", handleMessage);
    const interval = window.setInterval(() => void checkSession(false), 1500);
    const timeout = window.setTimeout(() => {
      setErrorMessage(messages.signInTimedOut);
      setIsPending(false);
      popup.close();
    }, AUTH_POPUP.timeoutMs);

    return () => {
      isDisposed = true;
      window.removeEventListener("message", handleMessage);
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [isPending, messages, router]);

  async function handleSignIn() {
    setErrorMessage(null);

    if (window.self !== window.top) {
      const popup = window.open(
        `${AUTH_POPUP.path}/start`,
        "_blank",
        "popup,width=600,height=720",
      );

      if (!popup) {
        setErrorMessage(messages.popupBlocked);
        return;
      }

      popupRef.current = popup;
      setIsPending(true);
      popup.focus();
      return;
    }

    setIsPending(true);
    try {
      await signIn("microsoft-entra-id", { redirectTo: "/" });
    } catch {
      setErrorMessage(messages.signInFailed);
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleSignIn}
        disabled={isPending}
        className="w-full rounded bg-brand px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-70 disabled:cursor-wait disabled:opacity-60"
      >
        {isPending ? messages.signInPending : messages.signInWithMicrosoft}
      </button>
      {isPending && (
        <button
          type="button"
          className="w-full text-sm text-brand underline"
          onClick={() => {
            popupRef.current?.close();
            setIsPending(false);
          }}
        >
          {messages.cancelSignIn}
        </button>
      )}
      {errorMessage && <p role="alert" className="text-sm text-red-700">{errorMessage}</p>}
    </div>
  );
}
