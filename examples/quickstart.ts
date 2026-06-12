/**
 * @interchained/usdx quickstart
 * =============================
 * Standalone script that walks through every USDxClient method.
 *
 * Requirements
 * ------------
 *   npm install
 *   # A running usdx-py FastAPI server (see usdx-py/examples/fastapi_wallet_app)
 *
 * Usage
 * -----
 *   npx ts-node quickstart.ts
 *   # or after compiling:
 *   node dist/quickstart.js
 */

import { USDxClient, USDxError } from "@interchained/usdx";

// ── helpers ──────────────────────────────────────────────────────────────────

function sep(title: string): void {
  console.log(`\n${"─".repeat(52)}`);
  console.log(`  ${title}`);
  console.log("─".repeat(52));
}

// ── main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  // 1. Create the client pointing at your usdx-py FastAPI server.
  const client = new USDxClient({
    baseUrl: "http://localhost:8000",
    // apiKey: "your-api-key",   // uncomment if your server requires auth
    timeoutMs: 10_000,
  });

  const alice = "alice";
  const bob   = "bob";

  // ── credit ──────────────────────────────────────────────────────────────────
  sep("CREDIT");

  const welcomeTx = await client.credit({
    userId: alice,
    amount: 100,
    description: "welcome bonus",
  });
  console.log(`credited alice  → balance_after=${welcomeTx.balance_after.toFixed(2)}  id=${welcomeTx.id}`);

  // premium 1.5× multiplier
  const premiumTx = await client.credit({
    userId: alice,
    amount: 20,
    multiplier: 1.5,
    description: "premium post view",
  });
  console.log(`credited alice (1.5×) → balance_after=${premiumTx.balance_after.toFixed(2)}`);

  await client.credit({ userId: bob, amount: 50, description: "welcome bonus" });
  console.log("credited bob     → 50.00");

  // ── debit ───────────────────────────────────────────────────────────────────
  sep("DEBIT");

  const subTx = await client.debit({
    userId: alice,
    amount: 25,
    description: "subscription fee",
    txType: "subscription",
  });
  console.log(`debited alice   → balance_after=${subTx.balance_after.toFixed(2)}`);

  try {
    await client.debit({ userId: bob, amount: 999, description: "too much" });
  } catch (err) {
    if (err instanceof USDxError) {
      console.log(`USDxError caught (${err.statusCode}): ${err.message}`);
    }
  }

  // ── transfer ─────────────────────────────────────────────────────────────────
  sep("TRANSFER");

  const { debit: dTx, credit: cTx } = await client.transfer({
    fromUser: alice,
    toUser:   bob,
    amount:   10,
    description: "tip",
  });
  console.log(`alice sent 10 → alice=${dTx.balance_after.toFixed(2)}  bob=${cTx.balance_after.toFixed(2)}`);

  // ── freeze / unfreeze ─────────────────────────────────────────────────────────
  sep("FREEZE");

  await client.freeze(alice);
  console.log("alice is frozen");

  try {
    await client.debit({ userId: alice, amount: 1, description: "blocked" });
  } catch (err) {
    if (err instanceof USDxError) {
      console.log(`USDxError caught (${err.statusCode}): ${err.message}`);
    }
  }

  await client.unfreeze(alice);
  const unfrozenTx = await client.debit({ userId: alice, amount: 1, description: "works again" });
  console.log(`debit after unfreeze OK → balance_after=${unfrozenTx.balance_after.toFixed(2)}`);

  // ── balance & info ────────────────────────────────────────────────────────────
  sep("BALANCE & INFO");

  const balance = await client.getBalance(alice);
  console.log(`alice balance = ${balance.balance.toFixed(2)}`);

  const info = await client.getInfo(alice);
  console.log("alice info:");
  console.log(`  balance        = ${info.balance.toFixed(2)}`);
  console.log(`  total_credited = ${info.total_credited.toFixed(2)}`);
  console.log(`  total_debited  = ${info.total_debited.toFixed(2)}`);
  console.log(`  is_frozen      = ${info.is_frozen}`);

  // ── history ───────────────────────────────────────────────────────────────────
  sep("HISTORY (last 5 transactions)");

  const history = await client.getHistory(alice, { limit: 5 });
  for (const entry of history) {
    const sign = entry.direction === "credit" ? "+" : "-";
    console.log(`  [${entry.tx_type.padEnd(12)}] ${sign}${entry.amount.toFixed(2)}  → ${entry.balance_after.toFixed(2)}  "${entry.description}"`);
  }

  // ── metadata ──────────────────────────────────────────────────────────────────
  sep("METADATA (custom payload)");

  await client.credit({
    userId: alice,
    amount: 0.50,
    description: "article view reward",
    txType: "view_reward",
    metadata: { article_id: "abc123", ip_hash: "d41d8cd9" },
  });
  const [latest] = await client.getHistory(alice, { limit: 1 });
  console.log(`metadata stored: ${JSON.stringify(latest.metadata)}`);

  console.log("\nDone ✓");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
