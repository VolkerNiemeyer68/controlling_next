import Image from "next/image";
import Link from "next/link";

import { UserMenu } from "@/components/layout/user-menu";

export function Header({ fullName }: { fullName: string }) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-brand-20 bg-white px-6">
      <Link href="/" className="relative h-8 w-36">
        <Image
          src="/logo.png"
          alt="Logo"
          fill
          sizes="144px"
          className="object-contain object-left"
          priority
        />
      </Link>

      <UserMenu fullName={fullName} />
    </header>
  );
}

