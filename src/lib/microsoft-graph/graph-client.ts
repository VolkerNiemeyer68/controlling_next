const GRAPH_BASE_URL = "https://graph.microsoft.com/v1.0";

export class GraphRequestError extends Error {
  constructor(url: string, status: number, body: string) {
    super(`Microsoft Graph Anfrage fehlgeschlagen (${status}) für ${url}: ${body}`);
    this.name = "GraphRequestError";
  }
}

// Nimmt sowohl relative Pfade ("/me/memberOf") als auch absolute @odata.nextLink URLs entgegen.
export async function fetchFromGraph<TResponse>({
  accessToken,
  url,
}: {
  accessToken: string;
  url: string;
}): Promise<TResponse> {
  const absoluteUrl = url.startsWith("http") ? url : `${GRAPH_BASE_URL}${url}`;

  const response = await fetch(absoluteUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new GraphRequestError(absoluteUrl, response.status, await response.text());
  }

  return (await response.json()) as TResponse;
}
