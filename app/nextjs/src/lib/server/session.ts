import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { isRateLimited } from '@/lib/rate-limit';

export const SESSION_COOKIE = 'runereum_session';
export const NONCE_COOKIE = 'runereum_nonce';
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
export const NONCE_TTL_MS = 5 * 60 * 1000;

type Purpose = 'session' | 'nonce';

export const cookieOptions = (maxAgeMs: number) => ({
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/api',
  maxAge: maxAgeMs / 1000,
});

/** Null when sign-in is not configured, so callers fail closed. */
const getSecret = () => {
  const secret = process.env.SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
};

/**
 * The domain wallets sign for. In production it must be configured, because the
 * Host header can be chosen by the caller on some hosts.
 */
export const getAppHost = (request: NextRequest) =>
  process.env.APP_HOST ||
  (process.env.NODE_ENV === 'production' ? null : request.headers.get('host'));

export const isAuthConfigured = (request: NextRequest) =>
  Boolean(getSecret() && getAppHost(request) && process.env.ALLOWED_WALLETS?.trim());

/** ALLOWED_WALLETS is a comma-separated list, or * for any wallet. */
export const isWalletAllowed = (address: string) => {
  const allowed = (process.env.ALLOWED_WALLETS ?? '')
    .split(',')
    .map((entry) => entry.trim().toLowerCase());
  return allowed.includes('*') || allowed.includes(address.toLowerCase());
};

const mac = (secret: string, payload: string) =>
  createHmac('sha256', secret).update(payload).digest('base64url');

/** Values must not contain dots; addresses and nonces never do. */
export const seal = (purpose: Purpose, value: string, ttlMs: number) => {
  const secret = getSecret();
  if (!secret) throw new Error('SESSION_SECRET is not configured');
  const payload = `${purpose}.${value}.${Date.now() + ttlMs}`;
  return `${payload}.${mac(secret, payload)}`;
};

export const unseal = (purpose: Purpose, token: string | undefined) => {
  const secret = getSecret();
  const parts = token?.split('.');
  if (!secret || parts?.length !== 4 || parts[0] !== purpose) return null;

  const expected = Buffer.from(mac(secret, parts.slice(0, 3).join('.')));
  const actual = Buffer.from(parts[3]);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  return Number(parts[2]) > Date.now() ? parts[1] : null;
};

/** The signed-in wallet, or null. Rechecks the allowlist so removals apply at once. */
export const getSessionAddress = (request: NextRequest) => {
  const address = unseal('session', request.cookies.get(SESSION_COOKIE)?.value);
  return address && isWalletAllowed(address) ? (address as `0x${string}`) : null;
};

/** Returns the signed-in wallet, or the error response to send. */
export const requireWallet = (
  request: NextRequest,
  scope: string,
  limitPerMinute: number
): { address: `0x${string}`; error?: undefined } | { address?: undefined; error: NextResponse } => {
  const reject = (error: string, status: number) => ({
    error: NextResponse.json({ success: false, error }, { status }),
  });

  if (!isAuthConfigured(request)) return reject('Sign-in is not configured', 503);
  const address = getSessionAddress(request);
  if (!address) return reject('Please sign in with your wallet', 401);
  if (isRateLimited(`${scope}:${address}`, limitPerMinute)) {
    return reject('Too many requests. Please wait a minute.', 429);
  }
  return { address };
};
