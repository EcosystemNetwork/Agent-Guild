// src/app/api/nft/mint/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ethers } from 'ethers';
import { z } from 'zod';
import { RUNEREUM_NFT_ABI, RUNEREUM_NFT_ADDRESS } from '@/constants/contracts';
import { requireWallet } from '@/lib/server/session';

const TX_TIMEOUT_MS = 60_000;

const mintSchema = z.object({
  imageUri: z.string().startsWith('ipfs://').max(500),
  attributesUri: z.string().startsWith('ipfs://').max(500),
});

const mintsInFlight = new Set<string>();

const fail = (error: string, status: number, extra?: object) =>
  NextResponse.json({ success: false, error, ...extra }, { status });

export async function POST(request: NextRequest) {
  // Agents are only ever minted to the signed-in wallet
  const { address: recipient, error } = requireWallet(request, 'mint', 5);
  if (error) return error;

  const parsed = mintSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Missing or invalid parameters', 400);

  const { PRIVATE_KEY, RPC_URL } = process.env;
  if (!PRIVATE_KEY || !RPC_URL) return fail('Minting is not configured', 503);

  const { imageUri, attributesUri } = parsed.data;

  if (mintsInFlight.has(recipient)) return fail('A mint is already in progress', 409);
  mintsInFlight.add(recipient);

  // Set once the token exists, so a later failure is not reported as "nothing happened".
  let minted: { tokenId: string; mintTransactionHash: string } | undefined;

  try {
    const wallet = new ethers.Wallet(PRIVATE_KEY, new ethers.JsonRpcProvider(RPC_URL));
    const nftContract = new ethers.Contract(RUNEREUM_NFT_ADDRESS, RUNEREUM_NFT_ABI, wallet);

    if ((await nftContract.owner()) !== wallet.address) {
      console.error(`PRIVATE_KEY (${wallet.address}) does not own ${RUNEREUM_NFT_ADDRESS}`);
      return fail('Minting is not configured', 503);
    }

    // The server pays the gas, so limit each wallet to one agent
    if ((await nftContract.balanceOf(recipient)) > BigInt(0)) {
      return fail('This wallet already owns a Rune Agent', 409);
    }

    const mintTx = await nftContract.mint(recipient);
    const receipt: ethers.TransactionReceipt = await mintTx.wait(1, TX_TIMEOUT_MS);

    const transfer = receipt.logs
      .filter((log) => log.address.toLowerCase() === RUNEREUM_NFT_ADDRESS.toLowerCase())
      .map((log) => nftContract.interface.parseLog(log))
      .find((event) => event?.name === 'Transfer');
    if (!transfer) throw new Error(`No Transfer event in mint ${mintTx.hash}`);

    const tokenId: bigint = transfer.args[2];
    minted = { tokenId: tokenId.toString(), mintTransactionHash: mintTx.hash };

    // The contract stores the first URI as tokenURI, which wallets expect to be
    // the metadata JSON (it already links the image), not the image itself.
    const setUrisTx = await nftContract.setUris(tokenId, attributesUri, attributesUri);
    await setUrisTx.wait(1, TX_TIMEOUT_MS);

    return NextResponse.json({
      success: true,
      ...minted,
      transactionHash: setUrisTx.hash,
      imageUri,
      attributesUri,
    });
  } catch (error) {
    console.error('Error minting NFT:', error);
    return minted
      ? fail(`Agent #${minted.tokenId} was minted, but its metadata could not be saved`, 502, minted)
      : fail('Failed to mint NFT', 500);
  } finally {
    mintsInFlight.delete(recipient);
  }
}
