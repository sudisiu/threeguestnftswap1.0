'use client';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { injected } from 'wagmi/connectors';
import { anubis } from '@/config/chains';
import { LanguageProvider } from '@/contexts/LanguageContext';
import Navbar from '@/components/Navbar';
import FloatingSupport from '@/components/FloatingSupport'; // 新增

const config = createConfig({
  chains: [anubis],
  connectors: [injected()],
  transports: { [anubis.id]: http() },
  ssr: true,
});

const queryClient = new QueryClient();

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body
        style={{
          margin: 0,
          padding: 0,
          minHeight: '100vh',
          background: 'linear-gradient(to bottom right, #0f172a, #1e293b)',
          color: 'white',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <LanguageProvider>
              <Navbar />
              {children}
              <FloatingSupport /> {/* 悬浮按钮 */}
            </LanguageProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
