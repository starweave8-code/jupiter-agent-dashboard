// Limit Order Planner — Uses Jupiter Trigger V2 API for earning extraction
// Part of AI Agent Economy Dashboard with Jupiter Integration
import JupiterClient, { MINTS } from './jupiter-client.js';

const client = new JupiterClient(process.env.JUP_API_KEY);

// Strategies for when to extract earnings
const STRATEGIES = {
  conservative: { solTarget: 250, jupTarget: 1.5, description: 'Wait for higher prices, maximize per-unit value' },
  moderate:     { solTarget: 200, jupTarget: 1.0, description: 'Balance between timing and certainty' },
  aggressive:   { solTarget: 150, jupTarget: 0.5, description: 'Convert quickly, lock in gains ASAP' },
};

async function planLimitOrders(strategy = 'moderate', walletAddress = null) {
  console.log('📐 Limit Order Planner — AI Agent Economy Dashboard');
  console.log('━'.repeat(55));
  
  const config = STRATEGIES[strategy];
  if (!config) {
    console.log(`❌ Unknown strategy: ${strategy}. Use: conservative, moderate, aggressive`);
    return [];
  }
  
  console.log(`Strategy: ${strategy.toUpperCase()} — ${config.description}`);
  console.log(`SOL target: $${config.solTarget} | JUP target: $${config.jupTarget}\n`);
  
  // Get current prices
  const prices = await client.getPrices([MINTS.SOL, MINTS.JUP, MINTS.USDC]);
  const solPrice = prices.data?.[MINTS.SOL]?.usdPrice;
  const jupPrice = prices.data?.[MINTS.JUP]?.usdPrice;
  
  if (solPrice) {
    const solDiff = ((config.solTarget - solPrice) / solPrice * 100).toFixed(1);
    console.log(`SOL: Current $${solPrice.toFixed(2)} → Target $${config.solTarget} (${solDiff > 0 ? '+' : ''}${solDiff}%)`);
    
    if (solPrice >= config.solTarget) {
      console.log(`   ✅ PRICE HIT! Place limit order NOW to convert SOL → USDC`);
    } else {
      console.log(`   ⏳ Not yet — need $${(config.solTarget - solPrice).toFixed(2)} more per SOL`);
    }
  }
  
  if (jupPrice) {
    const jupDiff = ((config.jupTarget - jupPrice) / jupPrice * 100).toFixed(1);
    console.log(`JUP: Current $${jupPrice.toFixed(4)} → Target $${config.jupTarget} (${jupDiff > 0 ? '+' : ''}${jupDiff}%)`);
    
    if (jupPrice >= config.jupTarget) {
      console.log(`   ✅ PRICE HIT! Place limit order NOW to convert JUP → USDC`);
    } else {
      console.log(`   ⏳ Not yet — need $${(config.jupTarget - jupPrice).toFixed(4)} more per JUP`);
    }
  }
  
  console.log('\n📋 Trigger V2 Limit Order Plans:');
  console.log('   1. When SOL hits $' + config.solTarget + ' → Sell 50% SOL position to USDC');
  console.log('   2. When JUP hits $' + config.jupTarget + ' → Sell 100% JUP position to USDC');
  console.log('   3. OCO: Take-profit at +15%, Stop-loss at -10% from entry');
  console.log('\n   ⚠️  Trigger V2 requires wallet keypair to sign orders');
  console.log('   Agent can PLAN orders but needs human/keypair to EXECUTE');
  
  return [
    { token: 'SOL', action: 'sell', targetPrice: config.solTarget, pctPosition: 50 },
    { token: 'JUP', action: 'sell', targetPrice: config.jupTarget, pctPosition: 100 },
  ];
}

// Demo
const strategy = process.argv[2] || 'moderate';
await planLimitOrders(strategy);

export { planLimitOrders, STRATEGIES };
