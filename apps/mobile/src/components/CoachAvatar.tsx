import React from 'react';
import type { CoachPersonality } from '@athleos/shared';

export interface CoachPreset {
  id: string;
  defaultName: string;
  role: string;
  bg: string;
  accent: string;
  initials: string;
  hair: string;
  skin: string;
  shirt: string;
}

export const COACH_AVATARS: CoachPreset[] = [
  {
    id: 'avatar-marcus',
    defaultName: 'Coach Marcus',
    role: 'Strength & Conditioning',
    bg: 'linear-gradient(135deg, #1E293B, #0F172A)',
    accent: '#E84C22',
    initials: 'CM',
    hair: '#1E1B18',
    skin: '#C68642',
    shirt: '#E84C22',
  },
  {
    id: 'avatar-tariq',
    defaultName: 'Coach Tariq',
    role: 'GCC Powerbuilding',
    bg: 'linear-gradient(135deg, #172554, #090D16)',
    accent: '#2563EB',
    initials: 'CT',
    hair: '#0F172A',
    skin: '#D4A373',
    shirt: '#2563EB',
  },
  {
    id: 'avatar-nadia',
    defaultName: 'Coach Nadia',
    role: 'Hypertrophy & Nutrition',
    bg: 'linear-gradient(135deg, #3B0764, #0F172A)',
    accent: '#F472B6',
    initials: 'CN',
    hair: '#271710',
    skin: '#E0AC69',
    shirt: '#F472B6',
  },
  {
    id: 'avatar-sergeant',
    defaultName: 'Sarge Viktor',
    role: 'No-Excuses Drill Coach',
    bg: 'linear-gradient(135deg, #450A0A, #0F172A)',
    accent: '#FF4D6D',
    initials: 'SV',
    hair: '#334155',
    skin: '#F1C27D',
    shirt: '#FF4D6D',
  },
  {
    id: 'avatar-kai',
    defaultName: 'Coach Kai',
    role: 'Sports Science & Recovery',
    bg: 'linear-gradient(135deg, #064E3B, #090D16)',
    accent: '#10B981',
    initials: 'CK',
    hair: '#111827',
    skin: '#E5B887',
    shirt: '#10B981',
  },
  {
    id: 'avatar-zara',
    defaultName: 'Coach Zara',
    role: 'Mindset & Lifestyle',
    bg: 'linear-gradient(135deg, #451A03, #0F172A)',
    accent: '#F59E0B',
    initials: 'CZ',
    hair: '#1C1917',
    skin: '#8D5524',
    shirt: '#F59E0B',
  },
];

export const COACH_PERSONALITIES: Array<{
  id: CoachPersonality;
  label: string;
  vibe: string;
  color: string;
  statusLine: string;
  sample: string;
}> = [
  {
    id: 'drill_sergeant',
    label: 'Angry / Drill Sergeant',
    vibe: 'Zero excuses · Tough love',
    color: '#FF4D6D',
    statusLine: 'Locked in · Zero excuses today',
    sample: '"Drop the excuses right now! Load the bar and earn your rest tonight."',
  },
  {
    id: 'high_energy',
    label: 'Hype Motivational',
    vibe: 'High voltage · PR energy',
    color: '#E84C22',
    statusLine: 'Fired up · Ready to crush PRs',
    sample: '"LET\'S GOOO!! Crank your playlist — today\'s got PR written all over it!"',
  },
  {
    id: 'supportive',
    label: 'Supportive Friend',
    vibe: 'Warm · Empathetic · Real',
    color: '#10B981',
    statusLine: 'Online · Always has your back',
    sample: '"Hey, take a breath — long days happen. Let\'s adjust today so you still win."',
  },
  {
    id: 'strict',
    label: 'Strict Pro',
    vibe: 'Championship discipline',
    color: '#F59E0B',
    statusLine: 'Dialed in · Championship focus',
    sample: '"Champions train when motivation disappears. Execute every set to the letter."',
  },
  {
    id: 'technical',
    label: 'Science Partner',
    vibe: 'Biomechanics & HRV nerd',
    color: '#2563EB',
    statusLine: 'Analyzing your recovery curve',
    sample: '"Your HRV supports full stimulus-to-fatigue volume today — anchor 165g protein."',
  },
  {
    id: 'calm',
    label: 'Calm Mentor',
    vibe: 'Stoic · Grounded · Steady',
    color: '#A855F7',
    statusLine: 'Steady pace · Long-term gains',
    sample: '"No rush today. Controlled reps, steady breathing, consistent fuel."',
  },
];

export const CoachAvatar: React.FC<{ avatar?: string; size?: number; online?: boolean }> = ({
  avatar = 'avatar-marcus',
  size = 44,
  online = false,
}) => {
  const isCustomImage = avatar.startsWith('data:image') || avatar.startsWith('http');
  const preset = COACH_AVATARS.find((a) => a.id === avatar) ?? COACH_AVATARS[0];

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {isCustomImage ? (
        <img
          src={avatar}
          alt="Coach"
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid var(--lime)',
          }}
        />
      ) : (
        <div
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: preset.bg,
            border: `2px solid ${preset.accent}`,
            overflow: 'hidden',
            display: 'grid',
            placeItems: 'center',
            boxShadow: `0 0 14px ${preset.accent}33`,
          }}
        >
          <svg width={size} height={size} viewBox="0 0 64 64">
            {/* Shoulders / Athletic Tank */}
            <path d="M10 64 C12 46 22 42 32 42 C42 42 52 46 54 64 Z" fill={preset.shirt} opacity="0.92" />
            <path d="M24 43 L32 51 L40 43" fill="none" stroke="#070A0F" strokeWidth="3" strokeLinecap="round" />
            {/* Neck & Head */}
            <rect x="27" y="34" width="10" height="10" rx="4" fill={preset.skin} />
            <circle cx="32" cy="25" r="12" fill={preset.skin} />
            {/* Hair */}
            <path d="M20 23 C20 13 44 13 44 23 C41 18 23 18 20 23 Z" fill={preset.hair} />
            {/* Subtle eyes & confident smile */}
            <circle cx="28" cy="25" r="1.4" fill="#0F172A" />
            <circle cx="36" cy="25" r="1.4" fill="#0F172A" />
            <path d="M28 30 Q32 33 36 30" fill="none" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
      )}

      {online && (
        <span
          style={{
            position: 'absolute',
            right: 1,
            bottom: 1,
            width: Math.max(10, Math.round(size * 0.24)),
            height: Math.max(10, Math.round(size * 0.24)),
            borderRadius: '50%',
            background: '#10B981',
            border: '2px solid #070A0F',
            boxShadow: '0 0 8px #10B981',
          }}
        />
      )}
    </div>
  );
};
