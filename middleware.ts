// 本番サイト全体をログイン必須にするゲート
// - /sns（ログイン画面）と /api/auth/*、静的アセットのみ公開
// - それ以外は未ログインなら /sns にリダイレクト
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PREFIXES = ["/sns", "/api/auth", "/_next", "/images", "/icons"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }
  if (/\.(?:png|jpg|jpeg|svg|gif|webp|ico|css|js|map|woff2?|ttf)$/i.test(pathname)) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (token) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/sns";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
