import { cookies } from "next/headers";
import { readAdminSession } from "../../../../lib/admin-session";
import { adminCookieName } from "../../../../lib/firebase";
import { isSameOrigin } from "../../../../lib/website-request";

const headers = { "Cache-Control": "private, no-store" };

async function respond(renew = false) {
  const value = (await cookies()).get(adminCookieName)?.value;
  try {
    const session = await readAdminSession(value, renew);
    if (!session) return new Response(null, { status: 401, headers });
    return Response.json({ remainingMs: session.remainingMs }, { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}

export function GET() {
  return respond();
}

export function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403, headers });
  return respond(true);
}
