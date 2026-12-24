import React, { useState } from 'react';
import { Disc3, Minus, Plus, X } from 'lucide-react';

export interface PlateSpec {
  kg: number;
  color: string;
  textColor: string;
  height: number;
  width: number;
}

const OLYMPIC_PLATES: PlateSpec[] = [
  { kg: 25, color: '#EF4444', textColor: '#FFFFFF', height: 66, width: 15 },
  { kg: 20, color: '#2563EB', textColor: '#FFFFFF', height: 64, width: 14 },
  { kg: 15, color: '#EAB308', textColor: '#0A0C10', height: 56, width: 13 },
  { kg: 10, color: '#10B981', textColor: '#FFFFFF', height: 50, width: 12 },
  { kg: 5, color: '#F8FAFC', textColor: '#0A0C10', height: 42, width: 11 },
  { kg: 2.5, color: '#334155', textColor: '#FFFFFF', height: 34, width: 10 },
  { kg: 1.25, color: '#94A3B8', textColor: '#0A0C10', height: 28, width: 9 },
];

export function computePlatesPerSide(totalWeightKg: number, barWeightKg = 20): {
  plates: PlateSpec[];
  achievableKg: number;
  remainderKg: number;
} {
  if (totalWeightKg <= barWeightKg) {
    return { plates: [], achievableKg: barWeightKg, remainderKg: 0 };
  }
  let perSide = (totalWeightKg - barWeightKg) / 2;
  const plates: PlateSpec[] = [];

  for (const plate of OLYMPIC_PLATES) {
    while (perSide + 0.001 >= plate.kg) {
      plates.push(plate);
      perSide = Number((perSide - plate.kg).toFixed(3));
    }
  }

  const loadedPerSide = plates.reduce((sum, p) => sum + p.kg, 0);
  const achievableKg = Number((barWeightKg + loadedPerSide * 2).toFixed(2));
  const remainderKg = Number(Math.max(0, totalWeightKg - achievableKg).toFixed(2));
  return { plates, achievableKg, remainderKg };
}

export function formatPlatesShort(totalWeightKg: number, barWeightKg = 20): string {
  const { plates } = computePlatesPerSide(totalWeightKg, barWeightKg);
  if (!plates.length) return `Bar only (${barWeightKg}kg)`;
  return `${plates.map((p) => p.kg).join(' + ')} kg / side`;
}

export const PlateCalculatorModal: React.FC<{
  exerciseName: string;
  initialWeightKg: number;
  onApplyWeight?: (weightKg: number) => void;
  onClose: () => void;
}> = ({ exerciseName, initialWeightKg, onApplyWeight, onClose }) => {
  const [weightKg, setWeightKg] = useState(Math.max(20, initialWeightKg));
  const [barKg, setBarKg] = useState<20 | 15>(20);
  const { plates, achievableKg, remainderKg } = computePlatesPerSide(weightKg, barKg);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(5, 7, 12, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="card animate-in"
        style={{
          width: '100%',
          maxWidth: 400,
          padding: 18,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          borderColor: 'rgba(59, 130, 246, 0.45)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Disc3 size={18} color="var(--lime)" />
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--lime)', letterSpacing: '0.08em' }}>
                BARBELL PLATE CALCULATOR
              </div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>{exerciseName}</div>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ padding: 6 }} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Weight Stepper & Bar Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '8px 10px' }}
              onClick={() => setWeightKg((w) => Math.max(barKg, Number((w - 2.5).toFixed(1))))}
            >
              <Minus size={14} />
            </button>
            <div style={{ textAlign: 'center', minWidth: 84 }}>
              <div className="display-font tabular" style={{ fontSize: 26, fontWeight: 900, lineHeight: 1 }}>
                {weightKg}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 700 }}>TOTAL KG</div>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '8px 10px' }}
              onClick={() => setWeightKg((w) => Number((w + 2.5).toFixed(1)))}
            >
              <Plus size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 5 }}>
            {([20, 15] as const).map((b) => (
              <button
                key={b}
                type="button"
                className={`chip ${barKg === b ? 'active' : ''}`}
                style={{ padding: '6px 10px', fontSize: 11 }}
                onClick={() => setBarKg(b)}
              >
                {b}kg Bar
              </button>
            ))}
          </div>
        </div>

        {/* Visual Barbell Sleeve Graphic */}
        <div
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 14,
            padding: '18px 14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 74 }}>
            {/* Left bar shaft */}
            <div style={{ width: 34, height: 8, background: '#64748B', borderRadius: '4px 0 0 4px' }} />
            {/* Collar */}
            <div style={{ width: 8, height: 22, background: '#CBD5E1', borderRadius: 2 }} />
            {/* Plates on one side */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '0 4px' }}>
              {plates.length === 0 ? (
                <span style={{ fontSize: 11, color: 'var(--text-secondary)', padding: '0 10px' }}>Empty {barKg}kg Bar</span>
              ) : (
                plates.map((p, idx) => (
                  <div
                    key={`${p.kg}-${idx}`}
                    title={`${p.kg} kg plate`}
                    style={{
                      width: p.width + 6,
                      height: p.height,
                      borderRadius: 4,
                      background: p.color,
                      color: p.textColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 9,
                      fontWeight: 900,
                      boxShadow: '0 4px 10px rgba(0,0,0,0.4)',
                      border: '1px solid rgba(255,255,255,0.18)',
                      writingMode: 'vertical-rl',
                    }}
                  >
                    {p.kg}
                  </div>
                ))
              )}
            </div>
            {/* Sleeve end */}
            <div style={{ flex: 1, maxWidth: 44, height: 12, background: '#94A3B8', borderRadius: '0 4px 4px 0' }} />
          </div>

          <div style={{ textAlign: 'center' }}>
            <div className="tabular" style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)' }}>
              {plates.length ? `Load EACH side: ${plates.map((p) => `${p.kg}kg`).join(' + ')}` : `Bar only (${barKg} kg)`}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
              Loaded total: <strong>{achievableKg} kg</strong> ({barKg}kg bar + {Number(((achievableKg - barKg) / 2).toFixed(2))}kg × 2)
              {remainderKg > 0 ? ` · ${remainderKg}kg below target` : ''}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 8 }}>
          {onApplyWeight && (
            <button
              type="button"
              className="btn btn-lime"
              style={{ flex: 1, padding: '11px 12px', fontSize: 13 }}
              onClick={() => {
                onApplyWeight(achievableKg);
                onClose();
              }}
            >
              Use {achievableKg} kg on Lift
            </button>
          )}
          <button type="button" className="btn btn-ghost" style={{ padding: '11px 14px', fontSize: 13 }} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
