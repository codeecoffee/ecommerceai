const API_URL = process.env.API_URL;
const API_KEY = process.env.API_KEY;
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init);
  if (!res.ok)
    throw new Error(`API returned with status ${res.status} on ${path}`);
  return res.json() as Promise<T>;
}
