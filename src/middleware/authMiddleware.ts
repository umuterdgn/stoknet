import { NextRequest, NextResponse } from 'next/server';
import { verify } from 'jsonwebtoken';
import { isTenantActive } from '@/lib/auth/tenantVerification';

export async function middleware(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return new NextResponse('Unauthorized', { status: 401 });
  }
  const token = authHeader.split(' ')[1];

  try {
    const payload = verify(token, process.env.NEXA_SECRET_KEY) as {
      sub: string;
      iat: number;
      exp: number;
      tenant_id: number;
    };
    // Verify tenant license
    if (!(await isTenantActive(payload.tenant_id))) {
      return new NextResponse('Unauthorized - tenant not subscribed', { status: 401 });
    }
    return NextResponse.next();
  } catch (error) {
    return new NextResponse('Unauthorized', { status: 401 });
  }
}

export const config = {
  matcher: ['/api/:path*'],
};