#!/usr/bin/env node
/**
 * Usenami funding-arb scanner — open-source REFERENCE.
 *
 * Scans live cross-venue perpetual funding-rate spreads (incl. Hyperliquid HIP-3
 * stocks/metals/oil) via the Usenami x402 API, and shows the keyless x402 payment
 * loop in action.
 *
 * - No wallet  → free preview (proves the feed is live).
 * - With wallet → ranked cross-venue arb candidates + HIP-3 coverage (auto-pays
 *   a few tenths of a cent per call in USDC on Base via x402).
 *
 * HONEST: this is a SCANNER / demo of the data + payment loop. It is NOT financial
 * advice and NOT a profit guarantee. The arb scan is naive — it excludes trading
 * fees, latency, and execution timing. Treat results as a candidate list. You bring
 * your own wallet and your own risk.
 *
 * Build your agent on top: data = @usenami/funding-mcp, keyless execution =
 * @usenami/signer-mcp.  https://usenami.io
 */

const BASE = process.env.USENAMI_API_BASE ?? "https://api.usenami.io";
const KEY = (process.env.X402_PRIVATE_KEY ?? "").trim();
const HAS_KEY = /^0x[0-9a-fA-F]{64}$/.test(KEY);

async function makePayFetch() {
  const { createWalletClient, http } = await import("viem");
  const { base } = await import("viem/chains");
  const { privateKeyToAccount } = await import("viem/accounts");
  const { wrapFetchWithPayment } = await import("x402-fetch");
  const account = privateKeyToAccount(KEY as `0x${string}`);
  const wallet = createWalletClient({ account, chain: base, transport: http() });
  return wrapFetchWithPayment(fetch, wallet as never) as unknown as typeof fetch;
}

async function getJson(fn: typeof fetch, path: string): Promise<unknown> {
  const res = await fn(`${BASE}${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${path}`);
  return res.json();
}

async function main() {
  console.log(`\n=== Usenami funding-arb scanner → ${BASE} ===`);
  console.log(
    HAS_KEY
      ? "x402 wallet: configured — paid endpoints enabled (auto-pays USDC on Base).\n"
      : "x402 wallet: none — free preview only. Set X402_PRIVATE_KEY for live arb candidates.\n"
  );

  // 1) Free preview — no wallet needed. Proves the feed is live.
  try {
    const preview = await getJson(fetch, "/v1/preview/funding-current");
    console.log("Free preview (no payment):", JSON.stringify(preview));
  } catch (e) {
    console.log("Free preview unavailable:", (e as Error).message);
  }

  if (!HAS_KEY) {
    console.log(
      "\n→ Set X402_PRIVATE_KEY (a Base wallet with a little USDC) and re-run for:\n" +
        "  • ranked cross-venue funding-arb candidates\n" +
        "  • Hyperliquid HIP-3 RWA coverage (stocks/metals/oil)\n"
    );
    return;
  }

  const pay = await makePayFetch();

  // 2) Live cross-venue arb candidates (paid ~$0.003).
  try {
    const arb = await getJson(pay, "/v1/perp/arbitrage/funding?limit=10");
    console.log("\nTop cross-venue funding-arb candidates (naive — excludes fees/latency):");
    console.log(JSON.stringify(arb, null, 2));
  } catch (e) {
    console.log("\nArb candidates call failed:", (e as Error).message);
  }

  // 3) HIP-3 RWA coverage (paid ~$0.001) — the differentiator nobody else aggregates.
  try {
    const rwa = await getJson(pay, "/v1/rwa/perp-coverage");
    console.log("\nHIP-3 RWA coverage (Hyperliquid stocks/metals/oil):");
    console.log(JSON.stringify(rwa).slice(0, 800));
  } catch (e) {
    console.log("\nHIP-3 coverage call failed:", (e as Error).message);
  }

  console.log(
    "\nReminder: demo scanner, not trade advice. Build the full loop:\n" +
      "  data    → npx -y @usenami/funding-mcp   (github.com/namixai/funding-mcp)\n" +
      "  signing → @usenami/signer-mcp           (keyless, keys never touch the agent)\n"
  );
}

main().catch((e) => {
  console.error("scanner error:", e);
  process.exit(1);
});
