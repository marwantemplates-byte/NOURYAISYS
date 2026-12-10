import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseConfig } from "@/lib/env";

/**
 * Refreshes the Supabase session on every proxied request.
 *
 * Also returns the current user (if any) so `proxy.ts` can do optimistic
 * redirects. Never rely on this alone for authorization: pages and actions
 * re-check the profile role against the database.
 */
export async function updateSession(request: NextRequest) {
  const config = getSupabaseConfig();

  if (!config) {
    return { response: NextResponse.next({ request }), user: null };
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });

        Object.entries(headers).forEach(([key, value]) => {
          response.headers.set(key, value);
        });
      },
    },
  });

  // IMPORTANT: call getUser() before creating any response so a token refresh
  // can still write its cookies.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response, user };
}
