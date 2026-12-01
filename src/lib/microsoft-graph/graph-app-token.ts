const GRAPH_DEFAULT_SCOPE = "https://graph.microsoft.com/.default";

type TokenResponse = {
  access_token: string;
};

// App-only Token über Client Credentials: nutzt die im Entra ID bereits zugestimmten
// Anwendungsberechtigungen, sodass am Benutzer-Login keine zusätzliche Zustimmung nötig ist.
export async function getGraphAppToken(): Promise<string> {
  const tenantId = process.env.AUTH_MICROSOFT_ENTRA_ID_TENANT_ID!;
  const tokenUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.AUTH_MICROSOFT_ENTRA_ID_ID!,
      client_secret: process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET!,
      scope: GRAPH_DEFAULT_SCOPE,
      grant_type: "client_credentials",
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Graph App-Token konnte nicht angefordert werden (${response.status}): ${await response.text()}`,
    );
  }

  const token = (await response.json()) as TokenResponse;
  return token.access_token;
}
