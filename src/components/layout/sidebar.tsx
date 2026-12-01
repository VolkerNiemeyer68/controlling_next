"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import AdminPanelSettingsOutlined from "@mui/icons-material/AdminPanelSettingsOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import KeyboardDoubleArrowLeft from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRight from "@mui/icons-material/KeyboardDoubleArrowRight";
import PercentOutlined from "@mui/icons-material/PercentOutlined";
import Translate from "@mui/icons-material/Translate";
import Tooltip from "@mui/material/Tooltip";

import { useLanguage } from "@/components/layout/language-provider";
import { UserMenu } from "@/components/layout/user-menu";
import type { AccessModule } from "@/generated/prisma/enums";
import type { EntraGroup } from "@/lib/microsoft-graph/get-user-groups";
import { ACCESS_MODULES } from "@/lib/permissions/modules";
import { ROUTES } from "@/lib/routes";
import type { Messages } from "@/lib/translations";

type NavigationItem = { href: string; label: keyof Messages; Icon: typeof HomeOutlined; module?: AccessModule };

// Start ist für alle angemeldeten Benutzer sichtbar, alle anderen Einträge nur mit Freigabe.
const navigationItems: NavigationItem[] = [
  { href: ROUTES.HOME, label: "home", Icon: HomeOutlined },
  ...ACCESS_MODULES.map((item) => ({
    ...item,
    Icon: item.module === "ADMINISTRATION" ? AdminPanelSettingsOutlined : PercentOutlined,
  })),
];

const COMPACT_VIEWPORT = "(max-width: 640px)";

function subscribeToViewport(onChange: () => void) {
  const mediaQuery = window.matchMedia(COMPACT_VIEWPORT);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getIsCompactViewport() {
  return window.matchMedia(COMPACT_VIEWPORT).matches;
}

function getServerIsCompactViewport() {
  return true;
}

export function Sidebar({
  fullName,
  groups,
  version,
  modules,
}: {
  fullName: string;
  groups: EntraGroup[];
  version: string;
  modules: AccessModule[];
}) {
  const [collapsedPreference, setCollapsedPreference] = useState<boolean | null>(null);
  const isCompactViewport = useSyncExternalStore(
    subscribeToViewport,
    getIsCompactViewport,
    getServerIsCompactViewport,
  );
  const collapsed = collapsedPreference ?? isCompactViewport;
  const { language, messages, setLanguage } = useLanguage();
  const pathname = usePathname();
  const toggleLabel = collapsed ? messages.expandNavigation : messages.collapseNavigation;

  return (
    <nav
      aria-label={messages.navigation}
      className={`flex min-h-0 shrink-0 flex-col overflow-y-auto bg-brand text-white ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-2">
        {!collapsed && (
          <Link href={ROUTES.HOME} className="flex-1 px-3">
            <Image
              src="/bg_logo_whitegray_rgb.png"
              alt="Logo"
              width={1045}
              height={266}
              className="h-8 w-auto"
              priority
            />
          </Link>
        )}
        <Tooltip title={toggleLabel} placement="right">
          <button
            type="button"
            onClick={() => setCollapsedPreference(!collapsed)}
            aria-label={toggleLabel}
            aria-expanded={!collapsed}
            className="flex h-11 w-12 shrink-0 items-center justify-center rounded hover:bg-brand-70 focus-visible:outline-2 focus-visible:outline-white"
          >
            {collapsed ? <KeyboardDoubleArrowRight /> : <KeyboardDoubleArrowLeft />}
          </button>
        </Tooltip>
      </div>

      {!collapsed && <p className="px-5 pb-4 text-lg font-bold">Controlling</p>}

      <ul className="flex flex-1 flex-col gap-1 px-2">
        {navigationItems
          .filter((item) => !item.module || modules.includes(item.module))
          .map(({ href, label, Icon }) => {
          const isActive = href === ROUTES.HOME ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Tooltip title={collapsed ? messages[label] : ""} placement="right">
                <Link
                  href={href}
                  aria-label={messages[label]}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-11 items-center gap-3 rounded px-3 text-sm font-medium hover:bg-brand-70 ${isActive ? "bg-brand-70" : ""}`}
                >
                  <Icon className="shrink-0" />
                  {!collapsed && <span>{messages[label]}</span>}
                </Link>
              </Tooltip>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex shrink-0 flex-col gap-1 border-t border-brand-60 p-2">
        <UserMenu fullName={fullName} groups={groups} collapsed={collapsed} />
        <Tooltip title={collapsed ? `${messages.language}: ${language === "de" ? "Deutsch" : "English"}` : ""} placement="right">
          <label className="relative flex h-11 items-center gap-3 rounded px-3 text-sm hover:bg-brand-70 focus-within:outline-2 focus-within:outline-white">
            <Translate className="shrink-0" />
            <select
              aria-label={messages.language}
              value={language}
              onChange={(event) => setLanguage(event.target.value === "en" ? "en" : "de")}
              className={collapsed ? "absolute inset-0 h-full w-full cursor-pointer opacity-0" : "min-w-0 flex-1 cursor-pointer bg-brand text-white outline-none"}
            >
              <option value="de">Deutsch</option>
              <option value="en">English</option>
            </select>
          </label>
        </Tooltip>
        <Tooltip title={`${messages.version} ${version}`} placement="right">
          <span
            tabIndex={0}
            aria-label={`${messages.version} ${version}`}
            className="flex h-11 items-center gap-3 rounded px-3 text-sm text-brand-20 focus-visible:outline-2 focus-visible:outline-white"
          >
            <InfoOutlined className="shrink-0" />
            {!collapsed && <span>{messages.version} {version}</span>}
          </span>
        </Tooltip>
      </div>
    </nav>
  );
}
