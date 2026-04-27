// Jupiter API Client — AI Agent Economy Dashboard
// Connects Price, Tokens, Swap V2, Trigger, and Portfolio APIs

const JUP_BASE = 'https://api.jup.ag';
const PRICE_V3 = `${JUP_BASE}/price/v3`;
const TOKENS_V2 = `${JUP_BASE}/tokens/v2`;
const SWAP_V2_ORDER = `${JUP_BASE}/swap/v2/order`;
const SWAP_V2_EXECUTE = `${JUP_BASE}/swap/v2/execute`;
const TRIGGER_V2 = `${JUP_BASE}/trigger/v2`;
const PORTFOLIO_V1 = `${JUP_BASE}/portfolio/v1`;

// Token mint addresses
const MINTS = {
  SOL: 'So11111111111111111111111111111111111111112',
  USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G5wGMXjWR7LkAu5',
  JUP: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
  USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
};

class JupiterClient {
  constructor(apiKey = null) {
    this.apiKey = apiKey;
    this.headers = { 'Content-Type': 'application/json' };
    if (apiKey) this.headers['x-api-key'] = apiKey;
  }

  async fetch(endpoint, opts = {}) {
    const url = typeof endpoint === 'string' ? endpoint : endpoint.toString();
    const res = await fetch(url, { ...opts, headers: { ...this.headers, ...(opts.headers || {}) } });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Jupiter API ${res.status}: ${body.slice(0, 200)}`);
    }
    return res.json();
  }

  // ─── Price API ───
  async getPrices(mintAddresses) {
    const ids = Array.isArray(mintAddresses) ? mintAddresses.join(',') : mintAddresses;
    return this.fetch(`${PRICE_V3}?ids=${ids}`);
  }

  async getSOLPrice() {
    const data = await this.getPrices(MINTS.SOL);
    return data?.data?.[MINTS.SOL]?.usdPrice || null;
  }

  // ─── Tokens API ───
  async searchTokens(query) {
    return this.fetch(`${TOKENS_V2}/search?query=${encodeURIComponent(query)}`);
  }

  async getTokenInfo(mintAddress) {
    const results = await this.searchTokens(mintAddress);
    return results?.find(t => t.address === mintAddress) || null;
  }

  async verifyToken(mintAddress) {
    const token = await this.getTokenInfo(mintAddress);
    if (!token) return { verified: false, reason: 'Token not found' };
    return {
      verified: token.verified || false,
      organic: token.organic_score || 0,
      symbol: token.symbol,
      name: token.name,
      reason: !token.verified ? 'Not verified by Jupiter' : 
              (token.organic_score || 0) < 50 ? 'Low organic score — possible spam' : 'OK'
    };
  }

  // ─── Swap V2 API ───
  // NOTE: /order requires a signed transaction from a wallet (Meta-Aggregator flow)
  // This method gets a quote/order but requires wallet signing to execute
  // For wallet-less agents, use this for price discovery only
  async getSwapQuote(inputMint, outputMint, amount, slippageBps = 50, signerPubkey = null) {
    const params = {
      inputMint,
      outputMint,
      amount: amount.toString(),
      slippageBps: slippageBps.toString(),
    };
    if (signerPubkey) params.signer = signerPubkey;
    
    return this.fetch(`${SWAP_V2_ORDER}`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async executeOrder(signedTransaction) {
    return this.fetch(SWAP_V2_EXECUTE, {
      method: 'POST',
      body: JSON.stringify({ signedTransaction }),
    });
  }

  // ─── Trigger API (Limit Orders) ───
  async createLimitOrder(params) {
    return this.fetch(`${TRIGGER_V2}/orders/price`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  // ─── Portfolio API ───
  async getPositions(walletAddress) {
    return this.fetch(`${PORTFOLIO_V1}/positions?wallet=${walletAddress}`);
  }
}

export { JupiterClient, MINTS, JUP_BASE };
export default JupiterClient;
