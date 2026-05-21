'use client';
import { useState } from 'react';
import { useAccount, useReadContract, useWriteContract } from 'wagmi';
import marketplaceABI from '@/contracts/ThreeGuestNFTSWAP.json';
import { useLanguage } from '@/contexts/LanguageContext';

const MARKETPLACE_ADDRESS = '0x256B7Dab0488b2aF1f8315351EedA2CD50f1c55E';

const TOKEN_LIST = [
  {
    symbol: 'DAI',
    address: '0x83fd06F0846d9D90B3016bF670Efe2E0B11cDe14',
    decimals: 18,
  },
  {
    symbol: 'LGNS',
    address: '0x4D1D808a081FdAc440703b3765FC61f8028C06B8',
    decimals: 9,
  },
  {
    symbol: 'A',
    address: '0xA921267c56B3a57696d6Fd7949c9FaD0A8E0c177',
    decimals: 18,
  },
];

const NFT_LIST = [
  {
    name: 'Awake NFT（觉醒治理NFT）',
    address: '0x58839f46bd0E3F4494E2BEB8ca93Da9352208615',
  },
  {
    name: '3Guest测试NFT',
    address: '0x1158f042884e6cF04CaCa72ab5db422F4b276878',
  },
];

function formatUnits(value: bigint, decimals: number): string {
  const divisor = 10n ** BigInt(decimals);
  const integerPart = value / divisor;
  const remainder = value % divisor;
  let fraction = remainder.toString().padStart(decimals, '0').slice(0, 6);
  fraction = fraction.replace(/0+$/, '');
  return fraction ? `${integerPart}.${fraction}` : integerPart.toString();
}

function getTokenInfo(address: string) {
  return TOKEN_LIST.find(
    (t) => t.address.toLowerCase() === address.toLowerCase()
  );
}

function getNFTName(address: string): string {
  const nft = NFT_LIST.find(
    (n) => n.address.toLowerCase() === address.toLowerCase()
  );
  return nft ? nft.name : address.slice(0, 6) + '...';
}

const cardStyle = {
  background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
  borderRadius: '16px',
  padding: '20px 16px',
  boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
  border: '1px solid #334155',
  marginBottom: '20px',
  width: '100%',
  boxSizing: 'border-box' as const,
};

export default function MyOrders() {
  const { t } = useLanguage();
  const { address } = useAccount();
  if (!address)
    return (
      <p style={{ color: '#94a3b8', padding: '0 8px' }}>{t('pleaseConnect')}</p>
    );

  return (
    <div style={{ padding: '0 8px' }}>
      <SellOrders t={t} />
    </div>
  );
}

function SellOrders({ t }: { t: (key: string) => string }) {
  const { address } = useAccount();
  const { data: count } = useReadContract({
    address: MARKETPLACE_ADDRESS,
    abi: marketplaceABI,
    functionName: 'getListings721Count',
  });
  const total = count ? Number(count) : 0;
  const listingIds = Array.from({ length: total }, (_, i) => total - 1 - i);

  return (
    <div>
      {listingIds.map((id) => (
        <SellRow key={id} listingId={id} t={t} />
      ))}
    </div>
  );
}

function SellRow({
  listingId,
  t,
}: {
  listingId: number;
  t: (key: string) => string;
}) {
  const { address } = useAccount();
  const { data: listing } = useReadContract({
    address: MARKETPLACE_ADDRESS,
    abi: marketplaceABI,
    functionName: 'getListing721',
    args: [listingId],
  });

  const { writeContractAsync: cancelAsync } = useWriteContract();
  const [cancelStatus, setCancelStatus] = useState('');

  if (!listing || listing.seller.toLowerCase() !== address?.toLowerCase())
    return null;

  const isActive = listing.isActive;
  const isExpired = listing.listedAt
    ? BigInt(listing.listedAt) + BigInt(7 * 86400) <
      BigInt(Math.floor(Date.now() / 1000))
    : false;
  const statusText = isActive
    ? isExpired
      ? t('expired')
      : t('selling')
    : t('delisted');

  const handleCancel = async () => {
    try {
      setCancelStatus(t('cancelling'));
      await cancelAsync({
        address: MARKETPLACE_ADDRESS,
        abi: marketplaceABI,
        functionName: 'cancelListing721',
        args: [listingId],
      });
      setCancelStatus(t('cancelled'));
    } catch (err: any) {
      setCancelStatus(t('cancelFailed') + (err.message || ''));
    }
  };

  const tokenInfo = getTokenInfo(listing.paymentToken);
  const displayToken = tokenInfo
    ? tokenInfo.symbol
    : listing.paymentToken.slice(0, 6) + '...';
  const decimals = tokenInfo?.decimals ?? 18;
  const priceDisplay = listing.price
    ? formatUnits(listing.price, decimals)
    : '?';
  const nftName = getNFTName(listing.nftContract);

  return (
    <div style={cardStyle}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '12px',
          flexWrap: 'wrap',
          gap: '6px',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <span
            style={{
              background: '#2563eb',
              color: 'white',
              padding: '2px 10px',
              borderRadius: '999px',
              fontSize: '12px',
            }}
          >
            #{listingId}
          </span>
          <span
            style={{
              padding: '2px 10px',
              borderRadius: '999px',
              fontSize: '12px',
              background:
                statusText === t('selling')
                  ? '#166534'
                  : statusText === t('expired')
                  ? '#854d0e'
                  : '#374151',
              color:
                statusText === t('selling')
                  ? '#86efac'
                  : statusText === t('expired')
                  ? '#fde047'
                  : '#9ca3af',
            }}
          >
            {statusText}
          </span>
        </div>
        <span style={{ color: '#94a3b8', fontSize: '12px' }}>
          {displayToken}
        </span>
      </div>
      <h3
        style={{
          color: 'white',
          fontWeight: 'bold',
          fontSize: '18px',
          marginBottom: '8px',
        }}
      >
        {nftName}
      </h3>
      <p style={{ color: '#cbd5e1', fontSize: '15px', marginBottom: '4px' }}>
        {t('nftNumber')}
        {listing.tokenId?.toString()}
      </p>
      <p
        style={{
          color: '#4ade80',
          fontWeight: 'bold',
          fontSize: '22px',
          marginBottom: '14px',
        }}
      >
        {priceDisplay} {displayToken}
      </p>
      {isActive && !isExpired && (
        <button
          onClick={handleCancel}
          style={{
            width: '100%',
            padding: '12px 16px',
            borderRadius: '12px',
            border: 'none',
            background: '#ef4444',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '15px',
            cursor: 'pointer',
          }}
        >
          {t('cancelListing')}
        </button>
      )}
      {cancelStatus && (
        <p
          style={{
            color: '#fde047',
            fontSize: '13px',
            marginTop: '10px',
            textAlign: 'center',
          }}
        >
          {cancelStatus}
        </p>
      )}
    </div>
  );
}
