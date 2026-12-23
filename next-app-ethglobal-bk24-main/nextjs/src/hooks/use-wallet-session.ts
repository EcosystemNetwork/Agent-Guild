"use client";

import { useCallback } from 'react';
import { createSiweMessage } from 'viem/siwe';
import { baseSepolia } from 'viem/chains';
import { useAccount, useSignMessage } from 'wagmi';

const readJson = async (response: Response) => {
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) throw new Error(data?.error || 'Sign-in failed');
  return data;
};

/** Returns a function that signs the connected wallet in, prompting only when needed. */
export function useWalletSession() {
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();

  return useCallback(async () => {
    if (!address) throw new Error('Please connect your wallet first');

    const session = await readJson(await fetch('/api/auth/session', { cache: 'no-store' }));
    if (session.address?.toLowerCase() === address.toLowerCase()) return;

    const message = createSiweMessage({
      address,
      chainId: baseSepolia.id,
      domain: window.location.host,
      nonce: session.nonce,
      statement: 'Sign in to Runereum.',
      uri: window.location.origin,
      version: '1',
    });
    const signature = await signMessageAsync({ message });
    await readJson(
      await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, signature }),
      })
    );
  }, [address, signMessageAsync]);
}
