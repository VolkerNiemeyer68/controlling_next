"use client";

import Image from "next/image";

import { SignInButton } from "@/components/auth/sign-in-button";
import { useLanguage } from "@/components/layout/language-provider";

export function LoginCard() {
  const { messages } = useLanguage();

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-lg border border-brand-20 bg-white shadow-sm">
      <div className="h-1.5 bg-brand" />

      <div className="flex flex-col items-center gap-6 px-8 py-10 text-center">
        <div className="relative h-10 w-48">
          <Image
            src="/logo.png"
            alt="Logo"
            fill
            sizes="192px"
            className="object-contain"
            priority
          />
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-brand">{messages.signIn}</h1>
          <p className="text-sm text-zinc-500">
            {messages.signInDescription}
          </p>
        </div>

        <SignInButton />
      </div>
    </div>
  );
}
