import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Barcode,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ChefHat,
  ChevronRight,
  Clock,
  Droplets,
  ExternalLink,
  ListChecks,
  Pencil,
  Pill,
  Plus,
  RefreshCw,
  Scale,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import {
  FOOD_UNIT_OPTIONS,
  convertFoodQuantityToGrams,
  type FoodRecord,
  type FoodUnit,
  type MealLog,
  type PlannedMeal,
} from '@athleos/shared';
import { apiRequest } from '../services/api';
import { getMealPhoto } from '../data/visualMedia';
import { MacroRings } from '../components/Visuals';
import { FoodPortionModal } from '../components/FoodPortionModal';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';
import { SnapPlateModal } from '../components/SnapPlateModal';
import {
  ALL_RECIPES_LIBRARY,
  RECIPE_CATEGORIES,
  getRecipeForMeal,
  type MealRecipe,
  type RecipeCategory,
} from '../data/mealRecipes';
import { SUPPLEMENT_CATALOG, type SupplementItem } from '../data/supplements';

interface Props {
  nutritionData: any;
  onRefresh: () => void;
}

const SWAP_CATALOG: Record<string, Array<{ nameEn: string; kcal: number; proteinG: number; carbsG: number; fatG: number; tag: string }>> = {
  breakfast: [
    { nameEn: 'Greek Yogurt Protein Bowl + Berries & Honey', kcal: 487, proteinG: 48, carbsG: 58, fatG: 7, tag: 'High Protein' },
    { nameEn: '3-Egg Shakshuka + Sourdough Toast', kcal: 561, proteinG: 39, carbsG: 54, fatG: 21, tag: 'GCC Classic' },
    { nameEn: 'Whey Protein Oats + Banana & Dates', kcal: 576, proteinG: 44, carbsG: 87, fatG: 6, tag: 'Pre-Workout' },
    { nameEn: 'Labneh & Zaatar Protein Wrap + Boiled Eggs', kcal: 494, proteinG: 37, carbsG: 42, fatG: 20, tag: 'Quick 5 min' },
  ],
  lunch: [
    { nameEn: 'Grilled Chicken Shawarma Bowl + Garlic Yogurt', kcal: 668, proteinG: 70, carbsG: 70, fatG: 12, tag: 'GCC Favorite' },
    { nameEn: 'Lean Beef Kabsa + Cucumber Mint Salad', kcal: 719, proteinG: 60, carbsG: 77, fatG: 19, tag: 'High Energy' },
    { nameEn: 'Grilled Salmon + Basmati Rice & Avocado', kcal: 731, proteinG: 48, carbsG: 65, fatG: 31, tag: 'Omega-3 Rich' },
    { nameEn: 'Shish Tawook Platter + Roasted Potatoes', kcal: 601, proteinG: 62, carbsG: 59, fatG: 13, tag: 'Lean Gains' },
  ],
  dinner: [
    { nameEn: '220g Ribeye / Sirloin Steak + Sweet Potato Mash', kcal: 670, proteinG: 57, carbsG: 61, fatG: 22, tag: 'Recovery' },
    { nameEn: 'Grilled Sea Bass + Quinoa & Lemon Greens', kcal: 582, proteinG: 56, carbsG: 58, fatG: 14, tag: 'Clean Cut' },
    { nameEn: 'High-Protein Chicken Alfredo Pasta (Light)', kcal: 642, proteinG: 68, carbsG: 66, fatG: 12, tag: 'Carb Reload' },
    { nameEn: 'Tandoori Chicken Skewers + Warm Flatbread', kcal: 617, proteinG: 67, carbsG: 58, fatG: 13, tag: 'High Protein' },
  ],
  snack: [
    { nameEn: 'Double Whey Shake + 3 Medjool Dates', kcal: 369, proteinG: 46, carbsG: 44, fatG: 1, tag: 'Fast Digesting' },
    { nameEn: 'Almarai High-Protein Milk + Handful Almonds', kcal: 328, proteinG: 31, carbsG: 24, fatG: 12, tag: 'Zero Prep' },
    { nameEn: 'Cottage Cheese + Pineapple & Honey', kcal: 285, proteinG: 28, carbsG: 32, fatG: 5, tag: 'Night Casein' },
  ],
};

export const NutritionScreen: React.FC<Props> = ({ nutritionData, onRefresh }) => {
  const [subTab, setSubTab] = useState<'plan' | 'recipes' | 'search' | 'diary' | 'supps' | 'grocery'>('plan');
  const [recipeSearch, setRecipeSearch] = useState('');
  const [recipeCategory, setRecipeCategory] = useState<'all' | RecipeCategory>('all');
  const [recipeQuickFilter, setRecipeQuickFilter] = useState<'all' | 'high-protein' | 'low-cal' | 'fast' | 'egg-free' | 'dairy-free'>('all');
  const [openLibraryRecipeId, setOpenLibraryRecipeId] = useState<string | null>(null);
  const [suppList, setSuppList] = useState<SupplementItem[]>(() => {
    try {
      const saved = localStorage.getItem('athleos_custom_supps');
      const custom: SupplementItem[] = saved ? JSON.parse(saved) : [];
      return [...SUPPLEMENT_CATALOG, ...custom];
    } catch {
      return SUPPLEMENT_CATALOG;
    }
  });
  const [inStackIds, setInStackIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('athleos_stack_ids');
      return saved ? JSON.parse(saved) : SUPPLEMENT_CATALOG.filter((s) => s.defaultInStack).map((s) => s.id);
    } catch {
      return SUPPLEMENT_CATALOG.filter((s) => s.defaultInStack).map((s) => s.id);
    }
  });
  const [takenTodayIds, setTakenTodayIds] = useState<string[]>(() => {
    try {
      const key = `athleos_supps_taken_${new Date().toISOString().slice(0, 10)}`;
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : ['supp-creatine', 'supp-vit-d3k2'];
    } catch {
      return ['supp-creatine', 'supp-vit-d3k2'];
    }
  });
  const [expandedSuppId, setExpandedSuppId] = useState<string | null>(null);
  const [showAddSupp, setShowAddSupp] = useState(false);
  const [newSuppName, setNewSuppName] = useState('');
  const [newSuppDose, setNewSuppDose] = useState('');
  const [newSuppTiming, setNewSuppTiming] = useState('With breakfast');
  const [mealSlot, setMealSlot] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('lunch');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodRecord[]>([]);
  const [selectedFood, setSelectedFood] = useState<{ food: FoodRecord; source: 'search' | 'barcode' } | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [plateScannerOpen, setPlateScannerOpen] = useState(false);
  const [nlInput, setNlInput] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customQty, setCustomQty] = useState('1');
  const [customUnit, setCustomUnit] = useState<FoodUnit>('serving');
  const [customKcal, setCustomKcal] = useState('450');
  const [customPro, setCustomPro] = useState('40');
  const [customCarb, setCustomCarb] = useState('45');
  const [customFat, setCustomFat] = useState('12');
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<string>('100');
  const [editUnit, setEditUnit] = useState<FoodUnit>('g');
  const [swapPickerMeal, setSwapPickerMeal] = useState<PlannedMeal | null>(null);
  const [openRecipeMealId, setOpenRecipeMealId] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [waterMl, setWaterMl] = useState(1750);
  const [checkedGrocery, setCheckedGrocery] = useState<string[]>([]);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);

  const mealPlan = nutritionData?.mealPlan;
  const targets = nutritionData?.targets;
  const totals = nutritionData?.totals ?? nutritionData?.consumed ?? { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  const logs: MealLog[] = nutritionData?.logs ?? [];
  const todayMeals: PlannedMeal[] = mealPlan?.days?.[0]?.meals ?? [];

  const kcalTarget = targets?.caloriesKcal ?? 2900;
  const proTarget = targets?.proteinG ?? 164;
  const carbTarget = targets?.carbsG ?? 350;
  const fatTarget = targets?.fatG ?? 78;

  const kcalRemaining = Math.max(0, kcalTarget - totals.kcal);
  const kcalPct = Math.min(100, Math.round((totals.kcal / kcalTarget) * 100));
  const proPct = Math.min(100, Math.round((totals.proteinG / proTarget) * 100));
  const carbPct = Math.min(100, Math.round((totals.carbsG / carbTarget) * 100));
  const fatPct = Math.min(100, Math.round((totals.fatG / fatTarget) * 100));

  useEffect(() => {
    if (subTab === 'search' && results.length === 0) {
      runSearch('');
    }
  }, [subTab]);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 4000);
  };

  const runSearch = async (q: string) => {
    setQuery(q);
    try {
      const res = await apiRequest<{ foods: FoodRecord[] }>(`/v1/foods/search?q=${encodeURIComponent(q)}`);
      setResults(res.foods);
    } catch (e: any) {
      showNotice(e.message || 'Search failed');
    }
  };

  const handleBarcodeDetected = async (code: string) => {
    try {
      const res = await apiRequest<{ foods: FoodRecord[] }>(`/v1/foods/search?barcode=${encodeURIComponent(code)}`);
      setScannerOpen(false);
      if (res.foods.length > 0) {
        setResults(res.foods);
        setSelectedFood({ food: res.foods[0], source: 'barcode' });
        showNotice(`Scanned: ${res.foods[0].nameEn}`);
      } else {
        showNotice(`No product found for barcode #${code} — try searching by name or adding custom food.`);
      }
    } catch (e: any) {
      setScannerOpen(false);
      showNotice(e.message || 'Barcode lookup failed');
    }
  };

  const formatAmountLabel = (qty: number | undefined, unit: FoodUnit | undefined, grams: number): string => {
    const u = unit ?? 'g';
    const q = qty ?? grams;
    const short = FOOD_UNIT_OPTIONS.find((o) => o.unit === u)?.shortLabel ?? u;
    if (u === 'g') return `${grams}g`;
    return `${q} ${short} (${grams}g)`;
  };

  const handleConfirmPortionLog = async (payload: {
    food: FoodRecord;
    quantity: number;
    unit: FoodUnit;
    grams: number;
    mealSlot: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    prepLabel: string | null;
    extraFatG: number;
    source: 'search' | 'barcode';
    labelOverridden?: boolean;
    exactStats?: { kcal: number; proteinG: number; carbsG: number; fatG: number };
  }) => {
    setBusy(true);
    try {
      if (payload.extraFatG > 0 || payload.prepLabel || payload.labelOverridden) {
        const factor = payload.grams / 100;
        const extraKcal = Math.round(payload.extraFatG * 9);
        const kcal = payload.exactStats ? payload.exactStats.kcal : Math.round(payload.food.kcalPer100g * factor) + extraKcal;
        const proteinG = payload.exactStats ? payload.exactStats.proteinG : Number((payload.food.proteinPer100g * factor).toFixed(1));
        const carbsG = payload.exactStats ? payload.exactStats.carbsG : Number((payload.food.carbsPer100g * factor).toFixed(1));
        const fatG = payload.exactStats ? payload.exactStats.fatG : Number((payload.food.fatPer100g * factor + payload.extraFatG).toFixed(1));
        await apiRequest('/v1/meal-logs', {
          method: 'POST',
          body: JSON.stringify({
            foodId: payload.labelOverridden ? undefined : payload.food.id,
            mealSlot: payload.mealSlot,
            source: payload.source,
            grams: payload.grams,
            quantity: payload.quantity,
            unit: payload.unit,
            customName: payload.prepLabel ? `${payload.food.nameEn} (${payload.prepLabel})` : payload.food.nameEn,
            customKcal: kcal,
            customProteinG: proteinG,
            customCarbsG: carbsG,
            customFatG: fatG,
          }),
        });
      } else {
        await apiRequest('/v1/meal-logs', {
          method: 'POST',
          body: JSON.stringify({
            foodId: payload.food.id,
            grams: payload.grams,
            quantity: payload.quantity,
            unit: payload.unit,
            mealSlot: payload.mealSlot,
            source: payload.source,
          }),
        });
      }
      setMealSlot(payload.mealSlot);
      setSelectedFood(null);
      showNotice(
        `Logged ${formatAmountLabel(payload.quantity, payload.unit, payload.grams)} ${payload.food.nameEn} to ${payload.mealSlot}!`,
      );
      onRefresh();
    } catch (e: any) {
      showNotice(e.message || 'Could not log food');
    } finally {
      setBusy(false);
    }
  };

  const logPlannedMeal = async (meal: PlannedMeal) => {
    setBusy(true);
    try {
      const validSlot = ['breakfast', 'lunch', 'dinner', 'snack', 'suhoor', 'iftar', 'post_taraweeh'].includes(meal.slot)
        ? meal.slot
        : 'lunch';
      await apiRequest('/v1/meal-logs', {
        method: 'POST',
        body: JSON.stringify({
          mealSlot: validSlot,
          source: 'plan',
          customName: meal.nameEn,
          customKcal: meal.kcal,
          customProteinG: meal.proteinG,
          customCarbsG: meal.carbsG,
          customFatG: meal.fatG,
        }),
      });
      showNotice(`Logged "${meal.nameEn}" (+${meal.kcal} kcal, +${meal.proteinG}g P)!`);
      onRefresh();
    } catch (e: any) {
      showNotice(e.message || 'Failed to log planned meal');
    } finally {
      setBusy(false);
    }
  };

  const logNaturalLanguage = async () => {
    if (!nlInput.trim()) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ log: MealLog }>('/v1/meal-logs', {
        method: 'POST',
        body: JSON.stringify({
          mealSlot,
          source: 'ai_text',
          naturalText: nlInput.trim(),
        }),
      });
      setNlInput('');
      showNotice(`AI Logged: ${res.log.customName} (${res.log.kcal} kcal · ${res.log.proteinG}g P)`);
      onRefresh();
    } catch (e: any) {
      showNotice(e.message || 'Could not parse food');
    } finally {
      setBusy(false);
    }
  };

  const logCustomFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const qty = Math.max(0.1, Number(customQty) || 1);
    const grams = convertFoodQuantityToGrams(qty, customUnit, 100);
    setBusy(true);
    try {
      await apiRequest('/v1/meal-logs', {
        method: 'POST',
        body: JSON.stringify({
          mealSlot,
          source: 'search',
          customName: customName.trim(),
          quantity: qty,
          unit: customUnit,
          grams,
          customKcal: Number(customKcal) || 0,
          customProteinG: Number(customPro) || 0,
          customCarbsG: Number(customCarb) || 0,
          customFatG: Number(customFat) || 0,
        }),
      });
      showNotice(`Logged ${formatAmountLabel(qty, customUnit, grams)} ${customName.trim()}!`);
      setCustomName('');
      setCustomQty('1');
      setCustomUnit('serving');
      setShowCustomForm(false);
      onRefresh();
    } catch (err: any) {
      showNotice(err.message || 'Failed to log custom food');
    } finally {
      setBusy(false);
    }
  };

  const startEditLog = (item: MealLog) => {
    setEditingLogId(item.id);
    setEditQty(String(item.quantity ?? item.grams ?? 100));
    setEditUnit(item.unit ?? 'g');
  };

  const saveEditLog = async (item: MealLog) => {
    const qty = Number(editQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      showNotice('Enter a valid amount greater than 0');
      return;
    }
    setBusy(true);
    try {
      const res = await apiRequest<{ log: MealLog }>(`/v1/meal-logs/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity: qty, unit: editUnit }),
      });
      setEditingLogId(null);
      showNotice(
        `Updated to ${formatAmountLabel(res.log.quantity, res.log.unit, res.log.grams)} (${res.log.kcal} kcal)`,
      );
      onRefresh();
    } catch (e: any) {
      showNotice(e.message || 'Failed to update amount');
    } finally {
      setBusy(false);
    }
  };

  const deleteLog = async (id: string) => {
    try {
      await apiRequest(`/v1/meal-logs/${id}`, { method: 'DELETE' });
      showNotice('Removed item from today’s diary');
      onRefresh();
    } catch (e: any) {
      showNotice(e.message || 'Could not delete item');
    }
  };

  const logLibraryRecipe = async (recipe: MealRecipe) => {
    const inferredSlot: 'breakfast' | 'lunch' | 'dinner' | 'snack' =
      recipe.category === 'breakfast'
        ? 'breakfast'
        : recipe.category === 'snacks'
          ? 'snack'
          : mealSlot;
    setBusy(true);
    try {
      await apiRequest('/v1/meal-logs', {
        method: 'POST',
        body: JSON.stringify({
          mealSlot: inferredSlot,
          source: 'search',
          customName: recipe.title,
          quantity: 1,
          unit: 'serving',
          grams: recipe.ingredients.reduce((s, i) => s + (i.grams ?? 0), 0) || 350,
          customKcal: recipe.verifiedTotals.kcal,
          customProteinG: recipe.verifiedTotals.proteinG,
          customCarbsG: recipe.verifiedTotals.carbsG,
          customFatG: recipe.verifiedTotals.fatG,
        }),
      });
      showNotice(`Logged ${recipe.title} (${recipe.verifiedTotals.kcal} kcal · ${recipe.verifiedTotals.proteinG}g P)`);
      onRefresh();
    } catch (e: any) {
      showNotice(e.message || 'Could not log recipe');
    } finally {
      setBusy(false);
    }
  };

  const filteredLibraryRecipes = ALL_RECIPES_LIBRARY.filter((r) => {
    if (recipeCategory !== 'all' && r.category !== recipeCategory) return false;
    if (recipeQuickFilter === 'high-protein' && r.verifiedTotals.proteinG < 45) return false;
    if (recipeQuickFilter === 'low-cal' && r.verifiedTotals.kcal > 450) return false;
    if (recipeQuickFilter === 'fast' && r.prepMin + r.cookMin > 15) return false;
    if (recipeQuickFilter === 'egg-free' && !r.tags.includes('Egg-Free')) return false;
    if (recipeQuickFilter === 'dairy-free' && !r.tags.includes('Dairy-Free')) return false;
    if (recipeSearch.trim()) {
      const q = recipeSearch.trim().toLowerCase();
      const hay = `${r.title} ${r.summary} ${r.tags.join(' ')} ${r.ingredients.map((i) => i.item).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const toggleCookOrder = async (meal: PlannedMeal) => {
    const nextMode = meal.mode === 'cook' ? 'order' : 'cook';
    await apiRequest('/v1/meal-plans/toggle-mode', {
      method: 'POST',
      body: JSON.stringify({ dayIndex: 0, mealId: meal.id, mode: nextMode }),
    });
    onRefresh();
  };

  const applySwap = async (
    meal: PlannedMeal,
    replacement?: { nameEn: string; kcal: number; proteinG: number; carbsG: number; fatG: number },
  ) => {
    setBusy(true);
    try {
      await apiRequest('/v1/meal-plans/swap-meal', {
        method: 'POST',
        body: JSON.stringify({ dayIndex: 0, mealId: meal.id, replacement }),
      });
      setSwapPickerMeal(null);
      showNotice(replacement ? `Swapped to ${replacement.nameEn}!` : 'Auto-swapped with macro-matched meal (±5%)!');
      onRefresh();
    } catch (e: any) {
      showNotice(e.message || 'Swap failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 16 }}>
      {/* Live Macro Rings & Remaining Fuel */}
      <div className="card card-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <MacroRings kcalPct={kcalPct} proPct={proPct} carbPct={carbPct} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--emerald)', letterSpacing: '0.06em' }}>
                ALLERGY-SAFE
              </span>
              <span className="tabular" style={{ fontSize: 11, fontWeight: 800, color: 'var(--lime)' }}>
                {kcalRemaining} left
              </span>
            </div>
            <div className="display-font tabular" style={{ fontSize: 22, fontWeight: 800, marginTop: 3 }}>
              {totals.kcal}{' '}
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                / {kcalTarget} kcal
              </span>
            </div>

            {/* Individual Macro Progress Bars */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 9 }}>
              {[
                { label: 'Protein', val: totals.proteinG, target: proTarget, pct: proPct, color: 'var(--blue)' },
                { label: 'Carbs', val: totals.carbsG, target: carbTarget, pct: carbPct, color: '#F59E0B' },
                { label: 'Fat', val: totals.fatG, target: fatTarget, pct: fatPct, color: '#A855F7' },
              ].map((m) => (
                <div key={m.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700 }}>
                    <span style={{ color: m.color }}>{m.label}</span>
                    <span className="tabular">{m.val} / {m.target}g</span>
                  </div>
                  <div style={{ height: 4, borderRadius: 99, background: 'rgba(148,163,184,0.16)', marginTop: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${m.pct}%`, height: '100%', background: m.color, transition: 'width 0.4s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Hydration Strip */}
        <div
          style={{
            marginTop: 12,
            paddingTop: 10,
            borderTop: '1px solid rgba(148,163,184,0.14)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#38BDF8' }}>
            <Droplets size={14} /> Hydration: {(waterMl / 1000).toFixed(2)}L / 3.5L
          </span>
          <button
            className="chip"
            style={{ padding: '4px 10px', fontSize: 11, borderColor: 'rgba(56,189,248,0.4)', color: '#38BDF8' }}
            onClick={() => setWaterMl((w) => Math.min(5000, w + 250))}
          >
            + 250ml
          </button>
        </div>
      </div>

      {/* Snap-Your-Plate Restaurant AI Quick Banner */}
      <button
        type="button"
        onClick={() => setPlateScannerOpen(true)}
        style={{
          width: '100%',
          marginBottom: 10,
          padding: '11px 13px',
          borderRadius: 16,
          border: '1px solid rgba(37, 99, 235, 0.35)',
          background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.14), rgba(14, 165, 233, 0.08))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          cursor: 'pointer',
          textAlign: 'left',
          color: 'var(--text-primary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              background: 'linear-gradient(135deg, #2563EB, #0EA5E9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              flexShrink: 0,
            }}
          >
            <Camera size={17} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6 }}>
              Snap-Your-Plate AI
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 800,
                  padding: '2px 6px',
                  borderRadius: 999,
                  background: 'rgba(16,185,129,0.18)',
                  color: '#10B981',
                }}
              >
                50+ CHAINS
              </span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              Eating out? Snap a photo or type KFC, McDonald's, Al Baik & more for official macros
            </div>
          </div>
        </div>
        <ChevronRight size={16} style={{ opacity: 0.65, flexShrink: 0 }} />
      </button>

      {/* Sub-navigation (3x2 grid for clean zero-clipping phone layout) */}
      <div className="segmented" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
        <button className={subTab === 'plan' ? 'active' : ''} onClick={() => setSubTab('plan')} style={{ padding: '8px 4px', fontSize: 11 }}>
          <Utensils size={11} style={{ marginRight: 3 }} /> Plan
        </button>
        <button className={subTab === 'recipes' ? 'active' : ''} onClick={() => setSubTab('recipes')} style={{ padding: '8px 4px', fontSize: 11 }}>
          <BookOpen size={11} style={{ marginRight: 3 }} /> Recipes ({ALL_RECIPES_LIBRARY.length})
        </button>
        <button className={subTab === 'search' ? 'active' : ''} onClick={() => setSubTab('search')} style={{ padding: '8px 4px', fontSize: 11 }}>
          <Search size={11} style={{ marginRight: 3 }} /> Log
        </button>
        <button className={subTab === 'diary' ? 'active' : ''} onClick={() => setSubTab('diary')} style={{ padding: '8px 4px', fontSize: 11 }}>
          <ListChecks size={11} style={{ marginRight: 3 }} /> Diary
        </button>
        <button className={subTab === 'supps' ? 'active' : ''} onClick={() => setSubTab('supps')} style={{ padding: '8px 4px', fontSize: 11 }}>
          <Pill size={11} style={{ marginRight: 3 }} /> Supps
        </button>
        <button className={subTab === 'grocery' ? 'active' : ''} onClick={() => setSubTab('grocery')} style={{ padding: '8px 4px', fontSize: 11 }}>
          <ShoppingBag size={11} style={{ marginRight: 3 }} /> Shop
        </button>
      </div>

      {toast && (
        <div
          className="pop-burst"
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--lime-ink)',
            background: 'var(--lime)',
            border: '1px solid var(--lime)',
            padding: '10px 12px',
            borderRadius: 12,
          }}
        >
          {toast}
        </div>
      )}

      {/* SUBTAB: BROWSABLE 64-RECIPE LIBRARY */}
      {subTab === 'recipes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800 }}>Verified Recipe Library</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Showing <strong style={{ color: 'var(--lime)' }}>{filteredLibraryRecipes.length}</strong> of {ALL_RECIPES_LIBRARY.length} macro-verified recipes
                </div>
              </div>
              <span className="pill pill-lime" style={{ fontSize: 10 }}>
                4P + 4C + 9F Checked
              </span>
            </div>

            {/* Search bar */}
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="input"
                value={recipeSearch}
                onChange={(e) => setRecipeSearch(e.target.value)}
                placeholder="Search dish, chicken, salmon, oats, ramadan..."
                style={{ paddingLeft: 32, fontSize: 12 }}
              />
              {recipeSearch && (
                <button
                  onClick={() => setRecipeSearch('')}
                  style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Category pills */}
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
              {RECIPE_CATEGORIES.map((cat) => {
                const count =
                  cat.id === 'all'
                    ? ALL_RECIPES_LIBRARY.length
                    : ALL_RECIPES_LIBRARY.filter((r) => r.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    className={`chip ${recipeCategory === cat.id ? 'active' : ''}`}
                    style={{ padding: '5px 10px', fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }}
                    onClick={() => setRecipeCategory(cat.id)}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* Quick macro/diet filter pills */}
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: 'All Filters' },
                { id: 'high-protein', label: '45g+ Protein' },
                { id: 'low-cal', label: '≤450 kcal' },
                { id: 'fast', label: '≤15 min' },
                { id: 'egg-free', label: 'Egg-Free' },
                { id: 'dairy-free', label: 'Dairy-Free' },
              ].map((f) => (
                <button
                  key={f.id}
                  className={`chip ${recipeQuickFilter === f.id ? 'active' : ''}`}
                  style={{ padding: '4px 8px', fontSize: 10 }}
                  onClick={() => setRecipeQuickFilter(f.id as any)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredLibraryRecipes.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>No recipes match those filters</div>
              <button
                className="btn btn-ghost"
                style={{ marginTop: 10, fontSize: 12 }}
                onClick={() => {
                  setRecipeSearch('');
                  setRecipeCategory('all');
                  setRecipeQuickFilter('all');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredLibraryRecipes.map((recipe) => {
              const isOpen = openLibraryRecipeId === recipe.id;
              const alreadyLogged = logs.some((l) => l.customName === recipe.title);
              return (
                <div key={recipe.id} className="card card-interactive">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {RECIPE_CATEGORIES.find((c) => c.id === recipe.category)?.label ?? recipe.category} · {recipe.prepMin + recipe.cookMin} min · {recipe.difficulty}
                    </span>
                    <span className="tabular" style={{ fontSize: 11, fontWeight: 800, color: 'var(--lime)' }}>
                      {recipe.verifiedTotals.kcal} kcal
                    </span>
                  </div>

                  <div style={{ fontSize: 15, fontWeight: 800, marginTop: 5, lineHeight: 1.25 }}>{recipe.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.45 }}>{recipe.summary}</div>

                  <div className="tabular" style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{recipe.verifiedTotals.proteinG}g P</strong> · {recipe.verifiedTotals.carbsG}g C · {recipe.verifiedTotals.fatG}g F ·{' '}
                    <span style={{ color: '#10B981' }}>{recipe.micros.fiberG}g Fiber</span>
                  </div>

                  {recipe.tags.length > 0 && (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 7 }}>
                      {recipe.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          style={{
                            fontSize: 9,
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: 99,
                            background: 'var(--bg-elevated)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <button
                      className={isOpen ? 'btn btn-blue' : 'btn btn-ghost'}
                      style={{ flex: 1, padding: '8px 10px', fontSize: 12 }}
                      onClick={() => setOpenLibraryRecipeId(isOpen ? null : recipe.id)}
                    >
                      <BookOpen size={13} /> {isOpen ? 'Hide Recipe' : 'Full Recipe'}
                    </button>
                    <button
                      className={alreadyLogged ? 'btn btn-ghost' : 'btn btn-lime'}
                      style={{ flex: 1, padding: '8px 10px', fontSize: 12 }}
                      disabled={busy}
                      onClick={() => logLibraryRecipe(recipe)}
                    >
                      {alreadyLogged ? (
                        <>
                          <Check size={13} /> Log Again
                        </>
                      ) : (
                        <>
                          <Plus size={13} /> 1-Tap Log
                        </>
                      )}
                    </button>
                  </div>

                  {isOpen && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: 12,
                        borderRadius: 14,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span className="pill pill-blue" style={{ fontSize: 10 }}>
                          <Clock size={10} /> Prep {recipe.prepMin}m · Cook {recipe.cookMin}m
                        </span>
                        <span className="pill pill-lime" style={{ fontSize: 10 }}>
                          ✓ {recipe.verifiedTotals.kcal} kcal · {recipe.verifiedTotals.proteinG}g P · {recipe.verifiedTotals.carbsG}g C · {recipe.verifiedTotals.fatG}g F
                        </span>
                      </div>

                      <div
                        style={{
                          padding: '8px 10px',
                          borderRadius: 10,
                          background: 'rgba(245,158,11,0.10)',
                          border: '1px solid rgba(245,158,11,0.35)',
                          fontSize: 11,
                          lineHeight: 1.45,
                        }}
                      >
                        <strong style={{ color: '#F59E0B', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                          <AlertTriangle size={12} /> EXACT-CALORIE GUARDRAIL
                        </strong>
                        {recipe.hiddenCalorieGuardrail}
                      </div>

                      {/* Micros */}
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-secondary)', letterSpacing: '0.07em', marginBottom: 6 }}>
                          MICRONUTRIENT CHECK
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                          {[
                            { k: 'Fiber', v: `${recipe.micros.fiberG}g`, c: '#10B981' },
                            { k: 'Sodium', v: `${recipe.micros.sodiumMg}mg`, c: '#F59E0B' },
                            { k: 'Potassium', v: `${recipe.micros.potassiumMg}mg`, c: 'var(--blue)' },
                            { k: 'Iron', v: `${recipe.micros.ironMg}mg`, c: '#A855F7' },
                          ].map((m) => (
                            <div key={m.k} style={{ background: 'var(--bg-surface)', padding: '6px 4px', borderRadius: 9, textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
                              <div style={{ fontSize: 9, color: m.c, fontWeight: 800 }}>{m.k.toUpperCase()}</div>
                              <div className="tabular" style={{ fontSize: 11, fontWeight: 800, marginTop: 2 }}>{m.v}</div>
                            </div>
                          ))}
                        </div>
                        <div style={{ fontSize: 11, color: '#38BDF8', fontWeight: 700, marginTop: 6 }}>
                          ★ {recipe.micros.highlight}
                        </div>
                      </div>

                      {/* Exact Weighed Ingredients */}
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--lime)', letterSpacing: '0.07em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Scale size={12} /> EXACT WEIGHED INGREDIENTS
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                          {recipe.ingredients.map((ing) => (
                            <div
                              key={ing.item}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: 12,
                                padding: '7px 9px',
                                borderRadius: 9,
                                background: 'var(--bg-surface)',
                                border: '1px solid var(--border-subtle)',
                                gap: 8,
                              }}
                            >
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 600 }}>
                                  {ing.item}
                                  {ing.note && <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}> ({ing.note})</span>}
                                </div>
                                {ing.kcal > 0 && (
                                  <div className="tabular" style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
                                    {ing.kcal} kcal · {ing.proteinG}g P · {ing.carbsG}g C · {ing.fatG}g F
                                  </div>
                                )}
                              </div>
                              <strong className="tabular" style={{ color: 'var(--lime)', flexShrink: 0 }}>
                                {ing.amount}
                              </strong>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Step-by-Step Instructions */}
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)', letterSpacing: '0.07em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                          <ChefHat size={12} /> STEP-BY-STEP COOKING INSTRUCTIONS
                        </div>
                        <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, lineHeight: 1.5 }}>
                          {recipe.steps.map((step, i) => (
                            <li key={i} style={{ color: 'var(--text-primary)' }}>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* SUBTAB 1: MEAL PLAN + 1-TAP LOG + INTERACTIVE SWAP PICKER */}
      {subTab === 'plan' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {todayMeals.map((meal) => {
            const alreadyLogged = logs.some((l) => l.customName === meal.nameEn);
            const swapOptions = SWAP_CATALOG[meal.slot] ?? SWAP_CATALOG.lunch;
            const isPickingSwap = swapPickerMeal?.id === meal.id;
            const isRecipeOpen = openRecipeMealId === meal.id;
            const recipe = getRecipeForMeal(meal.nameEn, meal.kcal, meal.proteinG, meal.carbsG, meal.fatG);

            return (
              <div key={meal.id} className="card card-interactive">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    {meal.slot.replace('_', ' ')} · {recipe.prepMin + recipe.cookMin} min
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className={`chip ${meal.mode === 'cook' ? 'active' : ''}`}
                      style={{ padding: '4px 9px', fontSize: 11 }}
                      onClick={() => toggleCookOrder(meal)}
                    >
                      <ChefHat size={11} /> {meal.mode === 'cook' ? 'Cook' : 'Order'}
                    </button>
                    <button
                      className={`chip ${isPickingSwap ? 'active' : ''}`}
                      style={{ padding: '4px 9px', fontSize: 11 }}
                      onClick={() => setSwapPickerMeal(isPickingSwap ? null : meal)}
                    >
                      <RefreshCw size={11} /> Swap
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginTop: 8 }}>
                  <img
                    src={getMealPhoto(meal.slot)}
                    alt={meal.nameEn}
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 14,
                      objectFit: 'cover',
                      flexShrink: 0,
                      background: 'var(--bg-elevated)',
                    }}
                  />
                  <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.25 }}>{meal.nameEn}</div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.45 }}>
                  {recipe.summary}
                </div>
                <div className="tabular" style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                  <strong style={{ color: 'var(--lime)' }}>{meal.kcal} kcal</strong> · {meal.proteinG}g P · {meal.carbsG}g C · {meal.fatG}g F ·{' '}
                  <span style={{ color: '#10B981' }}>{recipe.micros.fiberG}g Fiber</span>
                </div>

                {/* Action Row: Recipe Guide + 1-Tap Log */}
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    className={isRecipeOpen ? 'btn btn-blue' : 'btn btn-ghost'}
                    style={{ flex: 1, padding: '8px 10px', fontSize: 12 }}
                    onClick={() => setOpenRecipeMealId(isRecipeOpen ? null : meal.id)}
                  >
                    <BookOpen size={13} /> {isRecipeOpen ? 'Hide Recipe' : 'How to Cook'}
                  </button>
                  <button
                    className={alreadyLogged ? 'btn btn-ghost' : 'btn btn-lime'}
                    style={{ flex: 1, padding: '8px 10px', fontSize: 12 }}
                    disabled={busy}
                    onClick={() => logPlannedMeal(meal)}
                  >
                    <CheckCircle2 size={14} /> {alreadyLogged ? 'Logged ✓' : 'Log Meal'}
                  </button>
                  {meal.mode === 'order' && meal.partnerUrl && (
                    <a
                      href={meal.partnerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-blue"
                      style={{ padding: '8px 10px', fontSize: 12, textDecoration: 'none' }}
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>

                {/* FULL A-TO-Z PRECISION RECIPE, MICROS & COOKING GUIDE */}
                {isRecipeOpen && (
                  <div
                    className="pop-burst"
                    style={{
                      marginTop: 12,
                      padding: 13,
                      borderRadius: 15,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-strong)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    {/* Prep / Cook / Difficulty Strip */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, fontWeight: 700 }}>
                      <span style={{ color: 'var(--lime)', display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Clock size={12} /> Prep {recipe.prepMin}m · Cook {recipe.cookMin}m
                      </span>
                      <span style={{ color: 'var(--blue)' }}>{recipe.difficulty} · Exact Scale Plan</span>
                    </div>

                    {/* Hidden-Calorie Guardrail */}
                    <div
                      style={{
                        background: 'rgba(245, 158, 11, 0.14)',
                        border: '1px solid rgba(245, 158, 11, 0.45)',
                        borderRadius: 11,
                        padding: '9px 10px',
                        fontSize: 11,
                        lineHeight: 1.45,
                        color: '#FDE68A',
                      }}
                    >
                      <div style={{ fontWeight: 800, color: 'var(--amber)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
                        <AlertTriangle size={12} /> EXACT-CALORIE GUARDRAIL
                      </div>
                      {recipe.hiddenCalorieGuardrail}
                    </div>

                    {/* Full Macros & Micronutrients Breakdown */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-secondary)', letterSpacing: '0.07em' }}>
                          VERIFIED MACRO &amp; MICRO CHECK
                        </span>
                        <span className="tabular" style={{ fontSize: 10, fontWeight: 800, color: 'var(--emerald)' }}>
                          ✓ {recipe.verifiedTotals.kcal} kcal · {recipe.verifiedTotals.proteinG}g P · {recipe.verifiedTotals.carbsG}g C · {recipe.verifiedTotals.fatG}g F
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                        {[
                          { k: 'Fiber', v: `${recipe.micros.fiberG}g`, c: '#10B981' },
                          { k: 'Sodium', v: `${recipe.micros.sodiumMg}mg`, c: '#F59E0B' },
                          { k: 'Potassium', v: `${recipe.micros.potassiumMg}mg`, c: 'var(--blue)' },
                          { k: 'Iron', v: `${recipe.micros.ironMg}mg`, c: '#A855F7' },
                        ].map((m) => (
                          <div key={m.k} style={{ background: 'var(--bg-surface)', padding: '6px 4px', borderRadius: 9, textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
                            <div style={{ fontSize: 9, color: m.c, fontWeight: 800 }}>{m.k.toUpperCase()}</div>
                            <div className="tabular" style={{ fontSize: 11, fontWeight: 800, marginTop: 2 }}>{m.v}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ fontSize: 11, color: '#38BDF8', fontWeight: 700, marginTop: 6 }}>
                        ★ {recipe.micros.highlight}
                      </div>
                    </div>

                    {/* Exact Weighed Ingredients */}
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--lime)', letterSpacing: '0.07em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Scale size={12} /> EXACT WEIGHED INGREDIENTS (SCALE-SCALED)
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        {recipe.ingredients.map((ing) => (
                          <div
                            key={ing.item}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              fontSize: 12,
                              padding: '7px 9px',
                              borderRadius: 9,
                              background: 'var(--bg-surface)',
                              border: '1px solid var(--border-subtle)',
                              gap: 8,
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 600 }}>
                                {ing.item}
                                {ing.note && <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}> ({ing.note})</span>}
                              </div>
                              {ing.kcal > 0 && (
                                <div className="tabular" style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
                                  {ing.kcal} kcal · {ing.proteinG}g P · {ing.carbsG}g C · {ing.fatG}g F
                                </div>
                              )}
                            </div>
                            <strong className="tabular" style={{ color: 'var(--lime)', flexShrink: 0 }}>
                              {ing.amount}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Step-by-Step Checkable A-to-Z Cooking Instructions */}
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)', letterSpacing: '0.07em', marginBottom: 6 }}>
                        A-TO-Z COOKING STEPS (TAP TO CHECK OFF)
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {recipe.steps.map((step, idx) => {
                          const key = `${meal.id}-${idx}`;
                          const done = Boolean(checkedSteps[key]);
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))}
                              style={{
                                textAlign: 'left',
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 8,
                                padding: '8px 9px',
                                borderRadius: 10,
                                background: done ? 'rgba(16,185,129,0.14)' : 'var(--bg-elevated)',
                                border: `1px solid ${done ? '#10B981' : 'var(--border-subtle)'}`,
                                color: done ? 'var(--text-secondary)' : 'var(--text-primary)',
                                textDecoration: done ? 'line-through' : 'none',
                                fontSize: 12,
                                lineHeight: 1.45,
                                cursor: 'pointer',
                              }}
                            >
                              <span
                                style={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: '50%',
                                  background: done ? 'var(--emerald)' : 'var(--lime)',
                                  color: '#ffffff',
                                  fontWeight: 900,
                                  fontSize: 11,
                                  display: 'grid',
                                  placeItems: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                {done ? '✓' : idx + 1}
                              </span>
                              <span>{step}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Interactive Swap Picker Drawer */}
                {isPickingSwap && (
                  <div
                    className="pop-burst"
                    style={{
                      marginTop: 12,
                      padding: 10,
                      borderRadius: 13,
                      background: 'var(--bg-elevated)',
                      border: '1px solid rgba(0,212,255,0.4)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--blue)' }}>
                        CHOOSE REPLACEMENT MEAL
                      </span>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '2px 6px', fontSize: 10 }}
                        onClick={() => setSwapPickerMeal(null)}
                      >
                        <X size={12} />
                      </button>
                    </div>
                    {swapOptions.map((opt) => (
                      <button
                        key={opt.nameEn}
                        disabled={busy}
                        onClick={() => applySwap(meal, opt)}
                        style={{
                          textAlign: 'left',
                          padding: '9px 10px',
                          borderRadius: 10,
                          background: 'var(--bg-elevated)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-primary)',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 12 }}>{opt.nameEn}</strong>
                          <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--lime)' }}>{opt.tag}</span>
                        </div>
                        <div className="tabular" style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                          {opt.kcal} kcal · {opt.proteinG}g P · {opt.carbsG}g C · {opt.fatG}g F
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SUBTAB 2: LOG FOOD (AI TEXT + CUSTOM FOOD + BARCODE + GCC DB WITH SERVING SIZES) */}
      {subTab === 'search' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          {/* Meal Slot Selector */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((slot) => (
              <button
                key={slot}
                className={`chip ${mealSlot === slot ? 'active' : ''}`}
                style={{ textTransform: 'capitalize' }}
                onClick={() => setMealSlot(slot)}
              >
                Logging to: {slot}
              </button>
            ))}
          </div>

          {/* MyFitnessPal-Style Food Search + Live Barcode Scanner */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Search size={14} color="var(--lime)" /> Search Food Database
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '6px 10px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  onClick={() => setPlateScannerOpen(true)}
                >
                  <Sparkles size={13} /> Snap Plate
                </button>
                <button
                  type="button"
                  className="btn btn-blue"
                  style={{ padding: '6px 10px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  onClick={() => setScannerOpen(true)}
                >
                  <Camera size={13} /> Barcode
                </button>
              </div>
            </div>

            <input
              className="input"
              placeholder="Search any food (Chicken, Machboos, Shawarma, Rice, Oats, Labneh...)"
              value={query}
              onChange={(e) => runSearch(e.target.value)}
            />
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
              Tap any food below to pick your exact portion, unit (g, kg, lb, tbsp, tsp, cups), and cooking style.
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 10 }}>
              {results.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '16px 8px', fontSize: 12, color: 'var(--text-secondary)' }}>
                  No matching foods found — try another spelling, tap <strong>Scan Barcode</strong>, or use <strong>Add Custom</strong> below.
                </div>
              ) : (
                results.map((food) => {
                  const srvFactor = (food.servingSizeG || 100) / 100;
                  const srvKcal = Math.round(food.kcalPer100g * srvFactor);
                  const srvPro = Number((food.proteinPer100g * srvFactor).toFixed(1));
                  return (
                    <button
                      key={food.id}
                      type="button"
                      onClick={() => setSelectedFood({ food, source: 'search' })}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-primary)',
                        padding: '10px 12px',
                        borderRadius: 12,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: 13 }}>{food.nameEn}</div>
                        <div className="tabular" style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                          <strong style={{ color: 'var(--lime)' }}>{srvKcal} kcal</strong> · {srvPro}g P · {food.servingLabelEn}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3, flexWrap: 'wrap' }}>
                          {food.brand && (
                            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--blue)' }}>{food.brand}</span>
                          )}
                          <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                            {food.preparationState}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, color: 'var(--lime)', fontWeight: 800, fontSize: 11 }}>
                        Choose <ChevronRight size={15} />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Natural Language AI Food Logger */}
          <div className="card card-hero">
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--lime)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Sparkles size={13} /> Quick AI Text Logger
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                placeholder="e.g. 250g chicken, 1.5 cups rice, 2 tp olive oil, 0.5 lb steak..."
                value={nlInput}
                onChange={(e) => setNlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && logNaturalLanguage()}
              />
              <button className="btn btn-lime" disabled={busy} onClick={logNaturalLanguage}>
                Log
              </button>
            </div>
          </div>

          {/* Custom Food Entry Toggle & Form */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 800 }}>Log Any Custom Food / Meal</span>
              <button className="chip active" onClick={() => setShowCustomForm((s) => !s)}>
                <Plus size={12} /> {showCustomForm ? 'Close' : 'Add Custom'}
              </button>
            </div>
            {showCustomForm && (
              <form onSubmit={logCustomFood} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                <input
                  className="input"
                  placeholder="Food name (e.g. Grilled Chicken Burger)"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  required
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 6 }}>
                  <div>
                    <label style={{ fontSize: 10, color: 'var(--text-secondary)' }}>Amount</label>
                    <input
                      className="input"
                      type="number"
                      step="any"
                      min="0.1"
                      value={customQty}
                      onChange={(e) => setCustomQty(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 10, color: 'var(--text-secondary)' }}>Unit</label>
                    <select
                      className="input"
                      value={customUnit}
                      onChange={(e) => setCustomUnit(e.target.value as FoodUnit)}
                    >
                      {FOOD_UNIT_OPTIONS.map((opt) => (
                        <option key={opt.unit} value={opt.unit}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                  <div>
                    <label style={{ fontSize: 10, color: 'var(--text-secondary)' }}>Kcal</label>
                    <input className="input" type="number" value={customKcal} onChange={(e) => setCustomKcal(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: 10, color: 'var(--blue)' }}>Pro (g)</label>
                    <input className="input" type="number" value={customPro} onChange={(e) => setCustomPro(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: 10, color: '#F59E0B' }}>Carb (g)</label>
                    <input className="input" type="number" value={customCarb} onChange={(e) => setCustomCarb(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: 10, color: '#A855F7' }}>Fat (g)</label>
                    <input className="input" type="number" value={customFat} onChange={(e) => setCustomFat(e.target.value)} />
                  </div>
                </div>
                <button type="submit" className="btn btn-lime" disabled={busy}>
                  Save &amp; Log to {mealSlot}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: TODAY'S FOOD DIARY (VIEW & DELETE LOGGED ITEMS) */}
      {subTab === 'diary' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontWeight: 800, fontSize: 15 }}>Today&apos;s Food Diary</span>
            <button className="chip active" onClick={() => setSubTab('search')}>
              <Plus size={12} /> Log Food
            </button>
          </div>
          {logs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '22px 10px', color: 'var(--text-secondary)', fontSize: 13 }}>
              Nothing logged yet today — tap <strong>Log This Meal</strong> on your Meal Plan or search any food!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {logs.map((item) => {
                const isEditing = editingLogId === item.id;
                const previewQty = Math.max(0.1, Number(editQty) || 0);
                const previewGrams = convertFoodQuantityToGrams(previewQty, editUnit, item.grams || 100);
                const previewRatio = previewGrams / Math.max(0.1, item.grams || 100);
                return (
                  <div
                    key={item.id}
                    style={{
                      background: 'var(--bg-elevated)',
                      padding: '10px 12px',
                      borderRadius: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)', textTransform: 'uppercase' }}>
                            {item.mealSlot}
                          </span>
                          <span
                            className="tabular"
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              color: 'var(--text-secondary)',
                              background: 'var(--bg-surface)',
                              border: '1px solid var(--border-subtle)',
                              padding: '1px 6px',
                              borderRadius: 99,
                            }}
                          >
                            {formatAmountLabel(item.quantity, item.unit, item.grams)}
                          </span>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 13, marginTop: 2 }}>{item.customName}</div>
                        <div className="tabular" style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                          <strong style={{ color: 'var(--lime)' }}>{item.kcal} kcal</strong> · {item.proteinG}g P · {item.carbsG}g C · {item.fatG}g F
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '6px 8px' }}
                          title="Edit amount & unit"
                          onClick={() => (isEditing ? setEditingLogId(null) : startEditLog(item))}
                        >
                          <Pencil size={13} />
                        </button>
                        <button className="btn btn-coral" style={{ padding: '6px 8px' }} onClick={() => deleteLog(item.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div
                        style={{
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 10,
                          padding: 9,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 7,
                        }}
                      >
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 6 }}>
                          <input
                            className="input"
                            type="number"
                            step="any"
                            min="0.1"
                            value={editQty}
                            onChange={(e) => setEditQty(e.target.value)}
                            aria-label="Edit food amount"
                          />
                          <select
                            className="input"
                            value={editUnit}
                            onChange={(e) => setEditUnit(e.target.value as FoodUnit)}
                            aria-label="Edit food unit"
                          >
                            {FOOD_UNIT_OPTIONS.map((opt) => (
                              <option key={opt.unit} value={opt.unit}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="tabular" style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                          New total: <strong style={{ color: 'var(--lime)' }}>{Math.round(item.kcal * previewRatio)} kcal</strong> ·{' '}
                          {(item.proteinG * previewRatio).toFixed(1)}g P · {(item.carbsG * previewRatio).toFixed(1)}g C ·{' '}
                          {(item.fatG * previewRatio).toFixed(1)}g F ({previewGrams}g)
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn-lime"
                            style={{ flex: 1, padding: '7px 10px', fontSize: 11 }}
                            disabled={busy}
                            onClick={() => saveEditLog(item)}
                          >
                            Save Amount
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: '7px 10px', fontSize: 11 }}
                            onClick={() => setEditingLogId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 4: INTERACTIVE GROCERY LIST */}
      {subTab === 'grocery' && (
        <div className="card">
          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 10 }}>Smart Aisle-Grouped Grocery List</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(mealPlan?.groceryList ?? []).map((item: any) => {
              const checked = checkedGrocery.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() =>
                    setCheckedGrocery((prev) =>
                      prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id],
                    )
                  }
                  style={{
                    background: checked ? 'rgba(16,185,129,0.14)' : 'var(--bg-elevated)',
                    border: `1px solid ${checked ? '#10B981' : 'var(--border-subtle)'}`,
                    color: 'var(--text-primary)',
                    padding: '10px 12px',
                    borderRadius: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontWeight: 700, textDecoration: checked ? 'line-through' : 'none', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Check size={14} color={checked ? '#10B981' : '#64748B'} /> {item.nameEn}
                  </span>
                  <span className="tabular" style={{ color: 'var(--text-secondary)', fontSize: 11 }}>
                    {item.quantity} {item.unit} · {item.aisle}
                  </span>
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <a className="btn btn-ghost" style={{ flex: 1, textDecoration: 'none' }} href="https://minutes.noon.com" target="_blank" rel="noreferrer">
              Noon Minutes <ExternalLink size={12} />
            </a>
            <a className="btn btn-ghost" style={{ flex: 1, textDecoration: 'none' }} href="https://www.carrefouruae.com" target="_blank" rel="noreferrer">
              Carrefour UAE <ExternalLink size={12} />
            </a>
          </div>
        </div>
      )}

      {/* SUBTAB 5: EVIDENCE-BASED SUPPLEMENTS & DAILY STACK */}
      {subTab === 'supps' && (() => {
        const myStack = suppList.filter((s) => inStackIds.includes(s.id));
        const catalogOthers = suppList.filter((s) => !inStackIds.includes(s.id));
        const takenCount = myStack.filter((s) => takenTodayIds.includes(s.id)).length;
        const pct = myStack.length ? Math.round((takenCount / myStack.length) * 100) : 0;

        const toggleTaken = (id: string) => {
          const next = takenTodayIds.includes(id)
            ? takenTodayIds.filter((x) => x !== id)
            : [...takenTodayIds, id];
          setTakenTodayIds(next);
          localStorage.setItem(`athleos_supps_taken_${new Date().toISOString().slice(0, 10)}`, JSON.stringify(next));
        };

        const toggleInStack = (id: string) => {
          const next = inStackIds.includes(id) ? inStackIds.filter((x) => x !== id) : [...inStackIds, id];
          setInStackIds(next);
          localStorage.setItem('athleos_stack_ids', JSON.stringify(next));
        };

        const addCustomSupp = () => {
          if (!newSuppName.trim() || !newSuppDose.trim()) return;
          const item: SupplementItem = {
            id: `supp-custom-${Date.now()}`,
            name: newSuppName.trim(),
            category: 'Vitamins & Minerals',
            dose: newSuppDose.trim(),
            timing: newSuppTiming.trim() || 'Daily',
            tier: 'Tier 2 · High Value',
            benefits: 'Custom supplement added to your personal daily stack.',
            howToTake: `Take ${newSuppDose.trim()} — ${newSuppTiming.trim() || 'as directed'}.`,
            caution: 'Verify dosing and interactions with a qualified healthcare professional.',
            defaultInStack: true,
          };
          const customOnly = suppList.filter((s) => s.id.startsWith('supp-custom-'));
          const nextCustom = [...customOnly, item];
          localStorage.setItem('athleos_custom_supps', JSON.stringify(nextCustom));
          setSuppList((prev) => [...prev, item]);
          const nextStack = [...inStackIds, item.id];
          setInStackIds(nextStack);
          localStorage.setItem('athleos_stack_ids', JSON.stringify(nextStack));
          setNewSuppName('');
          setNewSuppDose('');
          setShowAddSupp(false);
          showToast(`Added ${item.name} to your daily stack`);
        };

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Daily Stack Progress Card */}
            <div className="card card-hero">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--lime)', letterSpacing: '0.07em' }}>
                    DAILY SUPPLEMENT STACK
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>
                    {takenCount} / {myStack.length} Taken Today
                  </div>
                </div>
                <button className="btn btn-lime" style={{ padding: '7px 11px', fontSize: 11 }} onClick={() => setShowAddSupp((v) => !v)}>
                  <Plus size={13} /> Add Custom
                </button>
              </div>
              <div style={{ height: 8, borderRadius: 99, background: 'var(--border-subtle)', marginTop: 10, overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: 'var(--emerald)', transition: 'width 0.35s ease' }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 8 }}>
                Evidence-based essentials only — tap each item to check off today&apos;s dose or view exact timing &amp; science.
              </div>
            </div>

            {showAddSupp && (
              <div className="card pop-burst" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontWeight: 800, fontSize: 13 }}>Add Custom Supplement / Vitamin</div>
                <input
                  className="input"
                  value={newSuppName}
                  onChange={(e) => setNewSuppName(e.target.value)}
                  placeholder="Name (e.g. Ashwagandha KSM-66, Vitamin B12, Collagen)"
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <input
                    className="input"
                    value={newSuppDose}
                    onChange={(e) => setNewSuppDose(e.target.value)}
                    placeholder="Dose (e.g. 600mg)"
                  />
                  <input
                    className="input"
                    value={newSuppTiming}
                    onChange={(e) => setNewSuppTiming(e.target.value)}
                    placeholder="Timing (e.g. Before bed)"
                  />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-lime" style={{ flex: 1 }} onClick={addCustomSupp}>
                    Save to My Stack
                  </button>
                  <button className="btn btn-ghost" onClick={() => setShowAddSupp(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Active Daily Stack List */}
            {myStack.map((s) => {
              const taken = takenTodayIds.includes(s.id);
              const open = expandedSuppId === s.id;
              return (
                <div key={s.id} className="card" style={{ borderColor: taken ? 'var(--emerald)' : undefined }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <button
                      onClick={() => toggleTaken(s.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        textAlign: 'left',
                        flex: 1,
                        color: 'var(--text-primary)',
                      }}
                    >
                      <span
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 9,
                          background: taken ? 'var(--emerald)' : 'var(--bg-elevated)',
                          border: `1.5px solid ${taken ? 'var(--emerald)' : 'var(--border-strong)'}`,
                          color: '#ffffff',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {taken && <Check size={14} />}
                      </span>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 14, textDecoration: taken ? 'line-through' : 'none' }}>
                          {s.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                          <strong style={{ color: 'var(--lime)' }}>{s.dose}</strong> · {s.timing}
                        </div>
                      </div>
                    </button>
                    <button
                      className="chip"
                      style={{ padding: '5px 9px', fontSize: 11 }}
                      onClick={() => setExpandedSuppId(open ? null : s.id)}
                    >
                      {open ? 'Hide' : 'Guide'}
                    </button>
                  </div>

                  {open && (
                    <div
                      className="pop-burst"
                      style={{
                        marginTop: 11,
                        padding: 11,
                        borderRadius: 12,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 7,
                        fontSize: 12,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)' }}>{s.category.toUpperCase()}</span>
                        <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--emerald)' }}>{s.tier}</span>
                      </div>
                      <div><strong>Why it works:</strong> {s.benefits}</div>
                      <div><strong>How to take:</strong> {s.howToTake}</div>
                      <div style={{ color: 'var(--amber)', fontSize: 11 }}>
                        <AlertTriangle size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                        {s.caution}
                      </div>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '6px 10px', fontSize: 11, alignSelf: 'flex-start', marginTop: 2 }}
                        onClick={() => toggleInStack(s.id)}
                      >
                        Remove from Daily Stack
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Optional Add-Ons */}
            {catalogOthers.length > 0 && (
              <div className="card">
                <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8 }}>Optional Performance &amp; Health Add-Ons</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {catalogOthers.map((s) => (
                    <div
                      key={s.id}
                      style={{
                        background: 'var(--bg-elevated)',
                        padding: '10px 12px',
                        borderRadius: 12,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{s.dose} · {s.timing}</div>
                      </div>
                      <button className="btn btn-lime" style={{ padding: '6px 10px', fontSize: 11 }} onClick={() => toggleInStack(s.id)}>
                        <Plus size={12} /> Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: '0 8px' }}>
              Educational supplement guidance only — not medical advice. Check bloodwork and consult a physician before starting new vitamins or if you have medical conditions.
            </div>
          </div>
        );
      })()}

      {selectedFood && (
        <FoodPortionModal
          food={selectedFood.food}
          source={selectedFood.source}
          initialMealSlot={mealSlot}
          dailyTargets={{ kcal: kcalTarget, proteinG: proTarget, carbsG: carbTarget, fatG: fatTarget }}
          busy={busy}
          onClose={() => setSelectedFood(null)}
          onConfirmLog={handleConfirmPortionLog}
        />
      )}

      {scannerOpen && (
        <BarcodeScannerModal
          onClose={() => setScannerOpen(false)}
          onBarcodeDetected={handleBarcodeDetected}
        />
      )}

      <SnapPlateModal
        open={plateScannerOpen}
        defaultMealSlot={mealSlot}
        userAllergies={nutritionData?.profile?.allergies ?? nutritionData?.allergies ?? []}
        onClose={() => setPlateScannerOpen(false)}
        onLogged={(summaryText) => {
          setToast(summaryText);
          setTimeout(() => setToast(''), 4000);
          onRefresh();
        }}
      />
    </div>
  );
};
