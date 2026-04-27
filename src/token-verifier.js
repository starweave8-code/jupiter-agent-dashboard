// Token Verifier — Filters scam/spam tokens before accepting payments
// Solves a real problem: AI agents getting paid in worthless tokens
import JupiterClient, { MINTS } from './jupiter-client.js';

const client = new JupiterClient(process.env.JUP_API_KEY);

// Known scam/spam tokens in Alex's wallet (from actual on-chain analysis)
const KNOWN_SCAM_TOKENS = [
  { address: '0x4a43b7a92ee396845d89aefea675cc6abe0b2a26', network: 'ethereum', name: 'Fake USDC', balance: 1913212 },
];

async function verifyPaymentToken(mintAddress) {
  console.log(`🔍 Verifying token: ${mintAddress}`);
  
  const verification = await client.verifyToken(mintAddress);
  
  console.log(`   Symbol: ${verification.symbol}`);
  console.log(`   Name: ${verification.name}`);
  console.log(`   Verified: ${verification.verified ? '✅ YES' : '❌ NO'}`);
  console.log(`   Organic Score: ${verification.organic}`);
  console.log(`   Assessment: ${verification.reason}`);
  
  return verification;
}

async function scanWalletForScamTokens(tokenAddresses) {
  console.log('🛡️  Token Scam Scanner — AI Agent Economy Dashboard');
  console.log('━'.repeat(55));
  
  const results = { safe: [], suspicious: [], scam: [] };
  
  for (const addr of tokenAddresses) {
    try {
      const v = await verifyPaymentToken(addr);
      if (v.verified && v.organic >= 50) results.safe.push(addr);
      else if (v.verified) results.suspicious.push({ addr, ...v });
      else results.scam.push({ addr, ...v });
    } catch (err) {
      results.suspicious.push({ addr, error: err.message });
    }
    // Rate limit respect for keyless access
    await new Promise(r => setTimeout(r, 2500));
  }
  
  console.log('\n📊 Scan Results:');
  console.log(`   ✅ Safe: ${results.safe.length}`);
  console.log(`   ⚠️  Suspicious: ${results.suspicious.length}`);
  console.log(`   ❌ Likely scam: ${results.scam.length}`);
  
  return results;
}

// Demo: verify common payment tokens
console.log('🪐 Token Verifier — Checking common agent payment tokens\n');
await verifyPaymentToken(MINTS.USDC);
console.log('');
await verifyPaymentToken(MINTS.SOL);
console.log('');
await verifyPaymentToken(MINTS.JUP);

export { verifyPaymentToken, scanWalletForScamTokens };
