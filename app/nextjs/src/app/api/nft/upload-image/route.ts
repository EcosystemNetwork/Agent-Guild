// src/app/api/nft/upload-image/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { isAkaveConfigured, uploadToAkave } from '@/lib/server/akave';
import { requireWallet } from '@/lib/server/session';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
// Raster formats only: SVG can carry scripts
const EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const fail = (error: string, status: number) =>
  NextResponse.json({ success: false, error }, { status });

export async function POST(request: NextRequest) {
  const { error } = requireWallet(request, 'upload-image', 10);
  if (error) return error;
  if (!isAkaveConfigured()) return fail('Storage is not configured', 503);

  // Refuse oversized bodies before reading them (with room for form overhead)
  const contentLength = Number(request.headers.get('content-length'));
  if (!contentLength || contentLength > MAX_FILE_BYTES + 10_000) {
    return fail('File must be an image up to 10 MB', 413);
  }

  const file = (await request.formData().catch(() => null))?.get('file');
  if (!(file instanceof File)) return fail('No file provided', 400);

  const extension = EXTENSIONS[file.type];
  if (!extension || file.size > MAX_FILE_BYTES) {
    return fail('File must be a PNG, JPEG, WebP or GIF up to 10 MB', 400);
  }

  try {
    const imageUri = await uploadToAkave(file, `rune-agent-${crypto.randomUUID()}.${extension}`);
    return NextResponse.json({ success: true, imageUri });
  } catch (error) {
    console.error('Error uploading image:', error);
    return fail('Failed to upload image', 502);
  }
}
