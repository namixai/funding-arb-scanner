# Usenami funding-arb scanner

Open-source **reference**: scan live cross-exchange perpetual **funding-rate spreads** — across 20+ venues incl. **Hyperliquid HIP-3** (stocks, metals, oil) that CoinGecko / CMC / Coinglass don't aggregate — and watch the keyless **x402 payment loop** work.

Fork it, point it at your wallet, and you have the skeleton of a funding-arb agent.

> **Honest disclaimer.** This is a scanner / demo of the *data + payment loop*, **not** financial advice and **not** a profit guarantee. The arb scan is naive — it excludes trading fees, latency, and execution timing. Results are a candidate list, not trades. You bring your own wallet and your own risk.

## Run it in 2 minutes

```bash
git clone https://github.com/namixai/funding-arb-scanner
cd funding-arb-scanner
npm install
npm run build
npm start          # free funding preview — no wallet needed
```

Want live cross-venue arb candidates + HIP-3 coverage? Drop a Base wallet key in `.env` (copy `.env.example`) — a throwaway hot wallet with a few dollars of USDC is plenty:

```bash
echo "X402_PRIVATE_KEY=0xYOUR_THROWAWAY_KEY" > .env
npm start
```

The scanner **auto-pays a few tenths of a cent per call** in USDC on Base via [x402](https://x402.org) — no signup, no API keys.

## Build the full agent loop

This scanner only reads data. To go from signal → trade, compose the two Usenami MCP servers:

| Piece | Package | What it gives your agent |
|-------|---------|--------------------------|
| **Data** | [`@usenami/funding-mcp`](https://github.com/namixai/funding-mcp) | funding, liquidity, OI, volume, oracle, **HIP-3 RWA**, decision-ready arb **signal** — 12 tools, free screener + x402 |
| **Execution** | [`@usenami/signer-mcp`](https://github.com/namixai/signer-mcp) | sign CEX/DEX orders **keyless** — keys never enter the agent's context |

```
funding-mcp  →  find the spread
signer-mcp   →  sign & execute it     (keys stay in an attested enclave)
```

Both install with `npx -y @usenami/<pkg>` and work in Claude Desktop, Cursor, ElizaOS, and any MCP client.

## Support

Report issues / request data: [support@usenami.io](mailto:support@usenami.io) · Telegram [@USnami](https://t.me/USnami).

MIT · built by [Usenami](https://usenami.io)
