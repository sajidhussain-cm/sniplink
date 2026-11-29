import { NextResponse } from "next/server";
import { ADMIN_COOKIE, isValidSessionToken } from "../../../../lib/admin-auth";
import { getSettingsFresh, saveSettings } from "../../../../lib/settings";

export const dynamic = "force-dynamic";

async function requireAdmin(request) {
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  return isValidSessionToken(token);
}

export async function GET(request) {
  if (!(await requireAdmin(request)))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { settings, source } = await getSettingsFresh();
  return NextResponse.json({ settings, source });
}

export async function PUT(request) {
  if (!(await requireAdmin(request)))
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const { settings, source } = await saveSettings(body?.settings ?? body);
  return NextResponse.json({ settings, source });
}
