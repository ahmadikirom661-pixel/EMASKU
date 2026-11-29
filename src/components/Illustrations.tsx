import React from 'react';
import type { IllustrationKey } from '../config/gameConfig';

export function MascotAvatar({
  mood = 'idle',
  className = 'w-16 h-16',
}: {
  mood?: 'idle' | 'happy' | 'encourage' | 'celebrate';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Background circle */}
      <circle cx="48" cy="48" r="44" fill="#E6F2EC" stroke="#047857" strokeWidth="2" />
      {/* Explorer scarf / collar */}
      <path d="M24 80C28 67 37 62 48 62C59 62 68 67 72 80" fill="#047857" />
      <path d="M38 64L48 73L58 64" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {/* Face */}
      <circle cx="48" cy="46" r="19" fill="#F6D5B8" />
      {/* Explorer cap */}
      <path d="M28 40C28 28 37 21 48 21C59 21 68 28 68 40H28Z" fill="#065F46" />
      <path d="M23 40H73C73 42.5 70 44 66 44H30C26 44 23 42.5 23 40Z" fill="#047857" />
      {/* Leaf emblem on cap */}
      <path d="M48 26C52 26 55 29 55 33C51 33 48 30 48 26Z" fill="#FBBF24" />
      <path d="M48 26C44 26 41 29 41 33C45 33 48 30 48 26Z" fill="#34D399" />
      {/* Eyes */}
      {mood === 'celebrate' ? (
        <>
          <path d="M38 46C39.5 43.5 42.5 43.5 44 46" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M52 46C53.5 43.5 56.5 43.5 58 46" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="41" cy="46" r="2.4" fill="#1E293B" />
          <circle cx="55" cy="46" r="2.4" fill="#1E293B" />
        </>
      )}
      {/* Mouth */}
      {mood === 'happy' || mood === 'celebrate' ? (
        <path d="M41 53C43 56.5 53 56.5 55 53" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" />
      ) : mood === 'encourage' ? (
        <path d="M43 54.5C45.5 53.5 50.5 53.5 53 54.5" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M42 53.5C44.5 55.5 51.5 55.5 54 53.5" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {/* Cheeks */}
      <circle cx="35" cy="50" r="2.5" fill="#F59E0B" fillOpacity="0.28" />
      <circle cx="61" cy="50" r="2.5" fill="#F59E0B" fillOpacity="0.28" />
    </svg>
  );
}

export function ChallengeIllustration({
  type,
  className = 'w-full h-36',
}: {
  type: IllustrationKey;
  className?: string;
}) {
  switch (type) {
    case 'globe-amanah':
      return (
        <svg viewBox="0 0 280 120" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bg-globe" x1="0" y1="0" x2="280" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#DCFCE7" />
            </linearGradient>
          </defs>
          <rect width="280" height="120" rx="14" fill="url(#bg-globe)" />
          <circle cx="140" cy="60" r="38" fill="#38BDF8" fillOpacity="0.25" stroke="#0284C7" strokeWidth="2.2" />
          <path d="M118 46C125 38 138 36 146 42C152 46 156 54 148 61C142 66 144 74 138 78C128 80 116 70 116 58C116 53 116 49 118 46Z" fill="#10B981" fillOpacity="0.85" />
          <path d="M156 50C162 48 170 53 171 61C171 68 164 74 157 72C152 70 151 62 154 56C155 53 155 51 156 50Z" fill="#059669" fillOpacity="0.9" />
          <path d="M88 78C98 92 120 98 140 98C160 98 182 92 192 78" stroke="#0D9488" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="212" cy="30" r="10" fill="#FBBF24" fillOpacity="0.8" />
          <circle cx="62" cy="34" r="5" fill="#6366F1" fillOpacity="0.4" />
          <path d="M72 44L78 38L84 44" stroke="#047857" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M78 38V54" stroke="#047857" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'quran-baqarah':
      return (
        <svg viewBox="0 0 280 120" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bg-quran" x1="0" y1="0" x2="280" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ECFDF5" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="280" height="120" rx="14" fill="url(#bg-quran)" />
          <path d="M74 34C96 30 120 34 140 44C160 34 184 30 206 34V86C184 82 160 86 140 96C120 86 96 82 74 86V34Z" fill="#FFFFFF" stroke="#047857" strokeWidth="2.2" />
          <line x1="140" y1="44" x2="140" y2="96" stroke="#0D9488" strokeWidth="2" />
          <line x1="86" y1="48" x2="128" y2="52" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="86" y1="60" x2="128" y2="64" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="86" y1="72" x2="118" y2="75" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="152" y1="52" x2="194" y2="48" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="152" y1="64" x2="194" y2="60" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="152" y1="75" x2="184" y2="72" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="140" cy="22" r="7" fill="#F59E0B" fillOpacity="0.85" />
        </svg>
      );
    case 'scale-justice':
      return (
        <svg viewBox="0 0 280 120" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bg-scale" x1="0" y1="0" x2="280" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#E0E7FF" />
            </linearGradient>
          </defs>
          <rect width="280" height="120" rx="14" fill="url(#bg-scale)" />
          <line x1="140" y1="24" x2="140" y2="94" stroke="#4338CA" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="116" y="94" width="48" height="7" rx="3.5" fill="#4338CA" />
          <line x1="86" y1="38" x2="194" y2="38" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          <path d="M86 38L72 68H100L86 38Z" stroke="#475569" strokeWidth="1.8" />
          <path d="M68 68C70 76 102 76 104 68H68Z" fill="#F59E0B" />
          <path d="M194 38L180 68H208L194 38Z" stroke="#475569" strokeWidth="1.8" />
          <path d="M176 68C178 76 210 76 212 68H176Z" fill="#10B981" />
          <circle cx="140" cy="38" r="5.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );
    case 'forest-balance':
      return (
        <svg viewBox="0 0 280 120" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bg-forest" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#DCFCE7" />
            </linearGradient>
          </defs>
          <rect width="280" height="120" rx="14" fill="url(#bg-forest)" />
          <path d="M0 95C50 86 110 98 160 90C210 82 245 92 280 88V120H0V95Z" fill="#6EE7B7" />
          <rect x="76" y="64" width="8" height="28" rx="2" fill="#78350F" />
          <circle cx="80" cy="52" r="18" fill="#10B981" />
          <rect x="136" y="54" width="10" height="38" rx="2" fill="#78350F" />
          <circle cx="141" cy="42" r="22" fill="#047857" />
          <rect x="196" y="68" width="8" height="24" rx="2" fill="#78350F" />
          <circle cx="200" cy="56" r="15" fill="#14B8A6" />
          <circle cx="234" cy="28" r="11" fill="#FBBF24" />
          {/* Colorful wildflowers */}
          <circle cx="48" cy="102" r="4" fill="#F43F5E" />
          <circle cx="110" cy="104" r="3.5" fill="#F59E0B" />
          <circle cx="174" cy="100" r="4" fill="#A855F7" />
          <circle cx="232" cy="103" r="3.5" fill="#0EA5E9" />
        </svg>
      );
    case 'school-action':
      return (
        <svg viewBox="0 0 280 120" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bg-school" x1="0" y1="0" x2="280" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFEDD5" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="280" height="120" rx="14" fill="url(#bg-school)" />
          <rect x="84" y="46" width="112" height="50" rx="4" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2" />
          <path d="M74 48L140 24L206 48H74Z" fill="#EA580C" />
          <rect x="128" y="66" width="24" height="30" rx="2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <rect x="96" y="58" width="18" height="16" rx="2" fill="#7DD3FC" />
          <rect x="166" y="58" width="18" height="16" rx="2" fill="#7DD3FC" />
          <rect x="216" y="72" width="20" height="24" rx="3" fill="#10B981" />
          <path d="M222 84L226 79L230 84" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="30" r="9" fill="#FBBF24" />
        </svg>
      );
    case 'water-conservation':
      return (
        <svg viewBox="0 0 280 120" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bg-water" x1="0" y1="0" x2="280" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#CFFAFE" />
            </linearGradient>
          </defs>
          <rect width="280" height="120" rx="14" fill="url(#bg-water)" />
          <path d="M140 22C140 22 114 54 114 71C114 85.4 125.6 97 140 97C154.4 97 166 85.4 166 71C166 54 140 22 140 22Z" fill="#0EA5E9" fillOpacity="0.28" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M128 73C128 79.6 133.4 85 140 85" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M140 52C148 52 152 60 150 68C142 68 136 62 140 52Z" fill="#10B981" />
          <circle cx="74" cy="40" r="6" fill="#38BDF8" fillOpacity="0.5" />
          <circle cx="206" cy="82" r="5" fill="#14B8A6" fillOpacity="0.5" />
        </svg>
      );
  }
}

export function BadgeIcon({
  iconType,
  unlocked,
}: {
  iconType: 'seedling' | 'flame' | 'star' | 'globe' | 'crown';
  unlocked: boolean;
}) {
  const paletteMap = {
    seedling: { bg: '#DCFCE7', stroke: '#047857', accent: '#F59E0B' },
    flame: { bg: '#FFEDD5', stroke: '#C2410C', accent: '#F97316' },
    star: { bg: '#FEF3C7', stroke: '#B45309', accent: '#FBBF24' },
    globe: { bg: '#E0F2FE', stroke: '#0369A1', accent: '#0EA5E9' },
    crown: { bg: '#E0E7FF', stroke: '#4338CA', accent: '#F59E0B' },
  };
  const pal = paletteMap[iconType];
  const bg = unlocked ? pal.bg : '#F1F5F9';
  const stroke = unlocked ? pal.stroke : '#94A3B8';
  const accent = unlocked ? pal.accent : '#CBD5E1';

  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-11 h-11 shrink-0" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill={bg} stroke={stroke} strokeWidth="2.2" />
      {iconType === 'seedling' && (
        <>
          <path d="M24 34V22" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 23C24 17 30 14 34 15C34 21 29 24 24 23Z" fill={stroke} />
          <path d="M24 26C24 21 18 18 14 19C14 25 19 27 24 26Z" fill={accent} />
        </>
      )}
      {iconType === 'flame' && (
        <path
          d="M25 12C25 12 32 18 32 25C32 29.4 28.4 33 24 33C19.6 33 16 29.4 16 25C16 21 19 18 20 17C20 20 22 21 23 20C24 18 23 15 25 12Z"
          fill={accent}
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
      {iconType === 'star' && (
        <path
          d="M24 13L27.2 19.6L34.5 20.6L29.2 25.7L30.5 33L24 29.5L17.5 33L18.8 25.7L13.5 20.6L20.8 19.6L24 13Z"
          fill={accent}
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
      {iconType === 'globe' && (
        <>
          <circle cx="24" cy="24" r="10" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <ellipse cx="24" cy="24" rx="4.5" ry="10" stroke={accent} strokeWidth="1.8" />
          <line x1="14" y1="24" x2="34" y2="24" stroke={stroke} strokeWidth="1.6" />
        </>
      )}
      {iconType === 'crown' && (
        <path
          d="M14 31L16 19L21 24L24 16L27 24L32 19L34 31H14Z"
          fill={accent}
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
