import { NextResponse, NextRequest } from 'next/server';

export async function proxy(req: NextRequest) {

  // const payload = await decrypt(session)
  const sessionId = req.cookies.get('sessionId')?.value;
  console.log('sessionId:', sessionId);  
  if (!sessionId) {
    return NextResponse.redirect(`${req.nextUrl.origin}/signIn`);
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const cspHeader = `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic'; style-src 'self' 'nonce-${nonce}'; img-src 'self' blob: data:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests;`;

  const requestHeaders = new Headers(req.headers)
  requestHeaders.set('x-nonce', nonce)
 
  requestHeaders.set(
    'Content-Security-Policy',
    cspHeader
  )
 
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
  response.headers.set(
    'Content-Security-Policy',
    cspHeader
  )

  return response
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    '/api/connection/steam/:path*',
    // {
    //   source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
    //   missing: [
    //     { type: 'header', key: 'next-router-prefetch' },
    //     { type: 'header', key: 'purpose', value: 'prefetch' },
    //   ],
    // },
  ],
};
