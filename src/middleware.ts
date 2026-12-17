import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { sign } from 'jose';
import { getTenantLicense, assertTenantHasAccess } from '@/lib/saas-store';

const SECRET_KEY = new TextEncoder().encode(process.env.SSO_SECRET_KEY || 'nexa-default-secure-secret-key');

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow static assets and API routes to bypass auth
  if (pathname.startsWith('/api/auth') || pathname.startsWith('/_next') || pathname.includes('.')) {
    return NextResponse.next();
  }

  const token = req.cookies.get('nexa_sso_token')?.value;
  if (!token) {
    const loginUrl = new URL('/', req.url);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);

    // Super‑admin route protection
    if (pathname.startsWith('/super-admin')) {
      if (payload.role !== 'SUPER_ADMIN') {
        return NextResponse.redirect(new URL('/', req.url));
      }
      // Ensure tenant is licensed and has required modules
      await assertTenantHasAccess(payload.tenantId as string);
    }

    // Protect routes that require the 'ocr' module
    if (pathname.startsWith('/api/ocr')) {
      await assertTenantHasAccess(payload.tenantId as string, 'ocr');
    }

    // General license check for any other protected area
    const { isLicensed } = await getTenantLicense(payload.tenantId as string);
    if (!isLicensed) {
      return NextResponse.redirect(new URL('/', req.url));
    }

    return NextResponse.next();
  } catch (err) {
    const loginUrl = new URL('/', req.url);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
};