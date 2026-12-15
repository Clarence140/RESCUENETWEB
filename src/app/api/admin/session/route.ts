import { startAdminSession } from "../../../../lib/admin-session";
import { adminCookieName, adminSessionMs, getFirebase } from "../../../../lib/firebase";
import { isSameOrigin, readForm, redirectAfterPost } from "../../../../lib/website-request";

export function GET() {
  return redirectAfterPost("/cwcadmin");
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const invalid = () => redirectAfterPost("/cwcadmin?status=invalid");
  const unavailable = () => redirectAfterPost("/cwcadmin?status=unavailable");

  try {
    const form = await readForm(request);
    const email = form?.get("email")?.trim();
    const password = form?.get("password");
    if (!email || email.length > 254 || !password || password.length > 256) return invalid();

    const key = process.env.FIREBASE_WEB_API_KEY;
    const uid = process.env.FIREBASE_ADMIN_UID;
    const firebase = getFirebase();
    if (!key || !uid || !firebase) return unavailable();

    const url = new URL("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword");
    url.searchParams.set("key", key);
    const result = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!result.ok) return result.status >= 500 ? unavailable() : invalid();
    const token = await result.json();
    if (token.localId !== uid || typeof token.idToken !== "string") return invalid();

    const value = await firebase.auth.createSessionCookie(token.idToken, { expiresIn: adminSessionMs });
    await startAdminSession(firebase.db, value);
    const response = redirectAfterPost("/cwcadmin");
    response.cookies.set(adminCookieName, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: adminSessionMs / 1000,
    });
    return response;
  } catch {
    return unavailable();
  }
}
