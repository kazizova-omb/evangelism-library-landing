// GET /api/archive-stats: download statistics of the GC Evangelism archive for the team.
// Protected with a password (browser sign-in box; any user name, password = the STATS_KEY secret).
// ?format=csv gives the raw rows (day, file, country, count) for a spreadsheet.
import { ARCHIVE } from '../../src/lib/archive.ts';

interface Env { STATS?: D1Database; STATS_KEY?: string }
type Row = { day: string; file: string; country: string; count: number };

const titles = new Map<string, string>(ARCHIVE.flatMap((i) => i.files.map((f) => [`${i.lang}/${f}`, `${i.title} (${f.split('.').pop()!.toUpperCase()})`] as const)));
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function authorized(request: Request, key: string) {
  const h = request.headers.get('Authorization') ?? '';
  if (!h.startsWith('Basic ')) return false;
  try { return atob(h.slice(6)).split(':').slice(1).join(':') === key; } catch { return false; }
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.STATS_KEY || !authorized(request, env.STATS_KEY)) {
    return new Response('Sign in to see the archive statistics.', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Archive statistics"' } });
  }
  if (!env.STATS) return new Response('The statistics database is not connected.', { status: 503 });

  const { results } = await env.STATS.prepare('SELECT day, file, country, count FROM archive_downloads ORDER BY day DESC, file').all<Row>();
  const rows = results ?? [];

  if (new URL(request.url).searchParams.get('format') === 'csv') {
    const csv = ['day,file,title,country,count', ...rows.map((r) => [r.day, r.file, `"${(titles.get(r.file) ?? r.file).replace(/"/g, '""')}"`, r.country, r.count].join(','))].join('\n');
    return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="archive-downloads.csv"', 'Cache-Control': 'no-store' } });
  }

  const sum = (key: (r: Row) => string) => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(key(r), (m.get(key(r)) ?? 0) + r.count);
    return [...m].sort((a, b) => b[1] - a[1]);
  };
  const total = rows.reduce((n, r) => n + r.count, 0);
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const table = (head: string, data: [string, number][]) =>
    `<h2>${head}</h2><table><tbody>${data.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join('') || '<tr><td>No downloads yet</td><td></td></tr>'}</tbody></table>`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Archive downloads</title><style>
body{font:15px/1.5 system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 16px;color:#1F2160;background:#F5F3EE}
h1{font-size:26px;margin:0 0 4px}h2{font-size:15px;text-transform:uppercase;letter-spacing:.1em;margin:32px 0 8px;color:#0A7383}
table{width:100%;border-collapse:collapse;background:#fff}td{padding:8px 12px;border-bottom:1px solid #e3e1dc}td:last-child{text-align:right;font-weight:700;width:90px}
p{color:#5E607F}a{color:#0A7383}</style></head><body>
<h1>GC Evangelism archive: downloads</h1>
<p>${total} downloads in total. Counted once per file and visitor request; bots are not counted. <a href="?format=csv">Download as CSV</a></p>
${table('By file', sum((r) => titles.get(r.file) ?? r.file))}
${table('Last 30 days, by day', sum((r) => r.day).filter(([d]) => d >= since).sort((a, b) => (a[0] < b[0] ? 1 : -1)))}
${table('By country', sum((r) => r.country))}
</body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
};
