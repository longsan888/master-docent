'use strict';
// Local self-test: boots the server in DRY_RUN and posts simulated Linq payloads.
process.env.DRY_RUN = '1';
const http = require('node:http');
const { handler } = require('./server');

const server = http.createServer(handler);
server.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  let pass = 0, fail = 0;
  const check = (name, cond, extra = '') => {
    console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
    cond ? pass++ : fail++;
  };
  const post = async (payload) => {
    const r = await fetch(`${base}/webhook`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return { status: r.status, json: await r.json() };
  };

  // 1. health + landing
  const health = await (await fetch(`${base}/health`)).json();
  check('GET /health', health.ok === true);
  const landing = await (await fetch(`${base}/`)).text();
  check('GET / landing', landing.includes('Master Docent') && landing.includes('+15550100000'));

  // 2. 2026-02-03 payload, Chinese question
  const ev2026 = {
    api_version: 'v3', webhook_version: '2026-02-03', event_type: 'message.received',
    event_id: 'test-1', created_at: new Date().toISOString(), trace_id: 't1', partner_id: 'p',
    data: {
      chat: { id: 'chat-uuid-1', is_group: false, owner_handle: { handle: '+15550100000', is_me: true } },
      id: 'msg-1', direction: 'inbound',
      sender_handle: { handle: '+8613800000000', is_me: false },
      parts: [{ type: 'text', value: '兵马俑有什么讲究？' }],
      service: 'SMS',
    },
  };
  let r = await post(ev2026);
  check('2026 payload zh reply', r.status === 200 && r.json.reply && r.json.reply.includes('兵马俑'), (r.json.reply || '').slice(0, 40));

  // 3. dedupe same event_id
  r = await post(ev2026);
  check('dedupe event_id', r.json.deduped === true);

  // 4. 2025-01-01 payload, English question
  r = await post({
    api_version: 'v3', webhook_version: '2025-01-01', event_type: 'message.received',
    event_id: 'test-2', created_at: new Date().toISOString(),
    data: {
      chat_id: 'chat-uuid-2', from: '+14155559876', recipient_phone: '+15550100000',
      is_from_me: false, service: 'iMessage',
      message: { id: 'msg-2', parts: [{ type: 'text', value: 'Tell me about the abacus' }] },
    },
  });
  check('2025 payload en reply', r.status === 200 && /abacus/i.test(r.json.reply || ''));

  // 5. Activate -> menu
  r = await post({ ...ev2026, event_id: 'test-3', data: { ...ev2026.data, parts: [{ type: 'text', value: 'Activate' }] } });
  check('Activate menu', /master docent/i.test(r.json.reply || ''));

  // 6. own message ignored
  r = await post({ ...ev2026, event_id: 'test-4', data: { ...ev2026.data, direction: 'outbound', sender_handle: { handle: '+15550100000', is_me: true } } });
  check('own message ignored', r.json.ignored === 'own message');

  // 7. non-message event ignored
  r = await post({ event_type: 'message.delivered', event_id: 'test-5', data: {} });
  check('delivered ignored', r.json.ignored === 'message.delivered');

  // 8. opt-out
  r = await post({ ...ev2026, event_id: 'test-6', data: { ...ev2026.data, parts: [{ type: 'text', value: 'STOP' }] } });
  check('STOP opt-out', Boolean(r.json.optedOut));

  // 9. unknown topic fallback
  r = await post({ ...ev2026, event_id: 'test-7', data: { ...ev2026.data, parts: [{ type: 'text', value: '故宫怎么样' }] } });
  check('unknown fallback', (r.json.reply || '').includes('菜单') || (r.json.reply || '').includes('展厅'));

  // 10. invited follow-ups must not dead-end in the fallback
  const { ruleReply } = require('./knowledge');
  for (const [q, needle] of [
    ['一号坑', '一号坑'], ['玛瑙杯', '玛瑙杯'], ['壁画', '壁画'],
    ['瓮城', '瓮城'], ['排水系统', '排水'],
    ['agate cup', 'agate'], ['murals', 'mural'],
    ['battle formation', 'Pit 1'], ['barbican', 'barbican'], ['drainage', 'drainage'],
  ]) {
    check(`follow-up ${q}`, ruleReply(q).toLowerCase().includes(needle.toLowerCase()));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  server.close();
  process.exit(fail ? 1 : 0);
});
