import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "./env";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh session securely via getUser() (never rely solely on getSession on server)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const protectedPrefixes = ["/dashboard", "/admin", "/builder", "/sales"];
  const isProtected = protectedPrefixes.some((p) => pathname.startsWith(p));

  if (isProtected && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Enforce role-based portal authorization using tamper-proof public.profiles.role_code
  // (Never trust user_metadata for authorization decisions.)
  if (user && (pathname.startsWith("/admin") || pathname.startsWith("/builder") || pathname.startsWith("/sales"))) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role_code")
      .eq("id", user.id)
      .maybeSingle();

    const role = profile?.role_code ?? "customer";
    const allowed = pathname.startsWith("/admin")
      ? ["super_admin", "admin"]
      : pathname.startsWith("/builder")
        ? ["super_admin", "admin", "builder"]
        : ["super_admin", "admin", "sales_manager", "sales_rep"];

    if (!allowed.includes(role)) {
      const unauthUrl = request.nextUrl.clone();
      unauthUrl.pathname = "/unauthorized";
      unauthUrl.searchParams.delete("redirect");
      return NextResponse.redirect(unauthUrl);
    }
  }

  return supabaseResponse;
}
