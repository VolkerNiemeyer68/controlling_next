"use client";

import Link from "next/link";
import { useState } from "react";
import ExpandMore from "@mui/icons-material/ExpandMore";
import AccountCircleOutlined from "@mui/icons-material/AccountCircleOutlined";
import Popover from "@mui/material/Popover";
import Tooltip from "@mui/material/Tooltip";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { useLanguage } from "@/components/layout/language-provider";

export function UserMenu({ fullName, collapsed = false, inSidebar = false }: {
  fullName: string;
  collapsed?: boolean;
  inSidebar?: boolean;
}) {
  const [anchorElement, setAnchorElement] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorElement);
  const { messages } = useLanguage();

  return (
    <div className={inSidebar ? "relative" : "relative ml-auto"}>
      <Tooltip title={collapsed ? `${messages.account}: ${fullName}` : ""} placement="right">
      <button
        type="button"
        onClick={(event) => setAnchorElement(event.currentTarget)}
        aria-expanded={open}
        aria-label={`${messages.account}: ${fullName}`}
        className={`flex h-11 w-full min-w-0 items-center gap-3 rounded px-3 text-sm font-medium ${inSidebar ? "text-white hover:bg-brand-70" : "text-brand hover:bg-brand-20/40"}`}
      >
        {inSidebar && <AccountCircleOutlined className="shrink-0" />}
        {!collapsed && <span className="min-w-0 flex-1 truncate text-left">{fullName}</span>}
        {!collapsed && <ExpandMore fontSize="small" className="shrink-0" />}
      </button>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorElement}
        onClose={() => setAnchorElement(null)}
        anchorOrigin={{ vertical: inSidebar ? "top" : "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: inSidebar ? "bottom" : "top", horizontal: "left" }}
        slotProps={{
          paper: {
            role: "dialog",
            "aria-label": messages.account,
            sx: { boxShadow: "none", border: "1px solid #c2cfdd", borderRadius: "4px" },
          },
        }}
      >
          <div className="w-48 bg-white py-1">
            <Link
              href="/#gruppen"
              onClick={() => setAnchorElement(null)}
              className="block px-4 py-2 text-sm text-zinc-700 hover:bg-brand-20/40"
            >
              {messages.myGroups}
            </Link>
            <SignOutButton />
          </div>
      </Popover>
    </div>
  );
}
