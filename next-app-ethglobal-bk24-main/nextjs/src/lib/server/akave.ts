const BUCKET_NAME = process.env.AKAVE_BUCKET || 'myBucket3';

export const isAkaveConfigured = () => Boolean(process.env.AKAVE_API_URL);

/** Stores a file through Akavelink and returns its IPFS URI. */
export async function uploadToAkave(file: Blob, filename: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file, filename);

  const url = `${process.env.AKAVE_API_URL?.replace(/\/+$/, '')}/buckets/${encodeURIComponent(BUCKET_NAME)}/files`;
  const response = await fetch(url, {
    method: 'POST',
    body: formData,
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Akave responded with ${response.status}`);

  const data = await response.json();
  if (typeof data?.ipfsUri !== 'string') throw new Error('Akave returned no ipfsUri');
  return data.ipfsUri;
}
