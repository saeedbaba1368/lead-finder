import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_NAME } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const store = await cookies();
  store.delete(COOKIE_NAME);
  return NextResponse.redirect(new URL("/admin", request.url), 303);
}
