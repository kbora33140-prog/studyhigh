import { NextResponse, type NextRequest } from "next/server";
import { sheetTutoringPaths } from "@/lib/sheetTutoringData";

const published = new Set(sheetTutoringPaths);

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (!published.has(pathname)) return NextResponse.next();

  const destination = request.nextUrl.clone();
  destination.pathname = "/sheet-tutoring-live";
  destination.search = "";
  destination.searchParams.set("path", pathname);
  const headers = new Headers(request.headers);
  headers.set("x-studyhigh-sheet-route", pathname);
  return NextResponse.rewrite(destination, { request: { headers } });
}

export const config = { matcher: ["/tutoring/:path*"] };
