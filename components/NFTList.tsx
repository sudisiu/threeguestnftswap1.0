'use client';
import { useState } from 'react';
import {
  useReadContract,
  useWriteContract,
  useAccount,
  useWatchContractEvent,
} from 'wagmi';
import { erc20Abi } from 'viem';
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

// 缩小后的卡片样式
const cardStyle = {
  background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
  borderRadius: '14px',
  padding: '16px',
  boxShadow: '0 6px 20px rgba(0,0,0,0.5)',
  border: '1px solid #334155',
  marginBottom: '16px',
};

export default function NFTList() {
  const { t } = useLanguage();
  const [refreshKey, setRefreshKey] = useState(0);

  useWatchContractEvent({
    address: MARKETPLACE_ADDRESS,
    abi: marketplaceABI,
    eventName: 'ItemListed721',
    onLogs() {
      setRefreshKey((prev) => prev + 1);
    },
  });

  useWatchContractEvent({
    address: MARKETPLACE_ADDRESS,
    abi: marketplaceABI,
    eventName: 'ItemBought721',
    onLogs() {
      setRefreshKey((prev) => prev + 1);
    },
  });

  const { data: count } = useReadContract({
    address: MARKETPLACE_ADDRESS,
    abi: marketplaceABI,
    functionName: 'getListings721Count',
  });

  const total = count ? Number(count) : 0;
  const listingIds = Array.from({ length: total }, (_, i) => i);

  return (
    <div
      key={refreshKey}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '16px',
        marginTop: '16px',
      }}
    >
      {listingIds.map((id) => (
        <ListingCard key={id} listingId={id} t={t} />
      ))}
    </div>
  );
}

function ListingCard({
  listingId,
  t,
}: {
  listingId: number;
  t: (key: string) => string;
}) {
  const { data: listing, isLoading } = useReadContract({
    address: MARKETPLACE_ADDRESS,
    abi: marketplaceABI,
    functionName: 'getListing721',
    args: [listingId],
  });

  if (isLoading) return <div style={cardStyle}>{t('loading')}</div>;
  if (!listing || !listing.isActive) return null;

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
        }}
      >
        <span
          style={{
            background: '#2563eb',
            color: 'white',
            padding: '2px 8px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: 'bold',
          }}
        >
          #{listingId}
        </span>
        <span style={{ color: '#94a3b8', fontSize: '11px' }}>
          {displayToken}
        </span>
      </div>
      <h3
        style={{
          color: 'white',
          fontWeight: 'bold',
          fontSize: '16px',
          marginBottom: '6px',
        }}
      >
        {nftName}
      </h3>
      <p style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '2px' }}>
        {t('nftNumber')}
        {listing.tokenId?.toString()}
      </p>
      <p
        style={{
          color: '#4ade80',
          fontWeight: 'bold',
          fontSize: '20px',
          marginBottom: '12px',
        }}
      >
        {priceDisplay} {displayToken}
      </p>
      <p style={{ color: '#64748b', fontSize: '11px', marginBottom: '12px' }}>
        {t('seller')}: {listing.seller?.slice(0, 6)}...
        {listing.seller?.slice(-4)}
      </p>
      <BuySection listingId={listingId} listing={listing} t={t} />
    </div>
  );
}

function BuySection({
  listingId,
  listing,
  t,
}: {
  listingId: number;
  listing: any;
  t: (key: string) => string;
}) {
  const { address: buyer } = useAccount();
  const [buyStatus, setBuyStatus] = useState('');
  const [processing, setProcessing] = useState<'idle' | 'approving' | 'buying'>(
    'idle'
  );

  const isSeller = buyer?.toLowerCase() === listing.seller?.toLowerCase();
  const isERC20 =
    listing.paymentToken !== '0x0000000000000000000000000000000000000000';

  const { data: allowance } = useReadContract({
    address: isERC20 ? listing.paymentToken : undefined,
    abi: erc20Abi,
    functionName: 'allowance',
    args: buyer ? [buyer, MARKETPLACE_ADDRESS] : undefined,
  });

  const needApproval =
    isERC20 && allowance !== undefined && allowance < listing.price;

  const { writeContractAsync: approveAsync } = useWriteContract();
  const { writeContractAsync: buyAsync } = useWriteContract();

  const handleBuy = async () => {
    if (processing !== 'idle') return;
    try {
      if (needApproval) {
        setProcessing('approving');
        setBuyStatus(t('authorizeToken'));
        await approveAsync({
          address: listing.paymentToken,
          abi: erc20Abi,
          functionName: 'approve',
          args: [MARKETPLACE_ADDRESS, listing.price],
        });
        setBuyStatus(t('authorizeSuccess'));
      }
      setProcessing('buying');
      await buyAsync({
        address: MARKETPLACE_ADDRESS,
        abi: marketplaceABI,
        functionName: 'buyItem721',
        args: [BigInt(listingId)],
      });
      setBuyStatus(t('buySuccess'));
      setProcessing('idle');
    } catch (err: any) {
      setBuyStatus(t('buyFailed') + (err.message || ''));
      setProcessing('idle');
    }
  };

  if (!buyer)
    return (
      <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '6px' }}>
        {t('pleaseConnect')}
      </p>
    );
  if (isSeller)
    return (
      <p style={{ color: '#60a5fa', fontSize: '13px', marginTop: '6px' }}>
        {t('yourOwnListing')}
      </p>
    );

  const isExpired = listing.listedAt
    ? BigInt(listing.listedAt) + BigInt(7 * 86400) <
      BigInt(Math.floor(Date.now() / 1000))
    : false;
  if (isExpired)
    return (
      <p style={{ color: '#f87171', fontSize: '13px', marginTop: '6px' }}>
        {t('alreadyExpired')}
      </p>
    );

  let btnText = t('buy');
  let btnBg = 'linear-gradient(135deg, #22c55e, #10b981)';
  if (processing === 'approving') {
    btnText = t('approving');
    btnBg = '#eab308';
  } else if (processing === 'buying') {
    btnText = t('buying');
    btnBg = '#3b82f6';
  } else if (needApproval) {
    btnText = t('approveAndBuy');
    btnBg = 'linear-gradient(135deg, #eab308, #f97316)';
  }

  return (
    <div style={{ marginTop: '8px' }}>
      <button
        style={{
          width: '100%',
          padding: '8px 12px',
          borderRadius: '10px',
          border: 'none',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '13px',
          cursor: 'pointer',
          background: btnBg,
          opacity: processing !== 'idle' ? 0.7 : 1,
        }}
        disabled={processing !== 'idle'}
        onClick={handleBuy}
      >
        {btnText}
      </button>
      {buyStatus && (
        <p
          style={{
            color: '#fde047',
            fontSize: '11px',
            marginTop: '6px',
            textAlign: 'center',
          }}
        >
          {buyStatus}
        </p>
      )}
    </div>
  );
}
