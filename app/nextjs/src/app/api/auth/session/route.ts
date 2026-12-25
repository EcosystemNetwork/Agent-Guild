// src/app/api/auth/session/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http, getAddress } from 'viem';
import { baseSepolia } from 'viem/chains';
import { generateSiweNonce, parseSiweMessage } from 'viem/siwe';
import { z } from 'zod';
import { clientIp, isRateLimited } from '@/lib/rate-limit';
import {
  cookieOptions,
  getAppHost,
  getSessionAddress,
  isAuthConfigured,
  isWalletAllowed,
  NONCE_COOKIE,
  NONCE_TTL_MS,
  seal,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  unseal,
} from '@/lib/server/session';

const signInSchema = z.object({
  message: z.string().max(2000),
  signature: z.string().regex(/^0x[0-9a-fA-F]+$/).max(20_000),
});

const fail = (error: string, status: number) =>
  NextResponse.json({ success: false, error }, { status });

/** The current session, plus a fresh nonce for signing in. */
export async function GET(request: NextRequest) {
  if (!isAuthConfigured(request)) return fail('Sign-in is not configured', 503);

  const nonce = generateSiweNonce();
  const response = NextResponse.json({
    success: true,
    address: getSessionAddress(request),
    nonce,
  });
  response.cookies.set(NONCE_COOKIE, seal('nonce', nonce, NONCE_TTL_MS), cookieOptions(NONCE_TTL_MS));
  return response;
}

/** Signs in with a wallet signature (EIP-4361). */
export async function POST(request: NextRequest) {
  if (!isAuthConfigured(request)) return fail('Sign-in is not configured', 503);
  if (isRateLimited(`sign-in:${clientIp(request)}`, 20)) {
    return fail('Too many sign-in attempts. Please wait a minute.', 429);
  }

  const parsed = signInSchema.safeParse(await request.json().catch(() => null));
  const nonce = unseal('nonce', request.cookies.get(NONCE_COOKIE)?.value);
  if (!parsed.success || !nonce) return fail('Sign-in expired. Please try again.', 400);

  const { message, signature } = parsed.data;
  const { address, chainId } = parseSiweMessage(message);
  if (!address || chainId !== baseSepolia.id) return fail('Invalid sign-in message', 400);

  try {
    // Handles regular wallets and smart-contract wallets (Coinbase Smart Wallet)
    const client = createPublicClient({ chain: baseSepolia, transport: http(process.env.RPC_URL) });
    const isValid = await client.verifySiweMessage({
      message,
      signature: signature as `0x${string}`,
      domain: getAppHost(request)!,
      nonce,
    });
    if (!isValid) return fail('Signature does not match this wallet', 401);
  } catch (error) {
    console.error('Sign-in failed:', error);
    return fail('Could not verify the signature', 502);
  }

  if (!isWalletAllowed(address)) return fail('This wallet does not have access', 403);

  const response = NextResponse.json({ success: true, address: getAddress(address) });
  response.cookies.set(
    SESSION_COOKIE,
    seal('session', getAddress(address), SESSION_TTL_MS),
    cookieOptions(SESSION_TTL_MS)
  );
  response.cookies.delete({ name: NONCE_COOKIE, path: '/api' });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete({ name: SESSION_COOKIE, path: '/api' });
  return response;
}
