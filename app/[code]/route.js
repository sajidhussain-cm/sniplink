import { NextResponse } from "next/server";
import { getLink, recordClick } from "../../lib/store";
import { RESERVED_CODES } from "../../lib/codes";

export const dynamic = "force-dynamic";

// The redirect engine: /<code> → the destination, with the click counted.
// Disabled, expired and unknown codes land on a clean notice page instead.
export async function GET(request, { params }) {
  const code = params.code;
  const notice = (reason) => {
    const url = new URL("/link-unavailable", request.url);
    url.searchParams.set("reason", reason);
    url.searchParams.set("code", code);
    return NextResponse.redirect(url, 302);
  };

  if (!code || RESERVED_CODES.has(code.toLowerCase())) return notice("missing");

  const link = await getLink(code);
  if (!link) return notice("missing");
  if (link.disabled) return notice("disabled");
  if (link.expiresAt && new Date(link.expiresAt).getTime() < Date.now())
    return notice("expired");

  await recordClick(code, {
    referrer: request.headers.get("referer") || "",
    ua: request.headers.get("user-agent") || "",
    country:
      request.headers.get("x-vercel-ip-country") ||
      request.headers.get("cf-ipcountry") ||
      "",
  });

  return NextResponse.redirect(link.url, 302);
}
