"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import KeyboardDoubleArrowLeft from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRight from "@mui/icons-material/KeyboardDoubleArrowRight";
import Translate from "@mui/icons-material/Translate";
import Tooltip from "@mui/material/Tooltip";

import { useLanguage } from "@/components/layout/language-provider";
import { UserMenu } from "@/components/layout/user-menu";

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

export function Sidebar({ fullName, version }: { fullName?: string; version: string }) {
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
        {!collapsed && <span className="px-3 text-base font-semibold">controlling_next</span>}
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

      <ul className="flex flex-1 flex-col gap-1 px-2">
        <li>
          <Tooltip title={collapsed ? messages.home : ""} placement="right">
            <Link
              href="/"
              aria-label={messages.home}
              aria-current={pathname === "/" ? "page" : undefined}
              className={`flex h-11 items-center gap-3 rounded px-3 text-sm font-medium hover:bg-brand-70 ${pathname === "/" ? "bg-brand-70" : ""}`}
            >
              <HomeOutlined className="shrink-0" />
              {!collapsed && <span>{messages.home}</span>}
            </Link>
          </Tooltip>
        </li>
      </ul>

      <div className="mt-4 flex shrink-0 flex-col gap-1 border-t border-brand-60 p-2">
        {fullName && <UserMenu fullName={fullName} collapsed={collapsed} inSidebar />}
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
