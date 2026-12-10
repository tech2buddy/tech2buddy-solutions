import { NextResponse } from "next/server";
import { hqPin, pass, passFor, rightPin } from "@/lib/hq/gate";

/** Checks the PIN and remembers this browser for 30 days. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!rightPin(body?.pin)) {
    await new Promise((done) => setTimeout(done, 700)); // slows down guessing
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(pass, passFor(hqPin()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/hq",
    maxAge: 30 * 24 * 60 * 60,
  });
  return res;
}
