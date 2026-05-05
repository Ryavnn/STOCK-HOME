import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          supabaseResponse = NextResponse.next({
            request: { headers: request.headers },
          })
          supabaseResponse.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          supabaseResponse = NextResponse.next({
            request: { headers: request.headers },
          })
          supabaseResponse.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  console.log('Middleware: Path =', request.nextUrl.pathname, '| User =', user?.id)

  const isApiRoute = request.nextUrl.pathname.startsWith('/api')
  const isAuthRoute = request.nextUrl.pathname.startsWith('/login')
  const isPublicRoute = request.nextUrl.pathname === '/' || isAuthRoute

  if (!user && !isPublicRoute && !isApiRoute) {
    console.log('Middleware: No user found. Redirecting to /login')
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user) {
    // 1. Fetch Profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .single()

    if (profileError) {
      console.error('Middleware: Profile Fetch Error =', profileError.message, 'User ID =', user.id)
    }

    if (!profile) {
      await supabase.auth.signOut()
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('error', 'Profile not found. Please contact support.')
      return NextResponse.redirect(url)
    }

    if (!profile.is_active) {
      await supabase.auth.signOut()
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('error', 'Account deactivated')
      return NextResponse.redirect(url)
    }

    // 2. Fetch Session to enforce 24-hour timeout
    const { data: session } = await supabase
      .from('user_sessions')
      .select('login_time')
      .eq('user_id', user.id)
      .order('login_time', { ascending: false })
      .limit(1)
      .single()

    if (session) {
      const loginTime = new Date(session.login_time)
      const now = new Date()
      const diffHours = (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60)
      
      if (diffHours >= 24) {
        await supabase.auth.signOut()
        const url = request.nextUrl.clone()
        url.pathname = '/login'
        url.searchParams.set('error', 'Session expired. Please log in again.')
        return NextResponse.redirect(url)
      }
    }

    // 3. Role-Based Routing
    const isEmployee = profile.role === 'employee'

    if (isEmployee) {
      const allowedPrefixes = ['/pos', '/stock']
      
      if (!isApiRoute) {
         const isAllowed = allowedPrefixes.some(prefix => request.nextUrl.pathname.startsWith(prefix))
         if (!isAllowed && request.nextUrl.pathname !== '/login') {
            const url = request.nextUrl.clone()
            url.pathname = '/pos'
            return NextResponse.redirect(url)
         }
      } else {
         const allowedApis = ['/api/sales', '/api/catalogue', '/api/stock']
         const isAllowedApi = allowedApis.some(prefix => request.nextUrl.pathname.startsWith(prefix))
         if (!isAllowedApi) {
             return new NextResponse('Forbidden', { status: 403 })
         }
      }
    }

    // If logged in and trying to access login page, redirect to correct dashboard
    if (isAuthRoute) {
       const url = request.nextUrl.clone()
       url.pathname = isEmployee ? '/pos' : '/dashboard'
       return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
