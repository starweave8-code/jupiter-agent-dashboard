// Auto-Swap — Converts earned tokens to USDC using Jupiter Swap V2
// Part of AI Agent Economy Dashboard with Jupiter Integration
import JupiterClient, { MINTS } from './jupiter-client.js';

const client = new JupiterClient(process.env.JUP_API_KEY);

// Agent earning configuration — which tokens to auto-convert to USDC
const EARNING_TOKENS = {
  [MINTS.SOL]: { symbol: 'SOL', minAmount: 0.01, convertThreshold: 0.5 },
  [MINTS.JUP]: { symbol: 'JUP', minAmount: 100, convertThreshold: 1000 },
};

async function planConversions(walletBalances) {
  console.log('🔄 Auto-Swap Planner — AI Agent Economy Dashboard');
  console.log('━'.repeat(55));
  
  // Get current prices for all earning tokens
  const mints = Object.keys(EARNING_TOKENS);
  const prices = await client.getPrices([...mints, MINTS.USDC]);
  
  const conversions = [];
  
  for (const [mint, config] of Object.entries(EARNING_TOKENS)) {
    const balance = walletBalances[mint] || 0;
    const price = prices.data?.[mint]?.usdPrice;
    
    if (!price || balance < config.minAmount) continue;
    
    const usdValue = balance * price;
    console.log(`   ${config.symbol}: ${balance} ($${usdValue.toFixed(2)} USD)`);
    
    if (balance >= config.convertThreshold) {
      const swapAmountLamports = Math.floor(balance * Math.pow(10, 9)); // Assuming 9 decimals for SOL
      console.log(`   → Above threshold (${config.convertThreshold}) — QUEUING SWAP to USDC`);
      
      // Get swap quote (requires wallet signer for actual execution)
      try {
        const quote = await client.getSwapQuote(mint, MINTS.USDC, swapAmountLamports, 50);
        if (quote.outAmount) {
          console.log(`   → Expected output: ${quote.outAmount} USDC`);
        }
        conversions.push({ mint, amount: swapAmountLamports, quote });
      } catch (err) {
        console.log(`   → Quote failed: ${err.message}`);
        console.log(`   → NOTE: Swap V2 /order requires wallet signing. Agent can plan but not execute.`);
        conversions.push({ mint, amount: swapAmountLamports, error: err.message });
      }
    } else {
      console.log(`   → Below threshold — holding (need ${config.convertThreshold})`);
    }
  }
  
  console.log(`\n📋 Conversion Summary: ${conversions.length} swaps planned`);
  console.log('   ⚠️  All swaps require wallet signing — agent advises, human executes');
  return conversions;
}

// Demo run with simulated balances
console.log('🪐 Auto-Swap Module\n');
await planConversions({
  [MINTS.SOL]: 0.1,
  [MINTS.JUP]: 500,
});

export { planConversions, EARNING_TOKENS };
