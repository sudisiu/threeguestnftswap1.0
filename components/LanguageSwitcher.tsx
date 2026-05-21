'use client';
import { useState, useRef, useEffect } from 'react';
import { useLanguage, Language } from '@/contexts/LanguageContext';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  const languages: { code: Language; label: string }[] = [
    { code: 'zh', label: '简体中文' },
    { code: 'en', label: 'English' },
  ];

  return (
    <div ref={menuRef} style={{ position: 'relative' }}>
      <button
        onClick={() => setShowMenu(!showMenu)}
        style={{
          background: 'rgba(255, 255, 255, 0.08)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          width: '34px',
          height: '34px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '18px',
          padding: 0,
        }}
        title="Switch Language / 切换语言"
      >
        🌐
      </button>

      {showMenu && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0, // 菜单向右展开
            marginTop: '8px',
            background: '#1e293b',
            borderRadius: '12px',
            border: '1px solid #334155',
            boxShadow: '0 10px 25px rgba(0,0,0,0.7)',
            overflow: 'hidden',
            minWidth: '140px',
            zIndex: 100,
          }}
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                setLanguage(lang.code);
                setShowMenu(false);
              }}
              style={{
                width: '100%',
                padding: '10px 16px',
                background:
                  language === lang.code
                    ? 'rgba(37, 99, 235, 0.3)'
                    : 'transparent',
                color: 'white',
                border: 'none',
                fontSize: '14px',
                cursor: 'pointer',
                textAlign: 'left',
                fontWeight: language === lang.code ? 'bold' : 'normal',
              }}
              onMouseEnter={(e) => {
                if (language !== lang.code)
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
              }}
              onMouseLeave={(e) => {
                if (language !== lang.code)
                  e.currentTarget.style.background = 'transparent';
              }}
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
