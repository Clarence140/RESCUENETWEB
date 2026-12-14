import { adminCookieName } from "../../../../lib/firebase";
import { isSameOrigin, redirectAfterPost } from "../../../../lib/website-request";

export function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const response = redirectAfterPost("/cwcadmin");
  response.cookies.delete(adminCookieName);
  return response;
}
