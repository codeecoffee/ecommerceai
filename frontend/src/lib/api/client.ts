const BASE_URL = "http://localhost:3000";
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

type Options = Omit<RequestInit, "body"> & { body?: unknown; token?: string };

export async function api<T>(
  path: string,
  { body, token, headers, ...rest }: Options = {},
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => {
      const msg = Array.isArray(err.message)
        ? err.message.join(", ")
        : err.message;
      throw new ApiError(res.status, msg ?? res.statusText);
    });
  }
  return res.json() as Promise<T>;
}
