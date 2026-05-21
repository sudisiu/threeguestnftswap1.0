import { defineChain } from 'viem';

export const anubis = defineChain({
  id: 6714,
  name: 'Anubis',
  nativeCurrency: {
    name: 'Anubis Token',
    symbol: 'ANB',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.anubispace.org', 'https://rpc2.anubispace.org'],
    },
  },
});
