'use client';
import { useState, useEffect } from 'react';
import { useWriteContract, useReadContract } from 'wagmi';
import { erc721Abi } from 'viem';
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

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: '12px',
  border: '1px solid #334155',
  background: '#0f172a',
  color: 'white',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box' as const,
};

const selectStyle = {
  ...inputStyle,
  appearance: 'none' as const,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394a3b8' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 16px center',
  paddingRight: '40px',
};

const labelStyle = {
  display: 'block',
  fontSize: '14px',
  fontWeight: 'bold' as const,
  color: '#cbd5e1',
  marginBottom: '6px',
};

export default function ListNFT() {
  const { t } = useLanguage();
  const [nftContract, setNftContract] = useState(NFT_LIST[0].address);
  const [tokenId, setTokenId] = useState('');
  const [paymentToken, setPaymentToken] = useState(TOKEN_LIST[0].address);
  const [priceAmount, setPriceAmount] = useState('');
  const [status, setStatus] = useState<string>('');
  const [processing, setProcessing] = useState<
    'idle' | 'approving' | 'listing'
  >('idle');

  const selectedToken = TOKEN_LIST.find((t) => t.address === paymentToken);
  const decimals = selectedToken?.decimals ?? 18;

  let price = '';
  if (priceAmount) {
    try {
      const parsed = parseFloat(priceAmount);
      if (!isNaN(parsed) && parsed > 0) {
        price = BigInt(Math.round(parsed * 10 ** decimals)).toString();
      }
    } catch {}
  }

  const isCustomNFT = !NFT_LIST.some((nft) => nft.address === nftContract);

  const { data: approved, refetch: refetchApproved } = useReadContract({
    address: nftContract as `0x${string}`,
    abi: erc721Abi,
    functionName: 'getApproved',
    args: [BigInt(tokenId || '0')],
  });

  const needApproval = approved !== MARKETPLACE_ADDRESS;

  const { writeContractAsync: approveAsync } = useWriteContract();
  const { writeContractAsync: listAsync } = useWriteContract();

  useEffect(() => {
    refetchApproved();
  }, [tokenId, nftContract]);

  const handleMainAction = async () => {
    if (!price || processing !== 'idle') return;
    try {
      if (needApproval) {
        setProcessing('approving');
        setStatus(t('authorizing'));
        await approveAsync({
          address: nftContract as `0x${string}`,
          abi: erc721Abi,
          functionName: 'approve',
          args: [MARKETPLACE_ADDRESS, BigInt(tokenId)],
        });
        setStatus(t('approveSuccess'));
        await new Promise((resolve) => setTimeout(resolve, 2000));
        refetchApproved();
      }

      setProcessing('listing');
      setStatus(t('listingConfirm'));
      await listAsync({
        address: MARKETPLACE_ADDRESS,
        abi: marketplaceABI,
        functionName: 'listItem721',
        args: [nftContract, BigInt(tokenId), paymentToken, BigInt(price)],
      });
      setStatus(t('listSuccess'));
      setProcessing('idle');
      setPriceAmount('');
      setTokenId('');
    } catch (err: any) {
      setStatus(t('operationFailed') + (err.message || ''));
      setProcessing('idle');
    }
  };

  const primaryButton = {
    width: '100%',
    padding: '14px 20px',
    borderRadius: '12px',
    border: 'none',
    color: 'white',
    fontWeight: 'bold' as const,
    fontSize: '16px',
    cursor: 'pointer',
    background: 'linear-gradient(135deg, #22c55e, #10b981)',
  };

  const warningButton = {
    ...primaryButton,
    background: 'linear-gradient(135deg, #eab308, #f59e0b)',
  };

  let buttonText = t('list');
  let buttonStyle = { ...primaryButton };
  if (processing === 'approving') {
    buttonText = t('approving');
    buttonStyle = { ...warningButton, opacity: 0.8 };
  } else if (processing === 'listing') {
    buttonText = t('listing');
    buttonStyle = { ...primaryButton, opacity: 0.8 };
  } else if (needApproval && tokenId) {
    buttonText = t('approveAndList');
    buttonStyle = { ...warningButton };
  }

  return (
    <div
      style={{
        maxWidth: '500px',
        width: '100%',
        margin: '0 auto',
        background: 'linear-gradient(135deg, #1e293b, #0f172a)',
        borderRadius: '20px',
        padding: '24px 20px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
        border: '1px solid #334155',
        boxSizing: 'border-box',
      }}
    >
      <h2
        style={{
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold',
          marginBottom: '24px',
        }}
      >
        {t('listNFT')}
      </h2>

      <div style={{ marginBottom: '20px' }}>
        <label style={labelStyle}>{t('selectNFT')}</label>
        <select
          style={selectStyle}
          value={isCustomNFT ? 'custom' : nftContract}
          onChange={(e) => {
            const val = e.target.value;
            if (val === 'custom') setNftContract('');
            else setNftContract(val);
          }}
        >
          {NFT_LIST.map((nft) => (
            <option key={nft.address} value={nft.address}>
              {nft.name}
            </option>
          ))}
          <option value="custom">{t('customAddress')}</option>
        </select>
      </div>

      {isCustomNFT && (
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>{t('nftContractAddress')}</label>
          <input
            style={inputStyle}
            placeholder="0x..."
            value={nftContract}
            onChange={(e) => setNftContract(e.target.value)}
          />
        </div>
      )}

      <div style={{ marginBottom: '20px' }}>
        <label style={labelStyle}>{t('nftTokenId')}</label>
        <input
          style={inputStyle}
          placeholder={t('nftTokenIdPlaceholder')}
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={labelStyle}>{t('paymentToken')}</label>
        <select
          style={selectStyle}
          value={paymentToken}
          onChange={(e) => setPaymentToken(e.target.value)}
        >
          {TOKEN_LIST.map((token) => (
            <option key={token.address} value={token.address}>
              {token.symbol}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <label style={labelStyle}>{t('price')}</label>
        <input
          style={inputStyle}
          placeholder={t('pricePlaceholder')}
          value={priceAmount}
          onChange={(e) => setPriceAmount(e.target.value)}
        />
        {price && (
          <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '6px' }}>
            = {price} {t('weiUnit')}（{decimals} 位精度）
          </div>
        )}
      </div>

      <button
        style={{
          ...buttonStyle,
          opacity: !price || !tokenId || processing !== 'idle' ? 0.5 : 1,
          cursor:
            !price || !tokenId || processing !== 'idle'
              ? 'not-allowed'
              : 'pointer',
        }}
        disabled={!price || !tokenId || processing !== 'idle'}
        onClick={handleMainAction}
      >
        {buttonText}
      </button>

      {status && (
        <p
          style={{
            color: '#fde047',
            fontSize: '14px',
            marginTop: '16px',
            textAlign: 'center',
          }}
        >
          {status}
        </p>
      )}
    </div>
  );
}
