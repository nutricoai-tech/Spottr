import React from 'react';

export const ReadinessRing: React.FC<{ score: number; band: string }> = ({ score, band }) => {
  const color = band === 'green' ? 'var(--emerald)' : band === 'amber' ? 'var(--amber)' : 'var(--coral)';
  const r = 46;
  const circ = 2 * Math.PI * r;
  const dash = circ * (Math.min(100, Math.max(0, score)) / 100);

  return (
    <div style={{ position: 'relative', width: 112, height: 112, flexShrink: 0 }}>
      <svg width="112" height="112" viewBox="0 0 112 112">
        <circle cx="56" cy="56" r={r} fill="none" stroke="var(--border-subtle)" strokeWidth="9" />
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          transform="rotate(-90 56 56)"
          style={{ transition: 'stroke-dasharray 0.7s cubic-bezier(0.2, 0.8, 0.2, 1)' }}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span className="display-font tabular" style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
          {score}
        </span>
        <span style={{ fontSize: 10, fontWeight: 800, color, textTransform: 'uppercase', marginTop: 2 }}>
          {band}
        </span>
      </div>
    </div>
  );
};

export const MacroRings: React.FC<{
  kcalPct: number;
  proPct: number;
  carbPct: number;
}> = ({ kcalPct, proPct, carbPct }) => {
  const ring = (r: number, pct: number, color: string) => {
    const c = 2 * Math.PI * r;
    const d = c * (Math.min(100, Math.max(4, pct)) / 100);
    return (
      <>
        <circle cx="56" cy="56" r={r} fill="none" stroke="var(--border-subtle)" strokeWidth="7" />
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${d} ${c}`}
          transform="rotate(-90 56 56)"
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
      </>
    );
  };

  return (
    <svg width="112" height="112" viewBox="0 0 112 112" style={{ flexShrink: 0 }}>
      {ring(48, kcalPct, 'var(--lime)')}
      {ring(37, proPct, 'var(--blue)')}
      {ring(26, carbPct, 'var(--amber)')}
      <text x="56" y="60" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800" fontFamily="Space Grotesk">
        {kcalPct}%
      </text>
    </svg>
  );
};

export const WeightChart: React.FC<{ points: Array<{ date?: string; weightKg: number }> }> = ({ points }) => {
  const safe = points.length >= 2 ? points : [{ weightKg: 82.4 }, { weightKg: 82.1 }, { weightKg: 81.9 }, { weightKg: 82.0 }];
  const vals = safe.map((p) => p.weightKg);
  const min = Math.min(...vals) - 0.5;
  const max = Math.max(...vals) + 0.5;
  const w = 340;
  const h = 110;
  const coords = safe.map((p, i) => {
    const x = 16 + (i / (safe.length - 1)) * (w - 32);
    const y = h - 18 - ((p.weightKg - min) / (max - min || 1)) * (h - 34);
    return { x, y, val: p.weightKg };
  });
  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const area = `${line} L ${coords[coords.length - 1].x} ${h - 10} L ${coords[0].x} ${h - 10} Z`;

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="wtGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--lime)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--lime)" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#wtGrad)" />
      <path d={line} fill="none" stroke="var(--lime)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {coords.map((c, i) => (
        <g key={i}>
          <circle cx={c.x} cy={c.y} r="4.5" fill="var(--bg-surface)" stroke="var(--lime)" strokeWidth="2.5" />
          {i === coords.length - 1 && (
            <text x={c.x} y={c.y - 10} textAnchor="end" fill="var(--text-primary)" fontSize="11" fontWeight="800">
              {c.val} kg
            </text>
          )}
        </g>
      ))}
    </svg>
  );
};

export const MuscleTag: React.FC<{ muscle: string }> = ({ muscle }) => (
  <span
    style={{
      fontSize: 10,
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
      padding: '3px 8px',
      borderRadius: 999,
      background: 'var(--bg-elevated)',
      color: 'var(--text-primary)',
      border: '1px solid var(--border-strong)',
    }}
  >
    {muscle.replace(/_/g, ' ')}
  </span>
);

export const MuscleEnergyMap: React.FC = () => {
  const groups = [
    { name: 'Chest', pct: 92, bar: '#E84C22', sets: '14 sets' },
    { name: 'Back', pct: 85, bar: '#2563EB', sets: '16 sets' },
    { name: 'Quads & Glutes', pct: 76, bar: '#D97706', sets: '12 sets' },
    { name: 'Shoulders & Arms', pct: 88, bar: '#059669', sets: '14 sets' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {groups.map((g) => (
        <div key={g.name}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ width: 9, height: 9, borderRadius: 99, background: g.bar, display: 'inline-block' }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{g.name}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>· {g.sets}</span>
            </div>
            <span
              className="tabular"
              style={{
                fontSize: 11,
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: 999,
                background: g.bar,
                color: '#ffffff',
              }}
            >
              {g.pct}%
            </span>
          </div>
          <div
            style={{
              height: 9,
              borderRadius: 99,
              background: 'var(--border-subtle)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${g.pct}%`,
                height: '100%',
                borderRadius: 99,
                background: g.bar,
                transition: 'width 0.5s ease',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const CelebrationModal: React.FC<{
  title: string;
  subtitle: string;
  badge: string;
  onClose: () => void;
}> = ({ title, subtitle, badge, onClose }) => (
  <div
    onClick={onClose}
    style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(17, 17, 19, 0.55)',
      backdropFilter: 'blur(6px)',
      display: 'grid',
      placeItems: 'center',
      zIndex: 100,
      padding: 20,
    }}
  >
    <div
      className="card pop-burst"
      onClick={(e) => e.stopPropagation()}
      style={{ maxWidth: 360, width: '100%', textAlign: 'center', padding: 24, borderColor: 'var(--lime)' }}
    >
      <div
        style={{
          display: 'inline-block',
          padding: '5px 12px',
          borderRadius: 999,
          background: 'var(--lime)',
          color: 'var(--lime-ink)',
          fontWeight: 800,
          fontSize: 11,
          letterSpacing: '0.07em',
        }}
      >
        {badge}
      </div>
      <h2 style={{ margin: '14px 0 8px', fontSize: 22, color: 'var(--text-primary)' }}>{title}</h2>
      <p style={{ margin: '0 0 18px', fontSize: 13, lineHeight: 1.55, color: 'var(--text-secondary)' }}>{subtitle}</p>
      <button className="btn btn-lime" style={{ width: '100%', padding: 13, fontSize: 14 }} onClick={onClose}>
        Let&apos;s Keep Pushing!
      </button>
    </div>
  </div>
);
