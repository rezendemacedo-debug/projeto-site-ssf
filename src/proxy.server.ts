import { type NextRequest, NextResponse } from "next/server";

const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Tudo por HTTPS: quem chega por http:// é levado ao mesmo endereço com https:// (só versão com servidor). */
export function proxy(request: NextRequest) {
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  if (proto === "http" && !LOCAL.has(request.nextUrl.hostname)) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.port = "";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: "/:path*" };
