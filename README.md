# Master Docent — Text a Museum Guide

**Master Docent** is an open-source, bilingual (Chinese / English) SMS museum
guide. A visitor texts the name of an exhibit or historic site, and a veteran
"master docent" replies in the same thread with a story — not a Wikipedia
summary, but the kind of narration an experienced human guide gives: what to
look at, what most people miss, and one detail worth remembering.

It is a working prototype of a research idea: **distilling a master guide's
knowledge, judgment and narration craft into an AI that keeps telling the
story when the master is not there** — across limits of time, stamina and
lifespan. The project accompanies an undergraduate thesis on the substitution
boundary between wearable AI guides and human docent services at historic
sites in Xi'an, China.

Built for the Merry Shipmas hackathon (Linq "One Text Away" track).
Zero dependencies, Node.js >= 18.

## What it does

- **Bilingual exhibit knowledge base** — 10 hand-written entries (Terracotta
  Army, Shaanxi History Museum, Xi'an City Wall, Giant Wild Goose Pagoda,
  abacus, bronze chariots, Bell & Drum Towers, Tang Paradise, Silk Road,
  Shaanxi noodles), each with Chinese and English narration and keyword
  matching in both languages.
- **SMS over the Linq Partner API** — inbound-first: the visitor texts first,
  the docent replies in the same conversation. Handles both Linq webhook
  payload versions (2025-01-01 and 2026-02-03), event de-duplication, and
  Standard Webhooks signature verification (HMAC-SHA256, constant-time
  compare, 5-minute timestamp tolerance).
- **Compliance built in** — STOP / UNSUBSCRIBE / OPTOUT / CANCEL / END / QUIT
  opt-out handling, own-message and delivery-event filtering.
- **Optional LLM narration** — point it at any OpenAI-compatible endpoint and
  replies are generated in the master-docent persona, grounded in the
  knowledge base, with automatic fallback to rule-based replies on failure.
  Without an LLM key it runs entirely on the built-in knowledge base at zero
  cost.
- **Deploy anywhere** — ships with Vercel (`api/index.js` + `vercel.json`) and
  Render (`render.yaml`) configs; any Node >= 18 host works.

## Quick start

```bash
git clone https://github.com/longsan888/master-docent.git
cd master-docent
node test.js            # self-test, dry-run, simulates both payload versions
DRY_RUN=1 npm start     # http://localhost:3000  landing page; /health check
```

Real sending needs environment variables (see `.env.example`):
`LINQ_API_KEY`, `LINQ_FROM` (your Linq number, E.164), and
`LINQ_WEBHOOK_SECRET`. Never commit real keys.

## Creating the webhook subscription

```bash
curl -X POST https://api.linqapp.com/api/partner/v3/webhook-subscriptions \
  -H "Authorization: Bearer $LINQ_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "target_url": "https://YOUR-DEPLOYED-URL/webhook?version=2026-02-03",
    "subscribed_events": ["message.received", "message.failed"]
  }'
# The signing_secret is shown only once — store it as LINQ_WEBHOOK_SECRET.
```

## Optional: LLM narration

Set `LLM_API_KEY` (any OpenAI-compatible API) and replies are generated in
the master-docent persona, grounded in the knowledge-base entries; failures
fall back to rule-based replies automatically. `LLM_BASE_URL` / `LLM_MODEL`
can point at any compatible service.

## Roadmap

- More exhibits and sites, with source-cited facts
- Interview-based narration corpus from veteran docents (planned 2027)
- Wearable / voice interface experiments from the thesis research
- Multi-museum knowledge packs as pluggable data files

## Maintainer

Maintained by **Guo Kailong** ([@longsan888](https://github.com/longsan888)),
a tourism-management undergraduate at Bohai University researching wearable
AI guides and human docent services. Issues and pull requests are welcome —
especially new exhibit entries with reliable sources.

## License

MIT — see [LICENSE](LICENSE).

---

## 中文简介

游客发短信问展品/景点，「大师讲解员」在同一对话里回一段有故事的讲解。
中英双语，内置 10 个西安历史文化展品条目（兵马俑、陕西历史博物馆、西安城墙、
大雁塔、算盘、铜车马、钟楼鼓楼、大唐芙蓉园、丝绸之路、陕西面食），零依赖
Node.js（>=18），可选接 OpenAI 兼容 LLM 做自由问答，失败自动回退知识库回复。

这是本科论文《可穿戴AI导览对人工讲解服务的替代边界研究》的配套原型：
把大师讲解员的知识、经验与讲述技艺蒸馏进 AI，让大师不在场时，故事也不会停。
