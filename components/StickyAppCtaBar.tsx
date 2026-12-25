import Link from 'next/link'
import { useEffect, useState } from 'react'
import { APP_STORE_URL, CAFE_BAZAAR_URL, GOOGLE_PLAY_URL } from '../lib/app-links'
import { type SiteLanguage } from '../lib/site-language'

interface StickyAppCtaBarProps {
  language: SiteLanguage
}

const DISMISS_KEY = 'calkilo_sticky_cta_dismissed_v1'

export default function StickyAppCtaBar({ language }: StickyAppCtaBarProps) {
  const [visible, setVisible] = useState(false)
  const [platform, setPlatform] = useState<'ios' | 'android' | 'other'>('other')

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      if (window.sessionStorage.getItem(DISMISS_KEY) === '1') return
    } catch {
      // Ignore storage restrictions.
    }

    const ua = navigator.userAgent.toLowerCase()
    const detected: 'ios' | 'android' | 'other' = /iphone|ipad|ipod/.test(ua)
      ? 'ios'
      : /android/.test(ua)
        ? 'android'
        : 'other'
    setPlatform(detected)

    const onScroll = () => {
      if (window.scrollY > 260 && window.innerWidth <= 920) {
        setVisible(true)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  const isFa = language === 'fa'
  const storeHref = platform === 'ios'
    ? APP_STORE_URL
    : platform === 'android'
      ? (isFa ? CAFE_BAZAAR_URL : GOOGLE_PLAY_URL)
      : (isFa ? '/fa/#download' : '/#download')
  const storeLabel = platform === 'ios'
    ? (isFa ? 'دانلود از App Store' : 'Get on App Store')
    : platform === 'android'
      ? (isFa ? 'دانلود از کافه‌بازار' : 'Get on Google Play')
      : (isFa ? 'دانلود رایگان اپ' : 'Download Free')

  const dismiss = () => {
    setVisible(false)
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // Ignore storage restrictions.
    }
  }

  return (
    <aside
      aria-label={isFa ? 'پیشنهاد سریع کالکیلو' : 'Quick Calkilo App Bar'}
      style={{
        position: 'fixed',
        left: '12px',
        right: '12px',
        bottom: '12px',
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        padding: '10px 12px',
        borderRadius: '16px',
        background: '#102218',
        color: '#ffffff',
        boxShadow: '0 10px 28px rgba(16, 34, 24, 0.28)',
      }}
    >
      <div style={{ minWidth: 0 }}>
        <strong style={{ display: 'block', fontSize: '0.9rem', lineHeight: 1.25 }}>
          {isFa ? 'کالری‌شماری سریع با عکس در کالکیلو' : 'Snap food photos with Calkilo'}
        </strong>
        <Link
          href={isFa ? '/fa/quiz/' : '/quiz/'}
          style={{ color: '#72e89a', fontSize: '0.8rem', textDecoration: 'underline' }}
        >
          {isFa ? 'یا تست ۶۰ ثانیه‌ای برنامه کاهش وزن ←' : 'Or get your 60-sec calorie plan →'}
        </Link>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {storeHref.startsWith('http') ? (
          <a
            href={storeHref}
            target="_blank"
            rel="noreferrer"
            className="lp-btn lp-btn--solid"
            style={{ padding: '8px 12px', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
          >
            {storeLabel}
          </a>
        ) : (
          <Link
            href={storeHref}
            className="lp-btn lp-btn--solid"
            style={{ padding: '8px 12px', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
          >
            {storeLabel}
          </Link>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label={isFa ? 'بستن' : 'Dismiss'}
          style={{
            background: 'transparent',
            border: 0,
            color: '#cbd5e1',
            fontSize: '1.1rem',
            cursor: 'pointer',
            padding: '4px 6px',
            lineHeight: 1,
          }}
        >
          ×
        </button>
      </div>
    </aside>
  )
}
