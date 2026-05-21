'use client';
import { usePathname } from 'next/navigation';
import WalletConnect from './WalletConnect';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Navbar() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const linkStyle = (href: string) => ({
    padding: '8px 14px',
    borderRadius: '10px',
    fontWeight: pathname === href ? ('bold' as const) : '500',
    border: 'none',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block',
    background:
      pathname === href
        ? 'linear-gradient(135deg, #2563eb, #1d4ed8)'
        : 'rgba(255, 255, 255, 0.08)',
    color: 'white',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    whiteSpace: 'nowrap' as const,
  });

  return (
    <nav
      style={{
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(10px)',
        padding: '12px 16px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      }}
    >
      {/* 导航按钮组 */}
      <div
        className="nav-links"
        style={{ display: 'flex', gap: '6px', alignItems: 'center' }}
      >
        <a href="/" style={linkStyle('/')}>
          {t('buyNFT')}
        </a>
        <a href="/sell" style={linkStyle('/sell')}>
          {t('sellNFT')}
        </a>
        <a href="/my-orders" style={linkStyle('/my-orders')}>
          {t('myOrders')}
        </a>
        {/* 小地球放在“我的订单”右边 */}
        <LanguageSwitcher />
      </div>

      {/* Logo + 标题 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flex: '1 1 auto',
          justifyContent: 'center',
          minWidth: '200px',
          order: 0,
        }}
      >
        <img
          src="https://s3.uuu.ovh/2026/05/20/JrfjzWO6.png"
          alt="Logo"
          style={{ height: '36px', width: 'auto', marginRight: '10px' }}
        />
        <div
          style={{
            fontSize: '17px',
            fontWeight: 'bold',
            color: 'white',
            whiteSpace: 'nowrap',
          }}
        >
          {t('title')}
        </div>
      </div>

      {/* 钱包连接 */}
      <div style={{ order: 2, flexShrink: 0 }}>
        <WalletConnect />
      </div>

      <style
        jsx
      >{`@media (max-width: 768px) { .nav-links { order: 3; width: 100%; justify-content: center; margin-top: 10px; } }`}</style>
    </nav>
  );
}
