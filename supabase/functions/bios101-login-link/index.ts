// BIOS101 Labs: email a sign-in link to a student on the class list.
// POST { email } -> always { ok: true } plus a message, so the page never reveals who is on the list.
// Needs one secret: RESEND_API_KEY (Resend team uwpbios202, domain bios101.selassiefest.com).
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITE = 'https://uwpbios202-debug.github.io/101Labs';
const FROM = 'BIOS101 Labs <labs@bios101.selassiefest.com>';
const ALLOWED_ORIGINS = ['https://uwpbios202-debug.github.io', 'http://localhost:8101'];
const MAX_LINKS_PER_HOUR = 5;

function cors(origin: string | null) {
  const allow = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Vary': 'Origin',
  };
}

function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors(origin), 'Content-Type': 'application/json' } });
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin');
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origin) });
  if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405, origin);

  let email = '';
  let returnTo = '';
  try {
    const body = await req.json();
    email = String(body?.email ?? '').trim().toLowerCase();
    returnTo = String(body?.returnTo ?? '');
  } catch {
    return json({ ok: false, error: 'Bad request' }, 400, origin);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return json({ ok: false, error: 'Please type a full email address.' }, 400, origin);
  }
  // Only pages on our own site may be returned to after sign-in.
  if (!returnTo.startsWith(SITE + '/') && !returnTo.startsWith('http://localhost:8101/101Labs/')) returnTo = '';

  const generic = { ok: true, message: `If ${email} is on the BIOS101 class list, a sign-in link is on its way (use the school email from Canvas). Check your inbox (and junk folder). Nothing after 5 tries? Wait an hour, then ask again.` };

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  // Asked before the class list, so the answer is the same for every email.
  const { data: alive } = await db.rpc('bios101_sessions_alive');
  if (alive === false) return json({ ok: false, error: 'BIOS101 sign-in is closed for this term.' }, 403, origin);

  const { data: student, error: sErr } = await db.from('bios101_students').select('email, display_name').eq('email', email).maybeSingle();
  if (sErr) return json({ ok: false, error: 'Could not check the class list. Try again in a minute.' }, 500, origin);
  if (!student) return json(generic, 200, origin);

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await db.from('bios101_login_links').select('id', { count: 'exact', head: true })
    .eq('email', email).eq('status', 'pending').gte('created_at', since);
  if ((count ?? 0) >= MAX_LINKS_PER_HOUR) return json(generic, 200, origin);

  const { data: link, error: lErr } = await db.from('bios101_login_links').insert({ email }).select('id').single();
  if (lErr || !link) return json({ ok: false, error: 'Could not create a sign-in link. Try again in a minute.' }, 500, origin);

  let verifyUrl = `${SITE}/account/verify.html?token=${encodeURIComponent(link.id)}`;
  if (origin === 'http://localhost:8101') verifyUrl = `http://localhost:8101/101Labs/account/verify.html?token=${encodeURIComponent(link.id)}`;
  if (returnTo) verifyUrl += `&next=${encodeURIComponent(returnTo)}`;

  const signInUrl = `${verifyUrl.split('/verify.html')[0]}/index.html`;

  const name = escapeHtml(student.display_name || 'there');
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;max-width:520px;margin:auto;color:#212721">
      <div style="background:#016836;border-bottom:3px solid #FFD100;padding:14px 18px;color:#fff;font-weight:700;font-size:18px">BIOS101 Labs</div>
      <div style="padding:18px">
        <p>Hi ${name},</p>
        <p>Click the button to sign in to BIOS101 Labs. Your practice progress is saved to your account, so you can pick up on any device.</p>
        <p style="margin:24px 0"><a href="${verifyUrl}" style="background:#016836;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;display:inline-block">Sign in to BIOS101 Labs</a></p>
        <p style="margin:0 0 6px"><b>Button not working?</b> Copy this code. On the sign-in page, open &ldquo;Use the code&rdquo; and paste it:</p>
        <p style="margin:0 0 6px;padding:10px 12px;border:1px solid #016836;border-radius:6px;background:#f3f8f4;font-family:Consolas,Menlo,monospace;font-size:15px;word-break:break-all;-webkit-user-select:all;user-select:all">${link.id}</p>
        <p style="margin:0 0 18px"><a href="${signInUrl}" style="color:#016836">Open the sign-in page</a></p>
        <p style="font-size:13px;color:#555">Do not share the code or this email. They open your account. The button and the code work for 30 minutes. After you sign in, you stay signed in on that device until the end of the term. On another device, ask for a new link.</p>
        <p style="font-size:13px;color:#555">Did not ask for this? You can ignore this email.</p>
      </div>
    </div>`;
  const text = `Hi ${student.display_name || 'there'},\n\nSign in to BIOS101 Labs (works for 30 minutes):\n${verifyUrl}\n\nLink not working? Copy this code:\n${link.id}\nPaste it on the sign-in page, under "Use the code":\n${signInUrl}\n\nDo not share the code or this email. They open your account.\n\nYou stay signed in on that device until the end of the term. On another device, ask for a new link.\n\nDid not ask for this? You can ignore this email.`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [email], subject: 'Your BIOS101 Labs sign-in link', html, text }),
  });
  if (!res.ok) {
    console.error('resend failed', res.status, await res.text());
    await db.from('bios101_login_links').delete().eq('id', link.id);
    return json({ ok: false, error: 'The email could not be sent. Try again in a few minutes.' }, 502, origin);
  }
  return json(generic, 200, origin);
});
