// GET /dl/<lang>/<file>: counts one download of an archive file, then serves it from public/archive/.
// Only files listed in src/lib/archive.ts are served. Counts one row per day, file and country in D1
// (binding STATS); no personal data is stored. Bots and partial (range) requests are not counted, so a PDF
// viewer fetching a file in pieces counts once. If the database is missing, the file is still served.
import { ARCHIVE_PATHS } from '../../src/lib/archive.ts';

interface Env { ASSETS: Fetcher; STATS?: D1Database }

const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|headless/i;

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params, waitUntil }) => {
  const parts = Array.isArray(params.path) ? params.path : [params.path];
  const path = parts.map((p) => decodeURIComponent(String(p))).join('/');
  if (!ARCHIVE_PATHS.includes(path)) return new Response('Not found', { status: 404 });

  const url = new URL(request.url);
  const asset = await env.ASSETS.fetch(new Request(new URL(`/archive/${path}`, url.origin), request));
  if (!asset.ok && asset.status !== 206) return asset;

  const range = request.headers.get('Range');
  const firstPiece = !range || /^bytes=0-/.test(range);
  const ua = request.headers.get('User-Agent') ?? '';
  if (env.STATS && firstPiece && !BOTS.test(ua)) {
    const day = new Date().toISOString().slice(0, 10);
    const country = (request as Request & { cf?: { country?: string } }).cf?.country ?? 'XX';
    waitUntil(
      env.STATS.prepare(
        'INSERT INTO archive_downloads (day, file, country, count) VALUES (?1, ?2, ?3, 1) ' +
          'ON CONFLICT (day, file, country) DO UPDATE SET count = count + 1',
      ).bind(day, path, country).run().catch(() => {}),
    );
  }

  const res = new Response(asset.body, asset);
  res.headers.set('Content-Disposition', `attachment; filename="${path.split('/').pop()}"`);
  res.headers.set('Cache-Control', 'no-store'); // every download reaches the counter
  res.headers.set('X-Robots-Tag', 'noindex');
  return res;
};
