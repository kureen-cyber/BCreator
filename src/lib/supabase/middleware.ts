import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  DEMO_SESSION_COOKIE,
  LOCAL_SESSION_COOKIE,
} from "@/lib/platform-types";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/config";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  const isStudio = path.startsWith("/studio");
  const isAuthPage = path === "/login" || path === "/signup";
  const hasLocal = request.cookies.get(LOCAL_SESSION_COOKIE)?.value === "1";
  const hasDemo = request.cookies.get(DEMO_SESSION_COOKIE)?.value === "1";
  const canEnterStudio = hasLocal || hasDemo;

  if (!isSupabaseConfigured()) {
    if (isStudio && !canEnterStudio) {
      const redirect = request.nextUrl.clone();
      redirect.pathname = "/login";
      redirect.searchParams.set("next", path);
      return NextResponse.redirect(redirect);
    }
    if (isAuthPage && canEnterStudio && !hasDemo) {
      const redirect = request.nextUrl.clone();
      redirect.pathname = "/studio";
      return NextResponse.redirect(redirect);
    }
    return supabaseResponse;
  }

  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isStudio && !user && !canEnterStudio) {
    const redirect = request.nextUrl.clone();
    redirect.pathname = "/login";
    redirect.searchParams.set("next", path);
    return NextResponse.redirect(redirect);
  }

  if (isAuthPage && (user || (hasLocal && !hasDemo))) {
    const redirect = request.nextUrl.clone();
    redirect.pathname = "/studio";
    return NextResponse.redirect(redirect);
  }

  return supabaseResponse;
}
