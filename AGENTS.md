<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

## Projekt
Next.js-App (App Router) mit Microsoft Entra ID Auth.
Prioritäten: Lesbarkeit > Wartbarkeit > Nachvollziehbarkeit > Sicherheit > Funktionalität > UI.
Im Zweifel: einfachste, verständlichste Lösung statt cleverer Lösung.

## Corporate Design
- Farben: Primary `#003C5C`; Secondary Blue70 `#426B8A`, Blue60 `#587C9A`, Blue50 `#718FAB`, Blue40 `#8BA3BC`, Blue30 `#A6B8CD`, Blue20 `#C2CFDD`
- Stil: modern, minimalistisch, Flat Design, klare Flächen, professionell, hohe Lesbarkeit
- Typo: Sans-Serif, fette Überschriften, klare Hierarchie, hoher Kontrast
- Layout: Raster, klar getrennte Bereiche, CD-konforme Farbflächen
- Icons: einfach, monochrom; Icon wenn ausreichend, sonst Text
- Verboten: Verläufe, Schatten, Glassmorphism, Neon, bunte Paletten, Comic, detailreiche Illustrationen, verspielte Elemente/Animationen

## Stack (ausschließlich)
Next.js App Router, TypeScript, React, Prisma (MySQL, mind. 3NF), Auth.js/NextAuth, Microsoft Entra ID.
Tabellen: `material-react-table @mui/material @mui/x-date-pickers @mui/icons-material @emotion/react @emotion/styled`.
Weitere Libraries nur bei klarem Mehrwert.

Entra-API-Berechtigungen: email, Group.Read.All, GroupMember.Read.All, offline_access, openid, profile, Sites.FullControl.All, Sites.Read.All, Sites.ReadWrite.All, Sites.Selected, User.Read, User.Read.All

## Struktur & Verantwortlichkeiten
```text
src/app, src/components  UI: Darstellung, Interaktion – KEIN Prisma, keine Geschäfts-/Auth-Logik
src/actions              Server Actions, ALLE DB-Zugriffe
src/lib                  Prisma (lib/prisma.ts), Auth.js, Graph (lib/microsoft-graph/), Helper
src/types, src/auth.ts, prisma/schema.prisma
```
Fluss: `page → action → prisma → mysql`. Struktur darf vereinfacht/erweitert werden, Regeln bleiben.

**Prisma nie importieren in** page.tsx, layout.tsx, components/*, Client Components. Stattdessen z. B. `await getCurrentUser()`.

Beispiele SRP: `actions/users/get-current-user.ts`, `actions/users/sync-user.ts`, `components/auth/user-welcome.tsx`, `lib/microsoft-graph/graph-client.ts`, `get-user-groups.ts`.

## page.tsx
Nur Komposition (Daten via Action holen, Komponente rendern). Keine Queries, Geschäftslogik, Rollenberechnung, Utilities, große JSX-Blöcke, Graph-Aufrufe. Ab ~50 Zeilen: Auslagern prüfen.

## Server/Client Components
Server Components Standard. `"use client"` nur begründet: useState, useEffect, Browser-APIs, Event Handler, Formularinteraktion.

## Clean Code
- Sprechende Namen (`currentUser`, `isAdministrator`, `entraGroupIds`); nicht `data`, `tmp`, `obj`, `x`, `value`
- Kleine Funktionen, eine fachliche Aufgabe
- Early Returns statt if/else, wo lesbarer
- Kommentare nur für das *Warum*, nie das *Was*
- Keine Magic Strings; wiederkehrende Werte zentral (z. B. `ROUTES = { LOGIN: "/login", DASHBOARD: "/" } as const`), aber keine Überabstraktion
- Eine Verantwortung pro Datei; kleine Dateien, keine God Classes – aber nicht jede Funktion braucht eigene Datei
- Mehrere Parameter als Objekt: `syncUser({ entraObjectId, fullName, email })`
- Kein `any`; lesbare Typen statt komplexer Generics, z. B.:
  ```ts
  type CurrentUser = { id: number; entraObjectId: string; fullName: string; email: string | null; isAdministrator: boolean };
  ```

Ohne konkreten Bedarf verboten: Repository-, Service-, Mapper-, Factory-Layer, DI-Frameworks, CQRS, Event Bus, MediatR-artiges.

## Prisma & Datenmodell
- Nur serverseitig, Hot-Reload-sicherer Client in `src/lib/prisma.ts`
- Mind. 3NF; keine Redundanz, CSV-Felder, JSON für relationale Daten, doppelte Benutzerdaten
- Adminstatus NICHT in DB – Entra-Gruppe ist Quelle der Wahrheit

## Auth
- Nur Entra ID; keine lokalen Konten, kein Benutzername/Passwort
- Env: `AUTH_MICROSOFT_ENTRA_ID_ID`, `AUTH_MICROSOFT_ENTRA_ID_SECRET`, `AUTH_MICROSOFT_ENTRA_ID_TENANT_ID`, `AUTH_MICROSOFT_ENTRA_ADMIN_GROUP`
- Login: Benutzer ermitteln → per `prisma.user.upsert` synchronisieren (nicht create/update getrennt)
- Admin: serverseitig `userGroupIds.includes(adminGroupId)`; nie `isAdmin` aus Browserdaten
- Wiederkehrende Logik als Helper, nicht duplizieren: `getCurrentUser()`, `requireAuthenticatedUser()`, `isCurrentUserAdministrator()`, `requireAdministrator()`
- Graph nur über `src/lib/microsoft-graph`, nie aus UI

## Fehlerbehandlung
- Kein leeres `catch {}`
- Erwartbare Fehler: kontrolliert, verständliche Meldung
- Unerwartete: serverseitig loggen, keine internen Details an Client

## Sicherheit
AuthN, AuthZ und Gruppenprüfung serverseitig; geschützte Seiten serverseitig schützen; Secrets nie im Client; Tokens nicht unnötig im Browser; Env-Variablen nutzen; keine hartcodierten IDs/Secrets/Tenant-Daten.

## Entscheidungsregel
Lesbarer? Einfacher? Keine unnötige Abstraktion? Verantwortlichkeiten getrennt? Kein doppelter Code? → Die verständlichste Lösung gewinnt.
