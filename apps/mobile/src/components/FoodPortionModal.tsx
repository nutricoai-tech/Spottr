import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Flame, Pencil, Scale, Utensils, X } from 'lucide-react';
import {
  FOOD_UNIT_OPTIONS,
  convertFoodQuantityToGrams,
  type FoodRecord,
  type FoodUnit,
} from '@athleos/shared';

type MealSlotChoice = 'breakfast' | 'lunch' | 'dinner' | 'snack';

interface PrepOption {
  id: 'default' | 'raw' | 'grilled' | 'steamed' | 'pan_seared';
  label: string;
  kcalMultiplier: number;
  extraFatGPer100g: number;
}

const PREP_OPTIONS: PrepOption[] = [
  { id: 'default', label: 'As Listed', kcalMultiplier: 1, extraFatGPer100g: 0 },
  { id: 'raw', label: 'Raw / Uncooked', kcalMultiplier: 1, extraFatGPer100g: 0 },
  { id: 'grilled', label: 'Grilled / Air-Fried', kcalMultiplier: 1, extraFatGPer100g: 0 },
  { id: 'steamed', label: 'Boiled / Steamed', kcalMultiplier: 1, extraFatGPer100g: 0 },
  { id: 'pan_seared', label: 'Pan-Seared (+light oil)', kcalMultiplier: 1, extraFatGPer100g: 2.5 },
];

interface Props {
  food: FoodRecord;
  initialMealSlot: MealSlotChoice;
  dailyTargets: { kcal: number; proteinG: number; carbsG: number; fatG: number };
  busy?: boolean;
  source?: 'search' | 'barcode';
  onClose: () => void;
  onConfirmLog: (payload: {
    food: FoodRecord;
    quantity: number;
    unit: FoodUnit;
    grams: number;
    mealSlot: MealSlotChoice;
    prepLabel: string | null;
    extraFatG: number;
    source: 'search' | 'barcode';
    labelOverridden?: boolean;
    exactStats?: { kcal: number; proteinG: number; carbsG: number; fatG: number };
  }) => Promise<void> | void;
}

export const FoodPortionModal: React.FC<Props> = ({
  food,
  initialMealSlot,
  dailyTargets,
  busy = false,
  source = 'search',
  onClose,
  onConfirmLog,
}) => {
  const [mealSlot, setMealSlot] = useState<MealSlotChoice>(initialMealSlot);
  const [quantityText, setQuantityText] = useState<string>('1');
  const [unit, setUnit] = useState<FoodUnit>('serving');
  const [prepId, setPrepId] = useState<PrepOption['id']>('default');
  const [editingLabel, setEditingLabel] = useState(false);
  const [labelKcal, setLabelKcal] = useState(String(food.kcalPer100g));
  const [labelProtein, setLabelProtein] = useState(String(food.proteinPer100g));
  const [labelCarbs, setLabelCarbs] = useState(String(food.carbsPer100g));
  const [labelFat, setLabelFat] = useState(String(food.fatPer100g));

  const effectiveKcal100 = Number.isFinite(Number(labelKcal)) && Number(labelKcal) >= 0 ? Number(labelKcal) : food.kcalPer100g;
  const effectivePro100 = Number.isFinite(Number(labelProtein)) && Number(labelProtein) >= 0 ? Number(labelProtein) : food.proteinPer100g;
  const effectiveCarbs100 = Number.isFinite(Number(labelCarbs)) && Number(labelCarbs) >= 0 ? Number(labelCarbs) : food.carbsPer100g;
  const effectiveFat100 = Number.isFinite(Number(labelFat)) && Number(labelFat) >= 0 ? Number(labelFat) : food.fatPer100g;
  const labelOverridden =
    effectiveKcal100 !== food.kcalPer100g ||
    effectivePro100 !== food.proteinPer100g ||
    effectiveCarbs100 !== food.carbsPer100g ||
    effectiveFat100 !== food.fatPer100g;

  const qty = Math.max(0.1, Number(quantityText) || 0);
  const prep = PREP_OPTIONS.find((p) => p.id === prepId) ?? PREP_OPTIONS[0];

  const stats = useMemo(() => {
    const grams = convertFoodQuantityToGrams(qty, unit, food.servingSizeG);
    const factor = grams / 100;
    const extraFatG = Number((prep.extraFatGPer100g * factor).toFixed(1));
    const extraKcal = Math.round(extraFatG * 9);
    const kcal = Math.round(effectiveKcal100 * factor * prep.kcalMultiplier) + extraKcal;
    const proteinG = Number((effectivePro100 * factor).toFixed(1));
    const carbsG = Number((effectiveCarbs100 * factor).toFixed(1));
    const fatG = Number((effectiveFat100 * factor + extraFatG).toFixed(1));
    const fiberG = food.fiberPer100g === null ? null : Number((food.fiberPer100g * factor).toFixed(1));
    const sodiumMg = food.sodiumMgPer100g === null ? null : Math.round(food.sodiumMgPer100g * factor);
    return { grams, kcal, proteinG, carbsG, fatG, fiberG, sodiumMg, extraFatG };
  }, [food, qty, unit, prep, effectiveKcal100, effectivePro100, effectiveCarbs100, effectiveFat100]);

  const kcalPct = Math.min(100, Math.round((stats.kcal / Math.max(1, dailyTargets.kcal)) * 100));
  const proPct = Math.min(100, Math.round((stats.proteinG / Math.max(1, dailyTargets.proteinG)) * 100));
  const carbPct = Math.min(100, Math.round((stats.carbsG / Math.max(1, dailyTargets.carbsG)) * 100));
  const fatPct = Math.min(100, Math.round((stats.fatG / Math.max(1, dailyTargets.fatG)) * 100));

  const sourceBadge =
    food.verifiedSource === 'brand_verified'
      ? 'Brand Verified'
      : food.verifiedSource === 'usda'
        ? 'USDA Verified'
        : 'GCC Verified';

  const handleSubmit = async () => {
    const parsed = Number(quantityText);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    await onConfirmLog({
      food,
      quantity: parsed,
      unit,
      grams: stats.grams,
      mealSlot,
      prepLabel: prep.id === 'default' ? null : prep.label,
      extraFatG: stats.extraFatG,
      source,
      labelOverridden,
      exactStats: {
        kcal: stats.kcal,
        proteinG: stats.proteinG,
        carbsG: stats.carbsG,
        fatG: stats.fatG,
      },
    });
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 440,
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 22,
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          boxShadow: '0 24px 60px rgba(0,0,0,0.38)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  color: 'var(--emerald)',
                  background: 'rgba(16,185,129,0.12)',
                  padding: '2px 7px',
                  borderRadius: 99,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <CheckCircle2 size={10} /> {sourceBadge}
              </span>
              {food.brand && (
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {food.brand}
                </span>
              )}
              {food.barcode && (
                <span className="tabular" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  #{food.barcode}
                </span>
              )}
            </div>
            <div style={{ fontWeight: 900, fontSize: 16, lineHeight: 1.25 }}>{food.nameEn}</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
              Reference serving: <strong>{food.servingLabelEn}</strong> · {food.kcalPer100g} kcal / 100g
            </div>
          </div>
          <button className="btn btn-ghost" style={{ padding: 6 }} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Live Calorie & Macro Summary Card */}
        <div
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 14,
            padding: '12px 14px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Flame size={16} color="var(--lime)" />
              <span className="tabular" style={{ fontSize: 26, fontWeight: 900, color: 'var(--text-primary)' }}>
                {stats.kcal}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>kcal</span>
            </div>
            <span className="tabular" style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>
              {kcalPct}% of daily goal · {stats.grams}g
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            <div style={{ background: 'var(--bg-surface)', borderRadius: 10, padding: '8px 9px' }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)' }}>PROTEIN</div>
              <div className="tabular" style={{ fontSize: 16, fontWeight: 900 }}>{stats.proteinG}g</div>
              <div className="tabular" style={{ fontSize: 10, color: 'var(--text-muted)' }}>{proPct}% target</div>
            </div>
            <div style={{ background: 'var(--bg-surface)', borderRadius: 10, padding: '8px 9px' }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--amber)' }}>CARBS</div>
              <div className="tabular" style={{ fontSize: 16, fontWeight: 900 }}>{stats.carbsG}g</div>
              <div className="tabular" style={{ fontSize: 10, color: 'var(--text-muted)' }}>{carbPct}% target</div>
            </div>
            <div style={{ background: 'var(--bg-surface)', borderRadius: 10, padding: '8px 9px' }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--purple)' }}>FAT</div>
              <div className="tabular" style={{ fontSize: 16, fontWeight: 900 }}>{stats.fatG}g</div>
              <div className="tabular" style={{ fontSize: 10, color: 'var(--text-muted)' }}>{fatPct}% target</div>
            </div>
          </div>

          <div
            className="tabular"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11,
              color: 'var(--text-secondary)',
              marginTop: 9,
              paddingTop: 8,
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <span>Fiber: <strong>{stats.fiberG === null ? '—' : `${stats.fiberG}g`}</strong></span>
            <span>Sodium: <strong>{stats.sodiumMg === null ? '—' : `${stats.sodiumMg} mg`}</strong></span>
          </div>

          <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              Per 100g: {effectiveKcal100} kcal · {effectivePro100}P / {effectiveCarbs100}C / {effectiveFat100}F
            </span>
            <button
              type="button"
              onClick={() => setEditingLabel((v) => !v)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--blue)',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Pencil size={11} /> {editingLabel ? 'Done' : 'Match Package Label'}
            </button>
          </div>

          {editingLabel && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 6,
                marginTop: 8,
                paddingTop: 8,
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <label style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                kcal/100g
                <input className="input" type="number" step="any" value={labelKcal} onChange={(e) => setLabelKcal(e.target.value)} style={{ padding: '5px 6px', fontSize: 12, marginTop: 3 }} />
              </label>
              <label style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                Pro/100g
                <input className="input" type="number" step="any" value={labelProtein} onChange={(e) => setLabelProtein(e.target.value)} style={{ padding: '5px 6px', fontSize: 12, marginTop: 3 }} />
              </label>
              <label style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                Carb/100g
                <input className="input" type="number" step="any" value={labelCarbs} onChange={(e) => setLabelCarbs(e.target.value)} style={{ padding: '5px 6px', fontSize: 12, marginTop: 3 }} />
              </label>
              <label style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                Fat/100g
                <input className="input" type="number" step="any" value={labelFat} onChange={(e) => setLabelFat(e.target.value)} style={{ padding: '5px 6px', fontSize: 12, marginTop: 3 }} />
              </label>
            </div>
          )}
        </div>

        {/* Meal Slot Picker */}
        <div>
          <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
            Meal Slot
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((slot) => (
              <button
                key={slot}
                type="button"
                className={`chip ${mealSlot === slot ? 'active' : ''}`}
                style={{ justifyContent: 'center', textTransform: 'capitalize', padding: '7px 4px', fontSize: 11 }}
                onClick={() => setMealSlot(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Exact Amount & Unit */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Scale size={12} color="var(--lime)" /> Amount &amp; Unit
            </label>
            <span className="tabular" style={{ fontSize: 11, fontWeight: 700, color: 'var(--lime)' }}>
              = {stats.grams}g total
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 8 }}>
            <input
              className="input"
              type="number"
              step="any"
              min="0.1"
              value={quantityText}
              onChange={(e) => setQuantityText(e.target.value)}
              placeholder="Amount"
              aria-label="Portion amount"
            />
            <select
              className="input"
              value={unit}
              onChange={(e) => setUnit(e.target.value as FoodUnit)}
              aria-label="Portion unit"
            >
              {FOOD_UNIT_OPTIONS.map((opt) => (
                <option key={opt.unit} value={opt.unit}>
                  {opt.unit === 'serving' ? `Serving — ${food.servingLabelEn}` : opt.label}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
            {[
              { label: '1 serving', q: '1', u: 'serving' as FoodUnit },
              { label: '100g', q: '100', u: 'g' as FoodUnit },
              { label: '150g', q: '150', u: 'g' as FoodUnit },
              { label: '200g', q: '200', u: 'g' as FoodUnit },
              { label: '0.5 lb', q: '0.5', u: 'lb' as FoodUnit },
              { label: '1 cup', q: '1', u: 'cup' as FoodUnit },
              { label: '1 tbsp', q: '1', u: 'tbsp' as FoodUnit },
              { label: '1 tsp', q: '1', u: 'tsp' as FoodUnit },
            ].map((p) => {
              const active = quantityText === p.q && unit === p.u;
              return (
                <button
                  key={p.label}
                  type="button"
                  className={`chip ${active ? 'active' : ''}`}
                  style={{ padding: '4px 8px', fontSize: 11 }}
                  onClick={() => {
                    setQuantityText(p.q);
                    setUnit(p.u);
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Food Type / Preparation Style */}
        <div>
          <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
            <Utensils size={12} color="var(--blue)" /> Food Type / Preparation
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {PREP_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`chip ${prepId === opt.id ? 'active' : ''}`}
                style={{ padding: '5px 9px', fontSize: 11 }}
                onClick={() => setPrepId(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Confirm CTA */}
        <button
          type="button"
          className="btn btn-lime"
          style={{ width: '100%', padding: '12px 14px', fontSize: 14, fontWeight: 900 }}
          disabled={busy || !Number.isFinite(Number(quantityText)) || Number(quantityText) <= 0}
          onClick={handleSubmit}
        >
          {busy ? 'Logging...' : `Add ${stats.kcal} kcal to ${mealSlot.charAt(0).toUpperCase() + mealSlot.slice(1)}`}
        </button>
      </div>
    </div>,
    document.body,
  );
};
