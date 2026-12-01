"use client";

import { useMemo, useState, useTransition } from "react";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import Alert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import {
  MaterialReactTable,
  useMaterialReactTable,
  type MRT_ColumnDef,
} from "material-react-table";
import { MRT_Localization_DE } from "material-react-table/locales/de";
import { MRT_Localization_EN } from "material-react-table/locales/en";

import { deletePermission } from "@/actions/administration/delete-permission";
import { savePermission } from "@/actions/administration/save-permission";
import { useLanguage } from "@/components/layout/language-provider";
import type { AccessModule } from "@/generated/prisma/enums";
import type { EntraGroup } from "@/lib/microsoft-graph/get-user-groups";
import { ACCESS_MODULES } from "@/lib/permissions/modules";
import { createTextColumn } from "@/lib/table/column-fit";
import type { PermissionEntry, PermissionResult } from "@/types/permission";

// Flat Design im Corporate Design: Primärfarbe, keine Rundungen.
const adminTheme = createTheme({
  palette: { primary: { main: "#003C5C" } },
  shape: { borderRadius: 0 },
});

type PermissionRow = PermissionEntry & { groupName: string; functionNames: string };
type Notice = { severity: "success" | "error"; text: string };

export function AdministrationView({
  groups,
  entries,
}: {
  groups: EntraGroup[];
  entries: PermissionEntry[];
}) {
  const { language, messages } = useLanguage();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState<PermissionEntry | "new" | null>(null);
  const [deleting, setDeleting] = useState<PermissionRow | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<EntraGroup | null>(null);
  const [selectedModules, setSelectedModules] = useState<AccessModule[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const groupNames = useMemo(() => new Map(groups.map((group) => [group.id, group.displayName])), [groups]);
  const moduleOptions = ACCESS_MODULES.map((item) => ({ module: item.module, label: messages[item.label] }));

  const rows = useMemo<PermissionRow[]>(
    () =>
      entries.map((entry) => ({
        ...entry,
        groupName: groupNames.get(entry.entraGroupId) ?? entry.entraGroupId,
        functionNames: ACCESS_MODULES.filter((item) => entry.modules.includes(item.module))
          .map((item) => messages[item.label])
          .join(", "),
      })),
    [entries, groupNames, messages],
  );

  const columns = useMemo<MRT_ColumnDef<PermissionRow>[]>(
    () => [
      createTextColumn({ id: "groupName", header: messages.entraGroup, rows, getText: (row) => row.groupName }),
      createTextColumn({ id: "functionNames", header: messages.functions, rows, getText: (row) => row.functionNames }),
    ],
    [messages, rows],
  );

  const resultMessages: Record<Exclude<PermissionResult, { ok: true }>["error"], string> = {
    invalid: messages.permissionInvalid,
    duplicate: messages.permissionDuplicate,
    failed: messages.permissionFailed,
  };

  function openEditor(entry: PermissionEntry | "new") {
    setEditing(entry);
    setDialogError(null);
    setSelectedGroup(
      entry === "new"
        ? null
        : { id: entry.entraGroupId, displayName: groupNames.get(entry.entraGroupId) ?? entry.entraGroupId },
    );
    setSelectedModules(entry === "new" ? [] : entry.modules);
  }

  function save() {
    if (!editing || !selectedGroup || selectedModules.length === 0) return;
    const input = { entraGroupId: selectedGroup.id, modules: selectedModules };
    const mode = editing === "new" ? "create" : "update";

    startTransition(async () => {
      try {
        const result = await savePermission(input, mode);
        if (!result.ok) {
          setDialogError(resultMessages[result.error]);
          return;
        }
        setEditing(null);
        setNotice({ severity: "success", text: messages.permissionSaved });
      } catch {
        setDialogError(messages.permissionFailed);
      }
    });
  }

  function remove() {
    if (!deleting) return;
    const groupId = deleting.entraGroupId;

    startTransition(async () => {
      try {
        const result = await deletePermission(groupId);
        setDeleting(null);
        setNotice(
          result.ok
            ? { severity: "success", text: messages.permissionDeleted }
            : { severity: "error", text: resultMessages[result.error] },
        );
      } catch {
        setDeleting(null);
        setNotice({ severity: "error", text: messages.permissionFailed });
      }
    });
  }

  const table = useMaterialReactTable({
    columns,
    data: rows,
    getRowId: (row) => row.entraGroupId,
    localization: language === "de" ? MRT_Localization_DE : MRT_Localization_EN,
    state: { isLoading: isPending },
    initialState: { density: "compact" },
    enableRowActions: true,
    layoutMode: "grid-no-grow",
    positionActionsColumn: "last",
    muiTablePaperProps: { elevation: 0, sx: { border: "1px solid #C2CFDD" } },
    renderTopToolbarCustomActions: () => (
      <Button startIcon={<AddIcon />} disabled={isPending} onClick={() => openEditor("new")}>
        {messages.newPermission}
      </Button>
    ),
    renderRowActions: ({ row }) => (
      <>
        <Tooltip title={messages.edit}>
          <IconButton aria-label={messages.edit} disabled={isPending} onClick={() => openEditor(row.original)}>
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title={messages.delete}>
          <IconButton aria-label={messages.delete} disabled={isPending} onClick={() => setDeleting(row.original)}>
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </>
    ),
  });

  return (
    <ThemeProvider theme={adminTheme}>
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <header>
          <h1 className="text-2xl font-bold text-brand">{messages.administration}</h1>
          <p className="text-sm text-brand-70">{messages.administrationTitle} · {messages.adminGroupHint}</p>
        </header>

        {notice && (
          <Alert severity={notice.severity} onClose={() => setNotice(null)}>
            {notice.text}
          </Alert>
        )}

        <MaterialReactTable table={table} />
      </div>

      <Dialog open={editing !== null} onClose={() => !isPending && setEditing(null)} fullWidth maxWidth="sm">
        <DialogTitle>
          {editing === "new" ? messages.newPermission : messages.edit} · {messages.administrationTitle}
        </DialogTitle>
        <DialogContent className="flex flex-col gap-4 !pt-2">
          {dialogError && <Alert severity="error">{dialogError}</Alert>}
          <Autocomplete
            options={groups}
            value={selectedGroup}
            disabled={isPending || editing !== "new"}
            getOptionLabel={(group) => group.displayName}
            getOptionKey={(group) => group.id}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            getOptionDisabled={(group) => entries.some((entry) => entry.entraGroupId === group.id)}
            onChange={(_, group) => setSelectedGroup(group)}
            noOptionsText={messages.noData}
            renderInput={(params) => <TextField {...params} label={messages.entraGroup} required />}
          />
          <Autocomplete
            multiple
            disableCloseOnSelect
            options={moduleOptions}
            value={moduleOptions.filter((option) => selectedModules.includes(option.module))}
            disabled={isPending}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) => option.module === value.module}
            onChange={(_, options) => setSelectedModules(options.map((option) => option.module))}
            renderOption={(props, option, { selected }) => {
              const { key, ...optionProps } = props;
              return (
                <li key={key} {...optionProps}>
                  <Checkbox checked={selected} tabIndex={-1} />
                  {option.label}
                </li>
              );
            }}
            renderInput={(params) => <TextField {...params} label={messages.functions} required />}
          />
        </DialogContent>
        <DialogActions>
          <Button disabled={isPending} onClick={() => setEditing(null)}>{messages.cancel}</Button>
          <Button disabled={isPending || !selectedGroup || selectedModules.length === 0} onClick={save}>
            {messages.save}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleting !== null} onClose={() => !isPending && setDeleting(null)}>
        <DialogTitle>{messages.deleteConfirm}</DialogTitle>
        <DialogContent>{deleting?.groupName}</DialogContent>
        <DialogActions>
          <Button disabled={isPending} onClick={() => setDeleting(null)}>{messages.cancel}</Button>
          <Button disabled={isPending} onClick={remove}>{messages.delete}</Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
}
