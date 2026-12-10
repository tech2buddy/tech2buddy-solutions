import { NextResponse, type NextRequest } from "next/server";
import { mayEnter, pass } from "@/lib/hq/gate";

// Runs before every HQ page: without the PIN you get the PIN box, at the same address, so you land where you were going.
export function proxy(request: NextRequest) {
  const page = mayEnter(request.cookies.get(pass)?.value) ? NextResponse.next() : NextResponse.rewrite(new URL("/hq-pin", request.url));
  page.headers.set("Cache-Control", "private, no-store");
  return page;
}

export const config = { matcher: ["/hq", "/hq/:path*"] };
