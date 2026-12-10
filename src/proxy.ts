import { NextResponse, type NextRequest } from "next/server";
import { hqPin, mayEnter } from "@/lib/hq/gate";

// Runs before every HQ page: the live site asks for the PIN first. Your own computer doesn't need it.
export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV !== "production") return NextResponse.next();
  if (!mayEnter(hqPin(), request.headers.get("authorization")))
    return new NextResponse("HQ is for the Tech2Buddy team.", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Tech2Buddy HQ", charset="UTF-8"', "Cache-Control": "no-store" },
    });
  const page = NextResponse.next();
  page.headers.set("Cache-Control", "private, no-store");
  return page;
}

export const config = { matcher: ["/hq", "/hq/:path*"] };
