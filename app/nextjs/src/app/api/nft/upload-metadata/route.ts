// src/app/api/nft/upload-metadata/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isAkaveConfigured, uploadToAkave } from '@/lib/server/akave';
import { requireWallet } from '@/lib/server/session';

const metadataSchema = z.object({
  emotions: z.array(z.object({ name: z.string().max(100), value: z.number() })).max(20),
  imageUri: z.string().startsWith('ipfs://').max(500),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
});

const fail = (error: string, status: number) =>
  NextResponse.json({ success: false, error }, { status });

export async function POST(request: NextRequest) {
  const { error } = requireWallet(request, 'upload-metadata', 10);
  if (error) return error;
  if (!isAkaveConfigured()) return fail('Storage is not configured', 503);

  const parsed = metadataSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Invalid metadata', 400);
  const { name, description, imageUri, emotions } = parsed.data;

  const metadata = {
    name,
    description: description || 'Emotion NFT',
    image: imageUri,
    // Marketplaces read trait_type and value
    attributes: emotions.map((emotion) => ({ trait_type: emotion.name, value: emotion.value })),
  };

  try {
    const attributesUri = await uploadToAkave(
      new Blob([JSON.stringify(metadata)], { type: 'application/json' }),
      `rune-agent-${crypto.randomUUID()}.json`
    );
    return NextResponse.json({ success: true, attributesUri });
  } catch (error) {
    console.error('Error uploading metadata:', error);
    return fail('Failed to upload metadata', 502);
  }
}
