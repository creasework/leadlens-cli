#!/usr/bin/env node
'use strict';
// Zero-dependency CLI for LeadLens (Creasework — https://leadlens.creasework.com).
// Deterministic B2B company & domain enrichment: 56 tech stack signals, email provider,
// SPF/DMARC, key pages, socials & GDPR-clean role emails. Zero third-party LLM calls.

const fs = require('fs');

const DEFAULT_BASE = 'https://leadlens.creasework.com';
const PRICING_URL = `${DEFAULT_BASE}/pricing?ref=github`;
const SUITE_PRICING_URL = 'https://creasework.com/pricing/';
const BATCH_CHUNK = 25;

function parseArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[k] = next;
        i++;
      } else {
        flags[k] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

function requireKey(flags) {
  const k = String(flags['api-key'] || process.env.LEADLENS_API_KEY || '').trim();
  if (!k) {
    console.error('Missing API key. Pass --api-key KEY or set LEADLENS_API_KEY.');
    console.error('Free key (25 domains/mo, no signup): leadlens free-key');
    console.error(`Solo €7.20/mo (500 domains, FOUNDING20): ${PRICING_URL}`);
    console.error(`Builder Pass €23.20/mo (all 7 APIs / 83 MCP tools, 7/7 instant): ${SUITE_PRICING_URL}`);
    process.exit(1);
  }
  return k;
}

function printHttpError(status, body, label) {
  let msg = body.slice(0, 240);
  try {
    const j = JSON.parse(body);
    if (j && (j.error || j.message)) msg = j.error || j.message;
  } catch {}
  console.error(`Error (${label}, HTTP ${status}): ${msg}`);
  if (status === 401 || status === 402 || status === 429) {
    console.error(`Upgrade (FOUNDING20 -20% × 3 mo): Solo €7.20/mo / Pro (Batch+CSV) ${PRICING_URL} | Builder Pass €23.20/mo (7/7 instant) ${SUITE_PRICING_URL}`);
  }
}

async function apiReq(base, path, opts = {}) {
  const res = await fetch(`${base}${path}`, {
    ...opts,
    signal: AbortSignal.timeout(45000),
  });
  const text = await res.text();
  if (!res.ok) {
    printHttpError(res.status, text, path);
    process.exit(1);
  }
  return { res, text };
}

function mergeCsvChunks(chunks) {
  const lines = [];
  chunks.forEach((chunk, idx) => {
    const rows = String(chunk).replace(/\r\n/g, '\n').trimEnd().split('\n').filter(Boolean);
    if (!rows.length) return;
    if (idx === 0) lines.push(...rows);
    else lines.push(...rows.slice(1));
  });
  return lines.join('\n') + '\n';
}

function readDomainsFile(filePath) {
  return fs.readFileSync(filePath, 'utf8')
    .split(/\r?\n/)
    .map(l => l.trim().split(',')[0].trim().replace(/^["']|["']$/g, ''))
    .filter(l => l && !l.startsWith('#') && l.toLowerCase() !== 'domain' && l.toLowerCase() !== 'url');
}

function usage() {
  console.log(`leadlens-cli — Deterministic B2B Company & Domain Enrichment (56 Tech Signals, Creasework)

Usage:
  leadlens free-key                                           Mint a free API key (25 domains/mo)
  leadlens enrich <domain> [--api-key KEY] [--base URL]       Enrich a single company/domain (JSON)
  leadlens batch <file.txt> [--format json|csv] [--out path]  Enrich up to 25 domains/chunk (Pro/Agency)
  leadlens account                                            Check remaining credits & active plan

Env:
  LEADLENS_API_KEY   Your LeadLens API key
  LEADLENS_BASE_URL  Override API base URL (default ${DEFAULT_BASE})

Plans (FOUNDING20 -20% × 3 mo auto-applied; 2 mo free annual):
  Solo    €7.20/mo  (reg. €9,   500 domains/mo)             ${PRICING_URL}
  Starter €31.20/mo (reg. €39,  2,500 domains/mo)           ${PRICING_URL}
  Pro     €79.20/mo (reg. €99,  10,000 domains + Batch/CSV) ${PRICING_URL}
  Builder €23.20/mo (all 7 APIs / 83 MCP tools, 7/7 instant) ${SUITE_PRICING_URL}`);
}

async function main() {
  const { pos, flags } = parseArgs(process.argv.slice(2));
  const cmd = pos[0];
  const base = String(flags.base || process.env.LEADLENS_BASE_URL || DEFAULT_BASE).replace(/\/+$/, '');
  const fmt = String(flags.format || 'json').toLowerCase();
  if (!['json', 'csv'].includes(fmt)) {
    throw new Error(`Invalid --format "${fmt}". Use json or csv.`);
  }

  if (!cmd || cmd === 'help' || flags.help || flags.h) {
    usage();
    return;
  }

  if (cmd === 'free-key') {
    const { text } = await apiReq(base, '/v1/keys/free', { method: 'POST' });
    console.log(JSON.stringify(JSON.parse(text), null, 2));
    return;
  }

  const apiKey = requireKey(flags);
  const authHeaders = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };

  if (cmd === 'account') {
    const { text } = await apiReq(base, '/v1/account', { headers: authHeaders });
    console.log(text);
    return;
  }

  if (cmd === 'enrich') {
    const domain = pos[1];
    if (!domain) { console.error('Usage: leadlens enrich <domain>'); process.exit(1); }
    const { text } = await apiReq(base, '/v1/enrich', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ domain }),
    });
    console.log(JSON.stringify(JSON.parse(text), null, 2));
    return;
  }

  if (cmd === 'batch') {
    const filePath = pos[1];
    if (!filePath) { console.error('Usage: leadlens batch <file.txt> [--format json|csv] [--out path]'); process.exit(1); }
    const domains = [...new Set(readDomainsFile(filePath))];
    if (!domains.length) { console.error(`No domains found in ${filePath}`); process.exit(1); }

    const csvChunks = [];
    const jsonRows = [];
    for (let i = 0; i < domains.length; i += BATCH_CHUNK) {
      const slice = domains.slice(i, i + BATCH_CHUNK);
      console.error(`Enriching batch ${Math.floor(i / BATCH_CHUNK) + 1} (${slice.length} domain(s))...`);
      const qs = fmt === 'csv' ? '?format=csv' : '';
      const { text } = await apiReq(base, `/v1/enrich/batch${qs}`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ domains: slice, format: fmt }),
      });
      if (fmt === 'csv') {
        csvChunks.push(text);
      } else {
        const parsed = JSON.parse(text);
        const list = Array.isArray(parsed) ? parsed : (parsed.results || parsed.items || [parsed]);
        jsonRows.push(...list);
      }
    }

    const output = fmt === 'csv' ? mergeCsvChunks(csvChunks) : JSON.stringify(jsonRows, null, 2) + '\n';
    if (flags.out) {
      fs.writeFileSync(flags.out, output, 'utf8');
      console.error(`Wrote ${domains.length} enriched domain(s) to ${flags.out}`);
    } else {
      process.stdout.write(output);
    }
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  usage();
  process.exit(1);
}

main().catch(err => {
  console.error(`Fatal: ${err && err.message ? err.message : String(err)}`);
  process.exit(1);
});
