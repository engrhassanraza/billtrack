import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Route map
 *   public : /            landing
 *            /login       /signup       /auth/*  (callback, password reset)
 *   private: /dashboard   /upload       /bills   /bills/[id]   /assistant   /api/*
 */
const AUTH_PAGES = ["/login", "/signup"];

function isPublic(path: string) {
  return path === "/" || AUTH_PAGES.includes(path) || path.startsWith("/auth/");
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // A refreshed session is written to `response`. Redirects must carry those cookies too,
  // otherwise the old (already rotated) refresh token is lost and the user is signed out.
  const redirect = (url: URL) => {
    const r = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  // Supabase unreachable for a moment (network blip, 5xx). That is not a sign-out: keep the session.
  const transient = !user && !!error && (error.name === "AuthRetryableFetchError" || (error.status ?? 0) >= 500);
  if (transient) return response;

  if (!user && !isPublic(path)) {
    if (path.startsWith("/api")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path + request.nextUrl.search);
    return redirect(url);
  }

  // Signed-in people go straight to the app instead of the landing or sign-in pages.
  if (user && (path === "/" || AUTH_PAGES.includes(path))) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
