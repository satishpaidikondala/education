import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { resolveApiSession } from '@/lib/supabase/api-auth';

const ALLOWED_AUDIO_MIME_TYPES = new Set(['audio/webm', 'audio/mp4', 'audio/m4a']);

const presignSchema = z.object({
  promptId: z.string().min(1),
  contentType: z
    .string()
    .default('audio/webm')
    .transform((val) => val.split(';')[0]?.trim().toLowerCase() ?? 'audio/webm')
    .refine((val) => ALLOWED_AUDIO_MIME_TYPES.has(val), {
      message: 'Only audio/webm and audio/mp4 recordings are allowed.',
    }),
});

function createR2PresignedPutUrl(params: {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  objectKey: string;
  expiresSec?: number;
}): string {
  const expiresSec = params.expiresSec ?? 300;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const host = `${params.accountId}.r2.cloudflarestorage.com`;
  const credentialScope = `${dateStamp}/auto/s3/aws4_request`;
  const canonicalUri = `/${params.bucket}/${params.objectKey}`;

  const queryParams = new URLSearchParams({
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${params.accessKeyId}/${credentialScope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expiresSec),
    'X-Amz-SignedHeaders': 'host',
  });
  queryParams.sort();
  const canonicalQuery = queryParams.toString();

  const canonicalRequest = [
    'PUT',
    canonicalUri,
    canonicalQuery,
    `host:${host}\n`,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const requestHash = crypto
    .createHash('sha256')
    .update(canonicalRequest)
    .digest('hex');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    requestHash,
  ].join('\n');

  const hmac = (key: Buffer | string, data: string) =>
    crypto.createHmac('sha256', key).update(data).digest();

  const kDate = hmac(`AWS4${params.secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, 'auto');
  const kService = hmac(kRegion, 's3');
  const kSigning = hmac(kService, 'aws4_request');
  const signature = hmac(kSigning, stringToSign).toString('hex');

  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = presignSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid upload request.' }, { status: 400 });
  }

  const attemptId = crypto.randomUUID();
  const owner = ctx.mode === 'supabase' ? ctx.userId : 'demo-student';
  const ext = parsed.data.contentType.includes('mp4') ? 'm4a' : 'webm';
  const objectKey = `comm-student-recordings/${owner}/${attemptId}.${ext}`;

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    return NextResponse.json({
      mode: 'demo_local',
      attemptId,
      objectKey,
      uploadUrl: null,
      audioUrl: `local://recordings/${attemptId}.${ext}`,
    });
  }

  const uploadUrl = createR2PresignedPutUrl({
    accountId,
    accessKeyId,
    secretAccessKey,
    bucket,
    objectKey,
  });

  return NextResponse.json({
    mode: 'r2',
    attemptId,
    objectKey,
    uploadUrl,
    audioUrl: `r2://${bucket}/${objectKey}`,
  });
}
