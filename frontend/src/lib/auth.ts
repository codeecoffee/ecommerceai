import { cookies } from "next/headers";

export async function getUser() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;

  const res = await fetch(`${process.env.API_URL}/me`, {
    headers: { Cookie: `session=${token}` },
    cache: "no-cache",
  });
  return res.ok ? res.json() : null;
}
