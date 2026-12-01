import { cookies } from "next/headers";
import { accountRequest, cookieName } from "../api";

export async function HEAD() {
  const headers = { "Cache-Control": "private, no-store" };
  if (!(await cookies()).has(cookieName)) return new Response(null, { status: 401, headers });

  try {
    const profile = await accountRequest("profile");
    await profile.body?.cancel();
    const status = profile.ok ? 204 : profile.status === 401 ? 401 : 503;
    return new Response(null, { status, headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
