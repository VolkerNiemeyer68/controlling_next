"use client";

import { useState } from "react";
import AccountCircleOutlined from "@mui/icons-material/AccountCircleOutlined";
import ExpandMore from "@mui/icons-material/ExpandMore";
import Popover from "@mui/material/Popover";
import Tooltip from "@mui/material/Tooltip";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { useLanguage } from "@/components/layout/language-provider";
import type { EntraGroup } from "@/lib/microsoft-graph/get-user-groups";

export function UserMenu({
  fullName,
  groups,
  collapsed,
}: {
  fullName: string;
  groups: EntraGroup[];
  collapsed: boolean;
}) {
  const [anchorElement, setAnchorElement] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorElement);
  const { messages } = useLanguage();

  return (
    <div className="relative">
      <Tooltip title={collapsed ? `${messages.account}: ${fullName}` : ""} placement="right">
        <button
          type="button"
          onClick={(event) => setAnchorElement(event.currentTarget)}
          aria-expanded={open}
          aria-label={`${messages.account}: ${fullName}`}
          className="flex h-11 w-full min-w-0 items-center gap-3 rounded px-3 text-sm font-medium text-white hover:bg-brand-70"
        >
          <AccountCircleOutlined className="shrink-0" />
          {!collapsed && <span className="min-w-0 flex-1 truncate text-left">{fullName}</span>}
          {!collapsed && <ExpandMore fontSize="small" className="shrink-0" />}
        </button>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorElement}
        onClose={() => setAnchorElement(null)}
        anchorOrigin={{ vertical: "top", horizontal: "left" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
        slotProps={{
          paper: {
            role: "dialog",
            "aria-label": messages.account,
            sx: { boxShadow: "none", border: "1px solid #c2cfdd", borderRadius: "4px" },
          },
        }}
      >
        <div className="w-72 bg-white py-1">
          <h2 className="px-4 pt-2 text-xs font-bold uppercase text-brand-70">{messages.myGroups}</h2>
          {groups.length === 0 ? (
            <p className="px-4 py-2 text-sm text-zinc-600">{messages.noGroups}</p>
          ) : (
            <ul className="max-h-64 overflow-y-auto py-1">
              {groups.map((group) => (
                <li key={group.id} className="truncate px-4 py-1 text-sm text-zinc-800" title={group.displayName}>
                  {group.displayName}
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-brand-20">
            <SignOutButton />
          </div>
        </div>
      </Popover>
    </div>
  );
}
