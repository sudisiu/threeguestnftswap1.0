'use client';
import { useEffect, useState, useRef } from 'react';
import { useAccount, useConnect, useDisconnect, useSwitchChain } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { anubis } from '@/config/chains';
import { useLanguage } from '@/contexts/LanguageContext';

export default function WalletConnect() {
  const { address, isConnected, chainId } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const [mounted, setMounted] = useState(false);
  const [showDisconnect, setShowDisconnect] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowDisconnect(false);
      }
    }
    if (showDisconnect) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDisconnect]);

  if (!mounted) {
    return (
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.1)',
          color: 'white',
          padding: '6px 14px',
          borderRadius: '10px',
          fontSize: '13px',
          fontWeight: 'bold',
        }}
      >
        {t('connectWallet')}
      </div>
    );
  }

  if (isConnected && chainId !== anubis.id) {
    return (
      <button
        onClick={() => switchChain({ chainId: anubis.id })}
        style={{
          background: 'linear-gradient(135deg, #eab308, #f59e0b)',
          color: 'black',
          padding: '6px 14px',
          borderRadius: '10px',
          border: 'none',
          fontWeight: 'bold',
          fontSize: '13px',
          cursor: 'pointer',
        }}
      >
        {t('switchToAnubis')}
      </button>
    );
  }

  if (isConnected) {
    return (
      <div ref={menuRef} style={{ position: 'relative' }}>
        <div
          onClick={() => setShowDisconnect(!showDisconnect)}
          style={{
            background: 'linear-gradient(135deg, #b91c1c, #7f1d1d)',
            color: '#fecaca',
            padding: '5px 12px',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 700,
            fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
            letterSpacing: '0.2px',
            boxShadow: '0 3px 8px rgba(185, 28, 28, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          {address?.slice(0, 6)}...{address?.slice(-4)}
        </div>

        {showDisconnect && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '8px',
              background: '#1e293b',
              borderRadius: '12px',
              border: '1px solid #334155',
              boxShadow: '0 10px 25px rgba(0,0,0,0.7)',
              overflow: 'hidden',
              minWidth: '120px',
              zIndex: 100,
            }}
          >
            <button
              onClick={() => {
                disconnect();
                setShowDisconnect(false);
              }}
              style={{
                width: '100%',
                padding: '10px 16px',
                background: 'transparent',
                color: '#fca5a5',
                border: 'none',
                fontSize: '13px',
                fontWeight: 'bold',
                cursor: 'pointer',
                textAlign: 'center',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = 'rgba(239,68,68,0.2)')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = 'transparent')
              }
            >
              {t('disconnect')}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => connect({ connector: injected() })}
      style={{
        background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
        color: 'white',
        padding: '6px 16px',
        borderRadius: '10px',
        border: 'none',
        fontWeight: 'bold',
        fontSize: '13px',
        cursor: 'pointer',
        boxShadow: '0 3px 10px rgba(37, 99, 235, 0.3)',
      }}
    >
      {t('connectWallet')}
    </button>
  );
}
