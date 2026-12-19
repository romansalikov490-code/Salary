import { randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ChromeBlockDefinition } from '@/lib/model';

export const runtime = 'nodejs';
const dataDirectory = path.join(process.cwd(), 'data');
const dataFile = path.join(dataDirectory, 'chrome-blocks.json');
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
};

async function readBlocks(): Promise<ChromeBlockDefinition[]> {
  try {
    return JSON.parse(await readFile(dataFile, 'utf8')) as ChromeBlockDefinition[];
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return [];
    throw error;
  }
}

function cleanMarkup(markup: string) {
  return markup
    .replace(/<\s*(script|iframe|object|embed|form|input|button)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|form|input|button)\b[^>]*\/?>/gi, '')
    .replace(/<\s*link\b[^>]*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, '$1="#"')
    .replace(/\s+(src|srcset)\s*=\s*(["'])\s*(?:https?:)?\/\/[^"']*\2/gi, '')
    .replace(/\s+style\s*=\s*(["'])(.*?)\1/gi, (_match, quote: string, value: string) => {
      const safeStyle = value.replace(/expression\s*\([^)]*\)/gi, '').replace(/url\(\s*(['"]?)(?:(?:https?:)?\/\/|file:)[^)]*\)/gi, 'none');
      return safeStyle ? ` style=${quote}${safeStyle}${quote}` : '';
    })
    .slice(0, 200_000);
}

function authorized(request: Request) {
  const expected = process.env.BLOCKS_API_TOKEN;
  if (!expected || expected === 'replace-with-a-long-random-token') return false;
  const provided = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const expectedBytes = Buffer.from(expected);
  const providedBytes = Buffer.from(provided);
  return expectedBytes.length === providedBytes.length && timingSafeEqual(expectedBytes, providedBytes);
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function GET() {
  const blocks = await readBlocks();
  return Response.json({ blocks }, { headers: corsHeaders });
}

export async function POST(request: Request) {
  if (!process.env.BLOCKS_API_TOKEN || process.env.BLOCKS_API_TOKEN === 'replace-with-a-long-random-token') {
    return Response.json({ error: 'Set a private BLOCKS_API_TOKEN in .env before using this endpoint.' }, { status: 503, headers: corsHeaders });
  }
  if (!authorized(request)) return Response.json({ error: 'Invalid bearer token.' }, { status: 401, headers: corsHeaders });

  let payload: unknown;
  try {
    const rawBody = await request.text();
    if (rawBody.length > 350_000) return Response.json({ error: 'Request body exceeds 350 KB.' }, { status: 413, headers: corsHeaders });
    payload = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: 'Expected a JSON request body.' }, { status: 400, headers: corsHeaders });
  }

  if (!payload || typeof payload !== 'object') return Response.json({ error: 'Expected an object with name, html and optional css fields.' }, { status: 400, headers: corsHeaders });
  const value = payload as Record<string, unknown>;
  if (typeof value.name !== 'string' || !value.name.trim() || value.name.length > 80 || typeof value.html !== 'string' || !value.html.trim() || value.html.length > 200_000 || (value.css !== undefined && (typeof value.css !== 'string' || value.css.length > 100_000))) {
    return Response.json({ error: 'name (1–80 chars), html (1–200000 chars), and css (up to 100000 chars) are required.' }, { status: 400, headers: corsHeaders });
  }

  const block: ChromeBlockDefinition = {
    id: randomUUID(), name: value.name.trim(), html: cleanMarkup(value.html),
    css: typeof value.css === 'string' ? value.css.replace(/@import\s+[^;]+;?/gi, '').replace(/expression\s*\(/gi, '').replace(/url\(\s*(['"]?)(?:(?:https?:)?\/\/|file:)[^)]*\)/gi, 'none').replace(/<\/style/gi, '').slice(0, 100_000) : '',
    createdAt: new Date().toISOString(),
  };
  await mkdir(dataDirectory, { recursive: true });
  const blocks = await readBlocks();
  blocks.unshift(block);
  await writeFile(dataFile, JSON.stringify(blocks.slice(0, 100), null, 2), 'utf8');
  return Response.json({ ok: true, block }, { status: 201, headers: corsHeaders });
}
