import { NextResponse } from "next/server";
import { updateLink, deleteLink, listClicks, summariseClicks } from "../../../../lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const patch = {};
  if (typeof body?.disabled === "boolean") patch.disabled = body.disabled;
  if (typeof body?.title === "string") patch.title = body.title;
  if ("expiresAt" in (body || {})) patch.expiresAt = body.expiresAt || null;
  const link = await updateLink(params.code, patch);
  if (!link) return NextResponse.json({ error: "Link not found." }, { status: 404 });
  const counts = await listClicks(params.code);
  return NextResponse.json({ link: { ...link, clicks: counts.length } });
}

export async function DELETE(_request, { params }) {
  const ok = await deleteLink(params.code);
  if (!ok) return NextResponse.json({ error: "Link not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

// Per-link analytics (clicks by day, referrers, countries). The dashboard
// shows this behind the Premium gate; the data itself lives here.
export async function GET(_request, { params }) {
  const clicks = await listClicks(params.code);
  return NextResponse.json({ code: params.code, ...summariseClicks(clicks) });
}
