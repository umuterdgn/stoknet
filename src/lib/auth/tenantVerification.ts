import jwt from 'jsonwebtoken';

export interface SSOPayload {
  tenantId: string;
  email: string;
  subscriptionStatus: 'active' | 'expired' | 'suspended';
  iat: number;
  exp: number;
}

export function verifySSOToken(token: string): SSOPayload {
  const secret = process.env.SSO_SECRET_KEY;
  if (!secret) {
    throw new Error('CRITICAL: SSO_SECRET_KEY ortam değişkeni tanımlanmamış!');
  }
  try {
    const decoded = jwt.verify(token, secret) as SSOPayload;
    return decoded;
  } catch (error) {
    throw new Error('Geçersiz veya süresi dolmuş SSO token.');
  }
}

export function checkTenantSubscription(payload: SSOPayload): boolean {
  return payload.subscriptionStatus === 'active';
}
