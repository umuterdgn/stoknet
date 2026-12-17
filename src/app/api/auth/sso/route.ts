import { NextResponse } from 'next/server';
import { sign } from 'jose';
import { SECRET_KEY } from '@/middleware';

const SECRET_KEY = new TextEncoder().encode(process.env.SSO_SECRET_KEY || 'nexa-default-secure-secret-key');

/**
 * Simulated SSO callback endpoint.
 * In a real implementation this would verify the SSO response (e.g., code exchange)
 * and extract the tenant identifier and role from the SSO provider.
 */
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const returnTo = searchParams.get('returnTo') ?? '/';

  // Simulate a successful SSO login by creating a JWT that contains tenant info.
  const tokenPayload = {
    tenantId: '1',          // placeholder tenant ID
    role: 'USER',           // could be 'SUPER_ADMIN' etc.
  };

  const token = await sign(tokenPayload, SECRET_KEY);

  const response = NextResponse.redirect(new URL(returnTo, request.url));
  response.cookies.set('nexa_sso_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 3600, // 1 hour
    path: '/',
  });

  return response;
}

export async function GET(request: Request) {
  return POST(request);
}