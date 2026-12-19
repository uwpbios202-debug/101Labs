// BIOS101 Labs: the class report, emailed to instructors only. Never called from a web page.
// POST with the header x-report-secret. Body:
//   {}                                   -> each instructor who turned the report on (instructor/study.html)
//   {"test_to":"someone@example.edu"}    -> that one address only, and only if it is on the instructor list
// Student names are in the email; student email addresses are not.
// Secrets: BIOS101_REPORT_SECRET (pick a long random one) and RESEND_API_KEY. Supabase provides the other two.
// The header is the only lock, so deploy with --no-verify-jwt. Needs supabase/bios101-study.sql.
// To send it weekly, schedule a net.http_post with pg_cron and read the secret from Vault (as BIOS102 does).
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITE = 'https://uwpbios202-debug.github.io/101Labs';
const FROM = 'BIOS101 Labs <labs@bios101.selassiefest.com>';

type Student = { name: string; section: string | null; week: number; week_ok: number; all: number; last_at: string | null };
type Exam = { title: string; closes_at: string; scores: { name: string; score: number; total: number }[] };
type Slot = { starts_at: string; place: string; status: string; names: string[] };
type Data = { recipients: string[]; instructors: string[]; students: Student[]; exams: Exam[]; study: Slot[] };

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function esc(s: unknown) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

function when(t: string | Date, time = true) {
  return new Date(t).toLocaleString('en-US', {
    timeZone: 'America/Chicago', weekday: 'short', month: 'short', day: 'numeric', ...(time ? { hour: 'numeric', minute: '2-digit' } as const : {}),
  });
}

// Same time whether the first or the last letter is wrong.
async function sameSecret(a: string, b: string) {
  const hash = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = [await hash(a), await hash(b)];
  return x.reduce((diff, v, i) => diff | (v ^ y[i]), 0) === 0;
}

function reportHtml(d: Data) {
  const td = 'padding:5px 8px;border-bottom:1px solid #e3e3e3;text-align:left';
  const table = (head: string[], rows: string[][]) => `<table style="border-collapse:collapse;font-size:14px;margin:4px 0 14px"><tr>${
    head.map((h) => `<th style="${td};color:#016836">${h}</th>`).join('')}</tr>${
    rows.map((r) => `<tr>${r.map((c) => `<td style="${td}">${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const h = (t: string) => `<h2 style="font-size:16px;margin:14px 0 2px;color:#016836">${t}</h2>`;
  const active = d.students.filter((s) => s.week > 0), quiet = d.students.filter((s) => s.week === 0);

  return `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:640px;margin:auto;color:#212721">
    <div style="background:#016836;border-bottom:3px solid #FFD100;padding:12px 16px;color:#fff;font-weight:700;font-size:18px">BIOS101 class report</div>
    <div style="padding:14px 16px">
      <p style="margin:0"><b>${active.length} of ${d.students.length}</b> students practiced in the last 7 days.</p>
      ${active.length ? h('Practiced this week') + table(['Student', 'Section', 'Problems', 'Right'], active.map((s) =>
        [esc(s.name), esc(s.section), String(s.week), `${Math.round(100 * s.week_ok / s.week)}%`])) : ''}
      ${quiet.length ? h('No practice this week') + table(['Student', 'Section', 'Last time'], quiet.map((s) =>
        [esc(s.name), esc(s.section), s.last_at ? when(s.last_at, false) : 'Not yet'])) : ''}
      ${d.exams.map((e) => h(`${esc(e.title)} (mock exam, practice only)`) + (e.scores.length
        ? table(['Student', 'Score'], e.scores.map((s) => [esc(s.name), `${s.score} of ${s.total}`])) : '<p style="margin:0">Nobody has handed it in yet.</p>')).join('')}
      ${d.study.length ? h('Study sessions coming up') + table(['When (Central)', 'Place', 'Status', 'Can come'], d.study.map((s) =>
        [when(s.starts_at), esc(s.place), s.status === 'confirmed' ? 'Confirmed' : '<b>Please confirm</b>', esc(s.names.join(', ')) || 'Nobody yet'])) : ''}
      <p style="font-size:13px;color:#555">Student names are private. Please do not forward this.<br>
      Stop these emails: <a href="${SITE}/instructor/study.html">instructor study page</a>, "Stop my report".</p>
    </div></div>`;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405);
  const secret = Deno.env.get('BIOS101_REPORT_SECRET');
  if (!secret || !(await sameSecret(req.headers.get('x-report-secret') ?? '', secret))) return json({ ok: false, error: 'Not allowed' }, 401);

  // A body that cannot be read stops here, so a broken test never goes to everyone.
  let testTo: string | null = null;
  try {
    const text = await req.text();
    const body = text ? JSON.parse(text) : {};
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some((k) => k !== 'test_to')) throw new Error();
    if ('test_to' in body) {
      if (typeof body.test_to !== 'string' || !body.test_to.trim()) throw new Error();
      testTo = body.test_to.trim().toLowerCase();
    }
  } catch {
    return json({ ok: false, error: 'Send {} or {"test_to":"an instructor address"}' }, 400);
  }

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data, error } = await db.rpc('bios101_report_data');
  if (error || !data) {
    console.error('report data failed', error?.message);
    return json({ ok: false, error: 'Could not read the report data' }, 500);
  }
  const d = data as Data;
  if (testTo && !d.instructors.includes(testTo)) return json({ ok: false, error: 'That address is not an instructor' }, 403);
  const to = testTo ? [testTo] : d.recipients.filter((r) => d.instructors.includes(r));
  if (!to.length) return json({ ok: true, sent: 0, note: 'No instructor has turned the report on' });

  const subject = `${testTo ? '[Test] ' : ''}BIOS101 class report, ${when(new Date(), false)}`;
  const html = reportHtml(d);
  let sent = 0;
  for (const [i, address] of to.entries()) {
    if (i) await new Promise((r) => setTimeout(r, 600)); // stay under the email service's limit
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: FROM, to: [address], subject, html }),
      });
      if (res.ok) sent++;
      else console.error('resend failed', res.status);
    } catch {
      console.error('resend could not be reached');
    }
  }
  return json({ ok: sent === to.length, sent, failed: to.length - sent }, sent === to.length ? 200 : 502);
});
