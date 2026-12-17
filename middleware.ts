import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // WICHTIG: Kein Code zwischen createServerClient und supabase.auth.getUser() einfügen!
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  const authenticatedUser = authError ? null : user
  const { pathname } = request.nextUrl
  const allowDevAuthBypass =
    process.env.NODE_ENV === 'development' &&
    process.env.ALLOW_DEV_AUTH_BYPASS === 'true'

  // Generatorübersicht und einzelne Tools dürfen auch Gäste ausprobieren.
  const publicGenerator = pathname === '/dashboard' || /^\/dashboard\/tool\/[^/]+\/?$/.test(pathname)
  const protectedAccountRoute = pathname === '/konto' || pathname.startsWith('/konto/')
  const protectedDashboardRoute = pathname.startsWith('/dashboard') && !publicGenerator

  if ((protectedDashboardRoute || protectedAccountRoute) && !authenticatedUser) {
    if (allowDevAuthBypass) {
      return supabaseResponse
    }
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    if (protectedAccountRoute && url.searchParams) {
      url.searchParams.set('next', '/konto')
    }
    return NextResponse.redirect(url)
  }

  // Eingeloggte Nutzer von /login weglenken
  if (pathname === '/login' && authenticatedUser) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Alle Anfragen außer:
     * - _next/static (statische Dateien)
     * - _next/image (Bildoptimierung)
     * - favicon.ico
     * - Öffentliche Dateien mit Erweiterungen
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
