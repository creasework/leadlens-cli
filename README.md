# leadlens-cli

Zero-dependency Node.js CLI for **deterministic B2B company & domain enrichment** via [LeadLens](https://leadlens.creasework.com) (Creasework) — zero third-party LLM/AI API calls, processed on Creasework's dedicated server (**OVHcloud Canada**).

Extracts company metadata, logo, **56 tech stack signals** (`Stripe`, `HubSpot`, `Next.js`, `Nuxt`, `Vue`, `Astro`, `Tailwind`, `Cloudflare`, `Vercel`, `Netlify`, `PostHog`, etc.), **email provider** (`Google Workspace`, `Microsoft 365`, `Proton Mail`, `OVHcloud`, etc.), `SPF`/`DMARC`/`MX`, key pages (`pricing`, `careers`, `docs`, `security`), socials, and **GDPR-clean generic role emails only** (`hello@`, `sales@`, `support@`, etc.).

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

## Remote MCP Server (3 Tools, OAuth 2.1 + PKCE S256)

Point Claude, Cursor, VS Code, or Windsurf at `https://leadlens.creasework.com/mcp` (setup guide: [`/mcp-server`](https://leadlens.creasework.com/mcp-server)).

## Pricing (EUR — `FOUNDING20` -20% × 3 mo Auto-Applied · Annual = 2 Months Free)

| Plan | Founding (`× 3 mo`) | Regular Monthly | Annual | Included / mo |
| :--- | ---: | ---: | ---: | :--- |
| **Free** | €0 | €0 | €0 | **25 domains** (no signup) |
| **Solo** | **€7.20/mo** | €9/mo | €90/yr | **500 domains** |
| **Starter** | **€31.20/mo** | €39/mo | €390/yr | **2,500 domains** |
| **Pro** | **€79.20/mo** | €99/mo | €990/yr | **10,000 domains** + Batch API & CSV export |
| **Agency** | **€199.20/mo** | €249/mo | €2,490/yr | **50,000 domains** + Batch API & CSV export |
| **Creasework Builder Pass** *(Recommended)* | **€23.20/mo** | €29/mo | €290/yr | **All 7 Creasework APIs & 83 MCP tools** (**7/7 instant keys**) |

- **LeadLens Plans & Live Demo:** https://leadlens.creasework.com/pricing?ref=github
- **Builder Pass (€23.20/mo, 7/7 instant) & All-Access Agency Pass (€159.20/mo):** https://creasework.com/pricing/
- **Live Benchmarks (no signup):** [Global Top 50](https://leadlens.creasework.com/directory) · [EU Tech 30](https://leadlens.creasework.com/directory/europe)

## Support & License

MIT © [Creasework](https://creasework.com) · [leadlens.creasework.com](https://leadlens.creasework.com) · `hello@creasework.com`
