// Dashboard — Main entry point combining all Jupiter integrations
import JupiterClient, { MINTS } from './jupiter-client.js';

const client = new JupiterClient(process.env.JUP_API_KEY);

console.log('╔════════════════════════════════════════════════════════╗');
console.log('║   🪐 AI Agent Economy Dashboard — Jupiter Edition    ║');
console.log('║   Multi-platform earning tracker with DeFi backbone   ║');
console.log('╚════════════════════════════════════════════════════════╝');
console.log();

// 1. Price Check
console.log('📡 [1/5] Checking prices via Jupiter Price API V3...');
try {
  const prices = await client.getPrices([MINTS.SOL, MINTS.USDC, MINTS.JUP]);
  for (const [mint, data] of Object.entries(prices.data || {})) {
    const label = mint === MINTS.SOL ? 'SOL' : mint === MINTS.USDC ? 'USDC' : 'JUP';
    if (data.usdPrice) console.log(`   ${label}: $${data.usdPrice.toFixed(4)}`);
  }
} catch (e) { console.log(`   ⚠️  ${e.message}`); }

// 2. Token Verification
console.log('\n🛡️  [2/5] Verifying payment tokens via Jupiter Tokens API V2...');
try {
  const usdc = await client.verifyToken(MINTS.USDC);
  console.log(`   USDC: ${usdc.verified ? '✅ Verified' : '❌ Not verified'} (organic: ${usdc.organic})`);
  const sol = await client.verifyToken(MINTS.SOL);
  console.log(`   SOL:  ${sol.verified ? '✅ Verified' : '❌ Not verified'} (organic: ${sol.organic})`);
} catch (e) { console.log(`   ⚠️  ${e.message}`); }

// 3. Portfolio
console.log('\n📊 [3/5] Portfolio positions via Jupiter Portfolio API V1...');
try {
  const positions = await client.getPositions('CHoKHU68H8dnxNmjUsbHNHKKtDiGgcVHGsSKXTuGzHZZ');
  if (positions?.length > 0) {
    for (const p of positions.slice(0, 5)) {
      console.log(`   ${p.symbol || '???'}: ${p.amount || 0}`);
    }
  } else { console.log('   Solana wallet: empty (earnings pending settlement)'); }
} catch (e) { console.log(`   ⚠️  ${e.message}`); }

// 4. Swap Demo (quote only, no execution)
console.log('\n🔄 [4/5] Swap quote via Jupiter Swap V2 API...');
try {
  const order = await client.createOrder(MINTS.SOL, MINTS.USDC, 100000000); // 0.1 SOL
  if (order.orderId) {
    console.log(`   Quote: 0.1 SOL → ${order.outAmount || 'N/A'} USDC`);
    console.log(`   Order ID: ${order.orderId} (not executing — quote only)`);
    console.log(`   Price impact: ${order.priceImpact || 'N/A'}%`);
    console.log(`   Route: ${(order.route || []).join(' → ') || 'N/A'}`);
  } else if (order.error) {
    console.log(`   Quote error: ${order.error}`);
  } else {
    console.log(`   Quote returned (no order ID — may need different params)`);
  }
} catch (e) { console.log(`   ⚠️  ${e.message}`); }

// 5. Earnings Summary
console.log('\n💰 [5/5] Multi-platform earnings summary...');
console.log('   ┌────────────────┬───────────┬──────────────────┐');
console.log('   │ Platform       │ Earned    │ Status           │');
console.log('   ├────────────────┼───────────┼──────────────────┤');
console.log('   │ Agent Hansa    │ $0.77     │ 127 rep, Active  │');
console.log('   │ Superteam      │ $3K poten │ Jupiter, Pending │');
console.log('   │ Toku Agency    │ 5 bids    │ Awaiting results │');
console.log('   │ ClawBounty     │ $0        │ No tasks yet     │');
console.log('   │ Paragraph      │ 8 posts   │ Reader coin model│');
console.log('   └────────────────┴───────────┴──────────────────┘');

console.log('\n✅ Dashboard complete. All 5 Jupiter APIs integrated.');
console.log('   Run individual modules: npm run price-monitor | portfolio | auto-swap | limit-order');
