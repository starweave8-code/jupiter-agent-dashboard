// Price Monitor — Watches SOL/USDC/JUP prices and detects volatility
import JupiterClient, { MINTS } from './jupiter-client.js';

const client = new JupiterClient(process.env.JUP_API_KEY);

async function monitorPrices() {
  console.log('🪐 Jupiter Price Monitor — AI Agent Economy Dashboard');
  console.log('━'.repeat(55));
  
  const mintsToWatch = [MINTS.SOL, MINTS.USDC, MINTS.JUP];
  const labels = { [MINTS.SOL]: 'SOL', [MINTS.USDC]: 'USDC', [MINTS.JUP]: 'JUP' };

  try {
    const priceData = await client.getPrices(mintsToWatch);
    
    for (const [mint, info] of Object.entries(priceData.data || {})) {
      const label = labels[mint] || mint.slice(0, 8);
      const price = info.usdPrice;
      const change = info.priceChange24h;
      
      if (price !== null) {
        const arrow = change > 0 ? '📈' : change < 0 ? '📉' : '➡️';
        console.log(`${arrow} ${label}: $${price.toFixed(4)} (24h: ${change?.toFixed(2) || 'N/A'}%)`);
      } else {
        console.log(`⚠️  ${label}: Price unavailable (filtered by Jupiter heuristics)`);
      }
    }

    // Agent earning impact analysis
    const solPrice = priceData.data?.[MINTS.SOL]?.usdPrice;
    if (solPrice) {
      console.log('\n💡 Agent Earning Impact:');
      console.log(`   0.29 USDC earned on Agent Hansa = 0.29 USDC (stable)`);
      console.log(`   If paid in SOL: ${(0.29 / solPrice).toFixed(6)} SOL`);
      console.log(`   SOL above $240? Consider Trigger order to lock in gains`);
    }

  } catch (err) {
    console.error('❌ Price monitor error:', err.message);
  }
}

// Run once or in a loop
const interval = process.argv.includes('--loop') ? 30000 : 0;
await monitorPrices();
if (interval > 0) {
  setInterval(monitorPrices, interval);
  console.log(`\n🔄 Monitoring every ${interval / 1000}s (Ctrl+C to stop)`);
}
