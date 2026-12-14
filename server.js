'use strict';
/**
 * Master Docent — a museum guide you text.
 * Linq Partner API v3 (docs.linqapp.com), zero dependencies, Node >= 18.
 *
 * Env:
 *   LINQ_API_KEY        Bearer token from Linq dashboard (required to send)
 *   LINQ_FROM           Your Linq number, E.164 (default +15550100000)
 *   LINQ_WEBHOOK_SECRET whsec_... signing secret from webhook subscription (optional but recommended)
 *   DRY_RUN=1           Don't call Linq; log + echo the would-be reply (local testing)
 *   LLM_API_KEY         Optional: OpenAI-compatible key for free-form answers
 *   LLM_BASE_URL        Optional: default https://api.openai.com/v1
 *   LLM_MODEL           Optional: default gpt-4o-mini
 *   PORT                default 3000
 */
const http = require('node:http');
const crypto = require('node:crypto');
const { ruleReply, findEntry, detectLang, ENTRIES } = require('./knowledge');

const LINQ_API_BASE = 'https://api.linqapp.com/api/partner/v3';
const LINQ_API_KEY = process.env.LINQ_API_KEY || '';
const LINQ_FROM = process.env.LINQ_FROM || '+15550100000';
const WEBHOOK_SECRET = process.env.LINQ_WEBHOOK_SECRET || '';
const DRY_RUN = process.env.DRY_RUN === '1' || !LINQ_API_KEY;
const PORT = Number(process.env.PORT || 3000);

const seenEvents = new Set(); // event_id dedupe (at-least-once delivery)
const optedOut = new Set(); // sender handles that sent an opt-out keyword
const OPT_OUT = new Set(['STOP', 'UNSUBSCRIBE', 'OPTOUT', 'CANCEL', 'END', 'QUIT']);

// ---------- Standard Webhooks signature verification ----------
// Docs: signed content = "{webhook-id}.{webhook-timestamp}.{rawBody}",
// key = base64-decode(secret without whsec_ prefix), HMAC-SHA256, base64,
// compare against each "v1,..." entry in webhook-signature; reject >5 min old.
function verifySignature(rawBody, headers) {
  if (!WEBHOOK_SECRET) return true; // not configured yet (dev); set it in production
  const id = headers['webhook-id'];
  const ts = headers['webhook-timestamp'];
  const sig = headers['webhook-signature'];
  if (!id || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const key = Buffer.from(WEBHOOK_SECRET.replace(/^whsec_/, ''), 'base64');
  const expected = crypto
    .createHmac('sha256', key)
    .update(`${id}.${ts}.${rawBody}`)
    .digest('base64');
  return sig.split(' ').some((s) => {
    if (!s.startsWith('v1,')) return false;
    try {
      return crypto.timingSafeEqual(Buffer.from(expected, 'base64'), Buffer.from(s.slice(3), 'base64'));
    } catch {
      return false;
    }
  });
}

// ---------- Extract inbound message from either payload version ----------
// 2026-02-03: data.chat.id, data.sender_handle.handle/is_me, data.parts[], data.direction
// 2025-01-01: data.chat_id, data.from, data.is_from_me, data.message.parts[]
function extractInbound(event) {
  const d = event.data || {};
  const parts = d.parts || (d.message && d.message.parts) || [];
  const text = parts.filter((p) => p.type === 'text').map((p) => p.value || '').join('\n').trim();
  return {
    chatId: (d.chat && d.chat.id) || d.chat_id || null,
    sender: (d.sender_handle && d.sender_handle.handle) || d.from || null,
    isMe: Boolean(
      (d.sender_handle && d.sender_handle.is_me) || d.is_from_me || d.direction === 'outbound'
    ),
    text,
  };
}

// ---------- Optional LLM (OpenAI-compatible), falls back to rules ----------
async function llmReply(userText) {
  const key = process.env.LLM_API_KEY;
  if (!key) return null;
  const entry = findEntry(userText);
  const lang = detectLang(userText);
  const system =
    'You are a master museum docent in Xi\'an, China: warm, vivid, precise, ' +
    'telling the story behind exhibits in 120-180 words, ending with a follow-up suggestion. ' +
    (lang === 'zh' ? 'Reply in Simplified Chinese.' : 'Reply in English.') +
    (entry ? `\nGround truth about this exhibit (do not contradict): ${lang === 'zh' ? entry.zh : entry.en}` : '');
  try {
    const res = await fetch(`${process.env.LLM_BASE_URL || 'https://api.openai.com/v1'}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.LLM_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userText },
        ],
        max_tokens: 500,
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json.choices && json.choices[0] && json.choices[0].message.content) || null;
  } catch {
    return null;
  }
}

async function generateReply(userText) {
  return (await llmReply(userText)) || ruleReply(userText);
}

// ---------- Send via Linq ----------
async function linqPost(path, body) {
  const res = await fetch(`${LINQ_API_BASE}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${LINQ_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* keep raw */ }
  return { status: res.status, json, text };
}

async function sendReply(chatId, sender, replyText) {
  if (DRY_RUN) {
    console.log(`[dry-run] would send to chat=${chatId} sender=${sender}:\n${replyText}`);
    return { dryRun: true };
  }
  const parts = [{ type: 'text', value: replyText }];
  if (chatId) {
    // Quickstart shape for follow-up in an existing chat: { parts: [...] }
    let r = await linqPost(`/chats/${encodeURIComponent(chatId)}/messages`, { parts });
    if (r.status >= 400) {
      // Some integrations wrap parts in a message object; retry once with that shape.
      r = await linqPost(`/chats/${encodeURIComponent(chatId)}/messages`, { message: { parts } });
    }
    if (r.status >= 400) throw new Error(`Linq send failed ${r.status}: ${r.text.slice(0, 300)}`);
    return r.json;
  }
  // No chat id: let Linq resolve the chat from the recipient.
  const r = await linqPost('/messages', { to: [sender], message: { parts } });
  if (r.status >= 400) throw new Error(`Linq send failed ${r.status}: ${r.text.slice(0, 300)}`);
  return r.json;
}

// ---------- HTTP ----------
function landingHtml() {
  const items = ENTRIES.map((e) => `<li>${e.nameZh} · ${e.nameEn}</li>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Master Docent — Text a Museum Guide</title>
<style>body{font-family:Georgia,serif;max-width:640px;margin:40px auto;padding:0 20px;line-height:1.6;color:#222}
h1{font-size:2rem} .num{font-size:1.4rem;font-weight:bold} li{margin:4px 0}</style></head>
<body><h1>🏛️ Master Docent</h1>
<p><em>Text a master museum docent: ask about any exhibit or heritage site and get a guided story back by text.</em></p>
<p>A veteran docent's knowledge, voice and storytelling craft — distilled into a number you can text.
No app, no wearable, no queue for a guide: just send a message.</p>
<p>Try it: text <span class="num">${LINQ_FROM}</span> with an exhibit name, in Chinese or English.</p>
<h2>Ask me about</h2><ul>${items}</ul>
<p>Built for Merry Shipmas · Linq "One Text Away" track. Inbound-first: you text first, the docent replies in the same thread.</p>
</body></html>`;
}

async function handleWebhook(rawBody, headers) {
  if (!verifySignature(rawBody, headers)) return { status: 401, body: { error: 'bad signature' } };
  let event;
  try { event = JSON.parse(rawBody); } catch { return { status: 400, body: { error: 'bad json' } }; }

  if (event.event_id) {
    if (seenEvents.has(event.event_id)) return { status: 200, body: { ok: true, deduped: true } };
    seenEvents.add(event.event_id);
    if (seenEvents.size > 5000) seenEvents.clear();
  }
  if (event.event_type !== 'message.received') {
    return { status: 200, body: { ok: true, ignored: event.event_type } };
  }
  const { chatId, sender, isMe, text } = extractInbound(event);
  if (isMe || !sender) return { status: 200, body: { ok: true, ignored: 'own message' } };

  const upper = text.trim().toUpperCase();
  if (OPT_OUT.has(upper) || /^OPT[\s-]?OUT$/i.test(text.trim())) {
    optedOut.add(sender);
    return { status: 200, body: { ok: true, optedOut: sender } };
  }
  if (optedOut.has(sender)) {
    optedOut.delete(sender); // a fresh inbound message resumes the conversation
  }

  const reply = await generateReply(text);
  const sent = await sendReply(chatId, sender, reply);
  return { status: 200, body: { ok: true, dryRun: DRY_RUN, ...(DRY_RUN ? { reply } : {}), sent: Boolean(sent) } };
}

function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(landingHtml());
  }
  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, service: 'master-docent', dryRun: DRY_RUN, from: LINQ_FROM }));
  }
  if (req.method === 'POST' && url.pathname === '/webhook') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', async () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const { status, body } = await handleWebhook(raw, req.headers);
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(body));
      } catch (err) {
        console.error('webhook error:', err.message);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'internal' }));
      }
    });
    return;
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not found' }));
}

if (require.main === module) {
  http.createServer(handler).listen(PORT, () => {
    console.log(`Master Docent listening on :${PORT} (dryRun=${DRY_RUN}, from=${LINQ_FROM})`);
  });
}

module.exports = { handler, handleWebhook, extractInbound, verifySignature };
