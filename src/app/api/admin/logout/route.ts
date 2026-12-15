import { cookies } from "next/headers";
import { endAdminSession } from "../../../../lib/admin-session";
import { adminCookieName, getFirebase } from "../../../../lib/firebase";
import { isSameOrigin, redirectAfterPost } from "../../../../lib/website-request";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const value = (await cookies()).get(adminCookieName)?.value;
  let status = "signed-out";
  if (value) {
    try {
      const firebase = getFirebase();
      if (!firebase) throw new Error("Admin session storage is unavailable.");
      await endAdminSession(firebase.db, value);
    } catch {
      console.error("Unable to revoke the RescueNet admin session.");
      status = "signed-out-local";
    }
  }
  const response = redirectAfterPost(`/cwcadmin?status=${status}`);
  response.cookies.delete(adminCookieName);
  return response;
}
