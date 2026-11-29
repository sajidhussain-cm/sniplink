import { NextResponse } from "next/server";
import { createLink, listLinks } from "../../../lib/store";
import { validateAlias, validateDestination } from "../../../lib/codes";

export const dynamic = "force-dynamic";

// Public link list — powers the dashboard's link table. (There are no
// user accounts yet, so this is an open, instance-wide view; the admin
// panel is the password-protected control surface.)
export async function GET() {
  const links = await listLinks();
  return NextResponse.json({ links });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const urlError = validateDestination(body?.url);
  if (urlError) return NextResponse.json({ error: urlError }, { status: 400 });

  const alias = (body?.alias || "").trim();
  if (alias) {
    const aliasError = validateAlias(alias);
    if (aliasError) return NextResponse.json({ error: aliasError }, { status: 400 });
  }

  let expiresAt = null;
  if (body?.expiresAt) {
    const d = new Date(body.expiresAt);
    if (Number.isNaN(d.getTime()))
      return NextResponse.json({ error: "Expiry date is not valid." }, { status: 400 });
    expiresAt = d.toISOString();
  }

  try {
    const link = await createLink({
      url: body.url.trim(),
      title: body?.title || "",
      alias,
      expiresAt,
    });
    return NextResponse.json({ link }, { status: 201 });
  } catch (e) {
    if (e.code === "ALIAS_TAKEN")
      return NextResponse.json({ error: e.message }, { status: 409 });
    return NextResponse.json({ error: "Could not create the link." }, { status: 500 });
  }
}
