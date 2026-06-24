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
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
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

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protect sensitive routes
  const protectedPaths = ['/dashboard', '/assessment', '/analytics', '/team', '/chat', '/admin', '/guru-bk']
  const isProtected = protectedPaths.some(path => request.nextUrl.pathname.startsWith(path))

  if (!user && isProtected) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Role-based access control
  if (user) {
    const role = user.user_metadata?.role || 'siswa'
    
    // Prevent non-admins from accessing /admin
    if (request.nextUrl.pathname.startsWith('/admin') && role !== 'admin') {
      const url = request.nextUrl.clone()
      url.pathname = role === 'guru_bk' ? '/guru-bk' : '/dashboard'
      return NextResponse.redirect(url)
    }

    // Prevent non-guru from accessing /guru-bk
    if (request.nextUrl.pathname.startsWith('/guru-bk') && role !== 'guru_bk' && role !== 'admin') {
      const url = request.nextUrl.clone()
      url.pathname = role === 'admin' ? '/admin' : '/dashboard'
      return NextResponse.redirect(url)
    }

    // Redirect authenticated users away from the login page based on role
    if (request.nextUrl.pathname.startsWith('/login')) {
      const url = request.nextUrl.clone()
      if (role === 'admin') {
        url.pathname = '/admin'
      } else if (role === 'guru_bk') {
        url.pathname = '/guru-bk'
      } else {
        url.pathname = '/dashboard'
      }
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/dashboard/:path*', '/assessment/:path*', '/analytics/:path*', '/team/:path*', '/chat/:path*', '/login', '/admin/:path*', '/guru-bk/:path*'],
}
