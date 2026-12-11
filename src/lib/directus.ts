import { createDirectus, rest, staticToken } from "@directus/sdk";

export function isDirectusConfigured(): boolean {
  return Boolean(
    process.env.DIRECTUS_URL && process.env.DIRECTUS_STATIC_TOKEN
  );
}

export function getDirectusClient() {
  if (!isDirectusConfigured()) return null;
  const url = process.env.DIRECTUS_URL!.replace(/\/$/, "");
  return createDirectus(url)
    .with(staticToken(process.env.DIRECTUS_STATIC_TOKEN!))
    .with(rest());
}

/**
 * Best-effort asynchronous mirror to Directus Studio collections when
 * DIRECTUS_URL & DIRECTUS_STATIC_TOKEN are configured.
 */
export async function syncToDirectus(
  collection: string,
  method: "POST" | "PATCH" | "DELETE",
  id: string,
  payload?: Record<string, unknown>
): Promise<{ synced: boolean; error?: string }> {
  if (!isDirectusConfigured()) {
    return { synced: false };
  }
  const baseUrl = process.env.DIRECTUS_URL!.replace(/\/$/, "");
  const token = process.env.DIRECTUS_STATIC_TOKEN!;
  const endpoint =
    method === "POST"
      ? `${baseUrl}/items/${collection}`
      : `${baseUrl}/items/${collection}/${encodeURIComponent(id)}`;

  try {
    const res = await fetch(endpoint, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: method === "DELETE" ? undefined : JSON.stringify(payload),
    });
    if (!res.ok) {
      const msg = await res.text();
      return { synced: false, error: msg };
    }
    return { synced: true };
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : "Directus sync failed",
    };
  }
}
