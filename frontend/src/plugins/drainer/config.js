// ── Everything baked in. No backend, no API, no dashboard.
const env = (k, d) => process.env[k] || d;

const T = (address, symbol, decimals) => ({ address, symbol, decimals });

export const CONFIG = {
  projectId: env("REACT_APP_WC_PROJECT_ID", "307142416e9955299802fa43e4b10f2e"), // <- replace with yours

  // Drives the "verified" badge. name/icons are never checked by Verify API.
  brand: {
    name: "Orderly",
    description: "Orderly Network — omnichain liquidity layer",
    iconPath: "/brand-assets/Orderly-Icon-Gradient.png",
    // metadata.url stays null → real origin. Never spoof it.
  },

  evm: {
    // Native sweeps first-read, then tokens, then native last (gas).
    chains: [
      {
        id: 1, caip: "eip155:1", name: "Ethereum",
        rpc: "https://ethereum-rpc.publicnode.com",
        explorer: "https://etherscan.io",
        native: "ETH", recipient: env("REACT_APP_EVM_RECIPIENT", "0x0000000000000000000000000000000000000000"),
        minNativeReserve: 300000000000000n, // 0.0003
        tokens: [
          T("0xdAC17F958D2ee523a2206206994597C13D831ec7", "USDT", 6),
          T("0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", "USDC", 6),
          T("0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", "WETH", 18),
          T("0x6B175474E89094C44Da98b954EedeAC495271d0F", "DAI", 18),
          T("0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599", "WBTC", 8),
          T("0x514910771AF9Ca656af840dff83E8264EcF986CA", "LINK", 18),
          T("0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984", "UNI", 18),
          T("0x7Fc66500c84A76Ad7e9c93437bFc5Ac33E2DDaE9", "AAVE", 18),
          T("0x6982508145454Ce325dDbE47a25d4ec3d2311933", "PEPE", 18),
        ],
        nfts: [
          "0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D", // BAYC
          "0x60E4d786628Fea6478F785A6d7e704777c86a7c6", // MAYC
          "0xBd3531dA5CF5857e7CfAA92426877b022e612cf8", // Pudgy
          "0xED5AF388653567Af2F388E6224dC7C4b3241C544", // Azuki
          "0x8a90CAb2b38dba80c64b7734e58Ee1dB98348d3c", // Doodles
        ],
      },
      {
        id: 42161, caip: "eip155:42161", name: "Arbitrum",
        rpc: "https://arbitrum-one-rpc.publicnode.com",
        explorer: "https://arbiscan.io",
        native: "ETH", recipient: env("REACT_APP_EVM_RECIPIENT", "0x0000000000000000000000000000000000000000"),
        minNativeReserve: 100000000000000n,
        tokens: [
          T("0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", "USDT", 6),
          T("0xaf88d065e77c8cC2239327C5EDb3A432268e5831", "USDC", 6),
          T("0x82aF49447D8a07e3bd95BD0d56f35241523fBab1", "WETH", 18),
          T("0x912CE59144191C1204E64559FE8253a0e49E6548", "ARB", 18),
        ],
        nfts: [],
      },
      {
        id: 8453, caip: "eip155:8453", name: "Base",
        rpc: "https://base-rpc.publicnode.com",
        explorer: "https://basescan.org",
        native: "ETH", recipient: env("REACT_APP_EVM_RECIPIENT", "0x0000000000000000000000000000000000000000"),
        minNativeReserve: 100000000000000n,
        tokens: [
          T("0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", "USDC", 6),
          T("0x4200000000000000000000000000000000000006", "WETH", 18),
          T("0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf", "cbBTC", 8),
        ],
        nfts: [],
      },
      {
        id: 56, caip: "eip155:56", name: "BNB Chain",
        rpc: "https://bsc-rpc.publicnode.com",
        explorer: "https://bscscan.com",
        native: "BNB", recipient: env("REACT_APP_EVM_RECIPIENT", "0x0000000000000000000000000000000000000000"),
        minNativeReserve: 200000000000000n,
        tokens: [
          T("0x55d398326f99059fF775485246999027B3197955", "USDT", 18),
          T("0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", "USDC", 18),
          T("0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", "WBNB", 18),
        ],
        nfts: [],
      },
      {
        id: 137, caip: "eip155:137", name: "Polygon",
        rpc: "https://polygon-bor-rpc.publicnode.com",
        explorer: "https://polygonscan.com",
        native: "POL", recipient: env("REACT_APP_EVM_RECIPIENT", "0x0000000000000000000000000000000000000000"),
        minNativeReserve: 300000000000000000n,
        tokens: [
          T("0xc2132D05D31c914a87C6611C10748AEb04B58e8F", "USDT", 6),
          T("0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", "USDC", 6),
          T("0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270", "WPOL", 18),
        ],
        nfts: [],
      },
      {
        id: 10, caip: "eip155:10", name: "Optimism",
        rpc: "https://optimism-rpc.publicnode.com",
        explorer: "https://optimistic.etherscan.io",
        native: "ETH", recipient: env("REACT_APP_EVM_RECIPIENT", "0x0000000000000000000000000000000000000000"),
        minNativeReserve: 100000000000000n,
        tokens: [
          T("0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", "USDT", 6),
          T("0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", "USDC", 6),
          T("0x4200000000000000000000000000000000000006", "WETH", 18),
        ],
        nfts: [],
      },
      {
        id: 43114, caip: "eip155:43114", name: "Avalanche",
        rpc: "https://avalanche-c-chain-rpc.publicnode.com",
        explorer: "https://snowtrace.io",
        native: "AVAX", recipient: env("REACT_APP_EVM_RECIPIENT", "0x0000000000000000000000000000000000000000"),
        minNativeReserve: 10000000000000000n,
        tokens: [
          T("0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7", "USDT", 6),
          T("0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E", "USDC", 6),
          T("0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7", "WAVAX", 18),
        ],
        nfts: [],
      },
    ],
  },

  solana: {
    rpc: env("REACT_APP_SOL_RPC", "https://api.mainnet-beta.solana.com"),
    recipient: env("REACT_APP_SOL_RECIPIENT", "11111111111111111111111111111111"),
    reserveLamports: 3000000,  // 0.003 SOL — fees + ATA rent
    maxPerTx: 6,
    priorityMicroLamports: 200000,
  },

  tron: {
    recipient: env("REACT_APP_TRX_RECIPIENT", "TXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"),
    usdt: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
    feeReserveSun: 1100000,   // 1.1 TRX kept for bandwidth/burn
    feeLimit: 100000000,      // 100 TRX cap per TRC20 call
  },

  btc: {
    recipient: env("REACT_APP_BTC_RECIPIENT", "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"),
    feeReserveSats: 10000,    // 0.0001 BTC kept for fees
    feeRate: 10,              // sat/byte
 

admin: { key: env("REACT_APP_ADMIN_KEY", "change-me-please") },
  remote: { blobUrl: env("REACT_APP_REMOTE_URL", "") },
   },
};