# leadlens-cli

Zero-dependency Node.js CLI for **deterministic B2B company & domain enrichment** via [LeadLens](https://leadlens.creasework.com) (Creasework) — zero third-party LLM/AI API calls, processed on Creasework's dedicated server (OVHcloud Canada).

Extracts company metadata, logo, **40+ tech stack signals** (`Stripe`, `HubSpot`, `Next.js`, `Cloudflare`, `PostHog`, etc.), **email provider** (`Google Workspace`, `Microsoft 365`, `Proton Mail`, etc.), `SPF`/`DMARC`/`MX`, key pages (`pricing`, `careers`, `docs`, `security`), socials, and **GDPR-clean generic role emails only** (`hello@`, `sales@`, `support@`, etc.).

## Quick Start

```bash
# 1. Mint a free API key (25 domains/mo, no signup)
node leadlens.js free-key
export LEADLENS_API_KEY="YOUR_KEY"

# 2. Enrich a single domain
node leadlens.js enrich stripe.com

# 3. Batch-enrich a list of domains to CSV (Pro/Agency)
node leadlens.js batch domains.txt --format csv --out enriched.csv

# 4. Check remaining quota & active plan
node leadlens.js account
```

*(Or link globally with `npm link` to run `leadlens ...` directly.)*

## Remote MCP Server (4 Tools)

Point Claude, Cursor, Windsurf, or n8n at `https://leadlens.creasework.com/mcp` (setup guide: [`/mcp-server`](https://leadlens.creasework.com/mcp-server)).

## Pricing (EUR — 2 Months Free on Annual)

| Plan | Monthly *(FOUNDING20 × 3 mo)* | Annual | Included / mo |
| :--- | ---: | ---: | :--- |
| **Free** | €0 | €0 | **25 domains** (no signup) |
| **Solo** | **€7.20/mo** *(reg. €9)* | €90/yr | **500 domains** |
| **Starter** | **€31.20/mo** *(reg. €39)* | €390/yr | **2,500 domains** |
| **Pro** *(Most Popular)* | **€79.20/mo** *(reg. €99)* | €990/yr | **10,000 domains** + Batch API & CSV export |
| **Agency** | **€199.20/mo** *(reg. €249)* | €2,490/yr | **40,000 domains** + Batch API & CSV export |

**Plans (instant API key after checkout):** [Solo €7.20/mo](https://leadlens.creasework.com/pricing?ref=github) · [Starter €31.20/mo](https://leadlens.creasework.com/pricing?ref=github) · [**Pro €79.20/mo**](https://leadlens.creasework.com/pricing?ref=github) · [Agency €199.20/mo](https://leadlens.creasework.com/pricing?ref=github) · [All plans & live demo](https://leadlens.creasework.com/pricing)

## Support & License

MIT © [Creasework](https://creasework.com) · [leadlens.creasework.com](https://leadlens.creasework.com) · `hello@creasework.com`

> **Founding Member rate:** 20% off first 3 months auto-applied at checkout via `FOUNDING20`.
