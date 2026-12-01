# controlling_next

Next.js-Anwendung mit Microsoft Entra ID, MySQL und SharePoint-Einbettung.
Container, Compose-Projekt und GHCR-Image heissen `controlling_next`. Die Anwendung
verwendet Port **3222**.

## Konfiguration

Folgende Umgebungsvariablen werden in `.env` benoetigt; fuer das Deployment
muessen sie als GitHub Actions Secrets hinterlegt sein:

```dotenv
DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DATABASE
AUTH_SECRET=REPLACE_WITH_RANDOM_SECRET
AUTH_URL=https://controlling-next.example.com
AUTH_TRUST_HOST=true
AUTH_MICROSOFT_ENTRA_ID_ID=APPLICATION_CLIENT_ID
AUTH_MICROSOFT_ENTRA_ID_SECRET=CLIENT_SECRET
AUTH_MICROSOFT_ENTRA_ID_TENANT_ID=TENANT_ID
AUTH_MICROSOFT_ENTRA_ADMIN_GROUP=ADMIN_GROUP_ID
```

`AUTH_URL` ist die oeffentliche **HTTPS-Adresse der Anwendung**, nicht die
SharePoint-Adresse. Die Beispielwerte muessen ersetzt werden. In der
Entra-App-Registrierung folgende Web-Redirect-URI mit der echten App-Domain
hinterlegen:

```text
https://controlling-next.example.com/api/auth/callback/microsoft-entra-id
```

Die benoetigten Microsoft-Graph-Anwendungsberechtigungen fuer Benutzergruppen
muessen inklusive Administratorzustimmung eingerichtet sein. Die MySQL-Datenbank
muss mit dem Prisma-Schema bereitgestellt sein; das Deployment migriert sie nicht.

## Lokal

```bash
npm ci --legacy-peer-deps
npx prisma generate
npm run dev -- --experimental-https
```

Fuer lokale Logins `AUTH_URL=https://localhost:3222` setzen und diese
Redirect-URI ebenfalls in Entra registrieren. Die Auth-Cookies verwenden fuer
**alle Anmeldungen** `SameSite=None; Secure; HttpOnly`, auch ausserhalb von
SharePoint. Deshalb HTTPS und ein im Browser akzeptiertes Zertifikat verwenden.

## Docker Und Deployment

```bash
docker build --target runtime -t controlling_next .
docker compose up -d --wait
```

Der Container lauscht auf `0.0.0.0:3222`, die Portfreigabe lautet `3222:3222`.
Ein Reverse Proxy muss die oeffentliche HTTPS-Adresse auf diesen Port weiterleiten
und den korrekten Host sowie `X-Forwarded-Proto: https` uebergeben. Der Proxy darf
nur vertrauenswuerdige eingehende Forwarded-Header uebernehmen; den Container-Port
nicht ungeschuetzt oeffentlich zugaenglich machen.

Der Workflow reagiert weiterhin auf Pushes nach `test`. Er baut
`ghcr.io/<owner>/controlling_next`, verwendet einen Self-hosted Runner fuer das Deployment
und legt Compose-Datei und Secret-Datei unter `$HOME/controlling_next` ab.

## SharePoint

Im IFrame wird der App-Header ausgeblendet. Die Sidebar enthaelt Navigation,
Sprachauswahl (Deutsch/Englisch), die aktuelle Version aus `package.json` und im
IFrame auch das Benutzermenue mit Abmeldung. Eingeklappt bleiben Icons mit
Tooltips erhalten; auf kleinen Bildschirmen startet die Sidebar eingeklappt.
Die Sprache wird lokal gespeichert, soweit der Browser dies erlaubt, andernfalls
gilt sie nur fuer die aktuelle Seite. Eine Versionshistorie ist nicht enthalten.

Die Content Security Policy erlaubt als IFrame-Eltern ausschliesslich die eigene
Origin und **https://federnbrandde.sharepoint.com**. Im SharePoint-Embed-Webpart
die oeffentliche HTTPS-Adresse von controlling_next verwenden. Die App-Domain muss in
der HTML-Feldsicherheit der SharePoint-Site fuer Einbettungen freigegeben sein.

Ein Proxy darf kein widersprechendes `X-Frame-Options: DENY` oder `SAMEORIGIN`
und keine restriktivere `frame-ancestors`-Policy setzen. Fuer die OAuth-Seiten der
Anwendung darf er auch kein `Cross-Origin-Opener-Policy: same-origin` erzwingen.

Im IFrame startet der Login in einem Popup. Die Rueckkehrseite benachrichtigt nur
das eigene Ursprungsfenster; es werden keine Tokens oder Zugangsdaten uebertragen.
Das IFrame prueft die Sitzung zusaetzlich regelmaessig, falls Microsoft die
Opener-Verbindung trennt. Popups muessen erlaubt sein. Bei einem selbst gesetzten
IFrame-`sandbox` sind `allow-scripts allow-same-origin allow-forms allow-popups
allow-popups-to-escape-sandbox` erforderlich.

`SameSite=None` erlaubt Cross-Site-Cookie-Nutzung, **teilt aber keine Credentials
mit SharePoint**. Cookies bleiben an die App-Domain gebunden. Blockiert der Browser
Drittanbieter-Cookies, kann der Popup-Login erfolgreich sein, waehrend die Sitzung
im IFrame nicht verfuegbar ist. In diesem Fall ist eine passende Browser-/Unternehmens-
Ausnahme erforderlich oder die Anwendung muss ausserhalb des IFrames geoeffnet
werden. Ein vollstaendiger Entra-/SharePoint-Test muss mit der echten HTTPS-Domain,
dem Tenant und den eingesetzten Browserrichtlinien erfolgen.
