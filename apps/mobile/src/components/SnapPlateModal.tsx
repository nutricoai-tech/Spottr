import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Flame,
  Image as ImageIcon,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import {
  VERIFIED_RESTAURANT_CHAINS,
  buildScanResultFromMenuSelections,
  computeScanTotals,
  findVerifiedChain,
  getChainMenuItems,
  type MenuItemKind,
  type PlateScanResult,
  type ScannedPlateLineItem,
} from '@athleos/shared';
import { apiRequest } from '../services/api';

interface Props {
  open: boolean;
  defaultMealSlot: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  userAllergies?: string[];
  onClose: () => void;
  onLogged: (summaryText: string) => void;
}

const FEATURED_CHAINS = [
  "McDonald's",
  'KFC',
  'Al Baik',
  "Nando's",
  'Subway',
  'Shake Shack',
  'Chipotle',
  "Raising Cane's",
  'Five Guys',
  'Starbucks',
  'Zaatar w Zeit',
  "P.F. Chang's",
];

const QUICK_EXTRAS: Array<{
  label: string;
  name: string;
  servingLabel: string;
  proteinG: number;
  carbsG: number;
  fatG: number;
  sodiumMg: number;
  allergens: string[];
}> = [
  { label: '+ Garlic Mayo (160)', name: 'Garlic Mayo / Toum Dip', servingLabel: '1 tub (28g)', proteinG: 0, carbsG: 2, fatG: 17, sodiumMg: 210, allergens: ['egg'] },
  { label: '+ Ranch Dip (150)', name: 'Creamy Ranch Dip', servingLabel: '1 cup (30g)', proteinG: 1, carbsG: 2, fatG: 15, sodiumMg: 260, allergens: ['dairy', 'egg'] },
  { label: '+ BBQ Sauce (45)', name: 'BBQ Dipping Sauce', servingLabel: '1 tub (28g)', proteinG: 0, carbsG: 11, fatG: 0, sodiumMg: 260, allergens: [] },
  { label: '+ Cooking Oil (120)', name: 'Restaurant Cooking Oil / Butter', servingLabel: '1 tbsp (14g)', proteinG: 0, carbsG: 0, fatG: 13.5, sodiumMg: 0, allergens: [] },
];

async function compressImageToBase64(file: File): Promise<{ base64: string; dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read photo'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        const maxSide = 1024;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
        resolve({ base64, dataUrl, mimeType: 'image/jpeg' });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const SnapPlateModal: React.FC<Props> = ({ open, defaultMealSlot, userAllergies = [], onClose, onLogged }) => {
  const [restaurantHint, setRestaurantHint] = useState('');
  const [orderText, setOrderText] = useState('');
  const [mealSlot, setMealSlot] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>(defaultMealSlot);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState<string>('image/jpeg');
  const [scanning, setScanning] = useState(false);
  const [logging, setLogging] = useState(false);
  const [error, setError] = useState('');
  const [scanResult, setScanResult] = useState<PlateScanResult | null>(null);
  const [items, setItems] = useState<ScannedPlateLineItem[]>([]);
  const [showAllChains, setShowAllChains] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCategory, setMenuCategory] = useState<'all' | MenuItemKind>('all');
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const selectedChain = useMemo(() => findVerifiedChain(restaurantHint), [restaurantHint]);

  const chainMenuItems = useMemo(
    () => (selectedChain ? getChainMenuItems(selectedChain.id) : []),
    [selectedChain],
  );

  const availableCategories = useMemo(() => {
    const order: MenuItemKind[] = ['main', 'side', 'drink', 'sauce', 'dessert'];
    return order.filter((k) => chainMenuItems.some((item) => item.kind === k));
  }, [chainMenuItems]);

  const filteredMenuItems = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return chainMenuItems.filter((item) => {
      if (menuCategory !== 'all' && item.kind !== menuCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.aliases.some((a) => a.toLowerCase().includes(q)) ||
        item.servingLabel.toLowerCase().includes(q)
      );
    });
  }, [chainMenuItems, menuCategory, menuSearch]);

  const pickedSummary = useMemo(() => {
    let count = 0;
    let kcal = 0;
    let proteinG = 0;
    for (const item of chainMenuItems) {
      const qty = selectedQuantities[item.id] ?? 0;
      if (qty > 0) {
        count += qty;
        kcal += Math.round(item.kcal * qty);
        proteinG += item.proteinG * qty;
      }
    }
    return { count, kcal, proteinG: Math.round(proteinG) };
  }, [chainMenuItems, selectedQuantities]);

  const selectChainName = (name: string) => {
    const isSame = restaurantHint.toLowerCase() === name.toLowerCase();
    setRestaurantHint(isSame ? '' : name);
    setSelectedQuantities({});
    setMenuSearch('');
    setMenuCategory('all');
  };

  const adjustMenuQty = (itemId: string, delta: number) => {
    setSelectedQuantities((prev) => {
      const next = Math.max(0, Math.min(12, (prev[itemId] ?? 0) + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const matchingChains = useMemo(() => {
    const q = restaurantHint.trim().toLowerCase();
    if (!q) return [];
    return VERIFIED_RESTAURANT_CHAINS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.aliases.some((a) => a.toLowerCase().includes(q)),
    ).slice(0, 6);
  }, [restaurantHint]);

  const liveTotals = useMemo(() => computeScanTotals(items), [items]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImageToBase64(file);
      setPhotoPreview(compressed.dataUrl);
      setPhotoBase64(compressed.base64);
      setPhotoMime(compressed.mimeType);
    } catch (err: any) {
      setError(err?.message || 'Could not process image');
    } finally {
      e.target.value = '';
    }
  };

  const runScan = async () => {
    const pickedSelections = Object.entries(selectedQuantities)
      .filter(([, qty]) => qty > 0)
      .map(([itemId, quantity]) => ({ itemId, quantity }));

    const pickedResult =
      selectedChain && pickedSelections.length > 0
        ? buildScanResultFromMenuSelections({
            chainId: selectedChain.id,
            selections: pickedSelections,
            userAllergies,
          })
        : null;

    if (!photoBase64 && !orderText.trim() && pickedResult) {
      setError('');
      setScanResult(pickedResult);
      setItems(pickedResult.items);
      return;
    }

    if (!photoBase64 && !restaurantHint.trim() && !orderText.trim() && !pickedResult) {
      setError('Pick a restaurant menu item, take/upload a photo, or enter your order.');
      return;
    }
    setScanning(true);
    setError('');
    try {
      const res = await apiRequest<{ scan: PlateScanResult }>('/v1/nutrition/scan-plate', {
        method: 'POST',
        body: JSON.stringify({
          imageBase64: photoBase64 || undefined,
          mimeType: photoBase64 ? photoMime : undefined,
          restaurantHint: restaurantHint.trim() || undefined,
          orderText: orderText.trim() || undefined,
        }),
      });
      if (pickedResult) {
        const pickedNames = new Set(pickedResult.items.map((i) => i.name.toLowerCase()));
        const extraAiItems = res.scan.items.filter((i) => !pickedNames.has(i.name.toLowerCase()));
        const merged = [...pickedResult.items, ...extraAiItems];
        setScanResult({
          ...pickedResult,
          items: merged,
          allergyAlerts: Array.from(new Set([...pickedResult.allergyAlerts, ...res.scan.allergyAlerts])),
          hiddenCalorieAlerts: Array.from(new Set([...pickedResult.hiddenCalorieAlerts, ...res.scan.hiddenCalorieAlerts])),
          totals: computeScanTotals(merged),
        });
        setItems(merged);
      } else {
        setScanResult(res.scan);
        setItems(res.scan.items);
      }
    } catch (err: any) {
      if (pickedResult) {
        setScanResult(pickedResult);
        setItems(pickedResult.items);
      } else {
        setError(err?.message || 'Plate scan failed — please try again.');
      }
    } finally {
      setScanning(false);
    }
  };

  const updateItemQty = (id: string, qty: number) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, quantity: qty } : it)));
  };

  const toggleZeroSugar = (id: string) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const nextZero = !it.isZeroSugar;
        const carbsG = nextZero ? 0 : 42;
        const kcal = Math.round(it.proteinG * 4 + carbsG * 4 + it.fatG * 9);
        const cleanBase = it.name.replace(/\s*\(Zero\/Diet\)|\s*Zero\s*\/?\s*Diet|\s*Zero/gi, '').trim();
        return {
          ...it,
          isZeroSugar: nextZero,
          name: nextZero ? `${cleanBase} (Zero/Diet)` : cleanBase,
          carbsG,
          kcal,
        };
      }),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const addQuickExtra = (extra: (typeof QUICK_EXTRAS)[number]) => {
    const kcal = Math.round(extra.proteinG * 4 + extra.carbsG * 4 + extra.fatG * 9);
    setItems((prev) => [
      ...prev,
      {
        id: `extra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: extra.name,
        chainName: scanResult?.detectedRestaurant ?? (restaurantHint.trim() || undefined),
        kind: 'sauce',
        servingLabel: extra.servingLabel,
        quantity: 1,
        kcal,
        proteinG: extra.proteinG,
        carbsG: extra.carbsG,
        fatG: extra.fatG,
        fiberG: 0,
        sodiumMg: extra.sodiumMg,
        confidenceTier: 'official_chain',
        sourceLabel: 'Verified Restaurant Extra',
        allergens: extra.allergens,
      },
    ]);
  };

  const confirmAndLog = async () => {
    if (items.length === 0) return;
    setLogging(true);
    setError('');
    try {
      const chainPrefix = scanResult?.detectedRestaurant ? `${scanResult.detectedRestaurant}: ` : '';
      for (const item of items) {
        const mult = Math.max(0.25, Number(item.quantity) || 1);
        const proteinG = Number((item.proteinG * mult).toFixed(1));
        const carbsG = Number((item.carbsG * mult).toFixed(1));
        const fatG = Number((item.fatG * mult).toFixed(1));
        const fiberG = Number((item.fiberG * mult).toFixed(1));
        const kcal = Math.round(proteinG * 4 + carbsG * 4 + fatG * 9);
        const qtyLabel = mult === 1 ? '' : ` (${mult}×)`;
        const label = item.name.toLowerCase().includes((scanResult?.detectedRestaurant || '').toLowerCase())
          ? `${item.name}${qtyLabel}`
          : `${chainPrefix}${item.name}${qtyLabel}`;

        await apiRequest('/v1/meal-logs', {
          method: 'POST',
          body: JSON.stringify({
            mealSlot,
            customName: label,
            quantity: mult,
            unit: 'serving',
            kcal,
            proteinG,
            carbsG,
            fatG,
            fiberG,
            source: 'ai_plate_scan',
          }),
        });
      }
      onLogged(`Logged ${items.length} item${items.length > 1 ? 's' : ''} (${liveTotals.kcal} kcal · ${liveTotals.proteinG}g P)`);
      resetAndClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save meal log');
    } finally {
      setLogging(false);
    }
  };

  const resetAndClose = () => {
    setScanResult(null);
    setItems([]);
    setPhotoPreview(null);
    setPhotoBase64(null);
    setRestaurantHint('');
    setOrderText('');
    setSelectedQuantities({});
    setMenuSearch('');
    setMenuCategory('all');
    setError('');
    onClose();
  };

  const tierStyle =
    scanResult?.confidenceTier === 'official_chain'
      ? { bg: 'rgba(16,185,129,0.14)', border: 'rgba(16,185,129,0.38)', color: '#10B981' }
      : scanResult?.confidenceTier === 'live_verified'
        ? { bg: 'rgba(59,130,246,0.14)', border: 'rgba(59,130,246,0.38)', color: '#3B82F6' }
        : { bg: 'rgba(245,158,11,0.14)', border: 'rgba(245,158,11,0.38)', color: '#F59E0B' };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        background: 'rgba(8, 12, 22, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: 12,
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 520,
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 24,
          padding: 18,
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
        }}
      >
        {/* Header */}
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div className="row" style={{ gap: 10, alignItems: 'center' }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #2563EB, #0EA5E9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <Camera size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Snap-Your-Plate AI Scanner</div>
              <div className="muted" style={{ fontSize: 11 }}>
                Official nutrition for {VERIFIED_RESTAURANT_CHAINS.length}+ chains + live Vision AI
              </div>
            </div>
          </div>
          <button
            className="btn btn-secondary"
            style={{ width: 34, height: 34, padding: 0, borderRadius: 10 }}
            onClick={resetAndClose}
            aria-label="Close scanner"
          >
            <X size={16} />
          </button>
        </div>

        {/* Hidden file inputs for Camera & Gallery */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        {/* Step 1: Capture / Describe */}
        {!scanResult ? (
          <div className="col" style={{ gap: 12 }}>
            {/* Photo Capture Strip */}
            <div
              style={{
                borderRadius: 16,
                border: '1.5px dashed var(--border-subtle)',
                padding: 12,
                background: 'var(--bg-elevated)',
              }}
            >
              {photoPreview ? (
                <div style={{ position: 'relative' }}>
                  <img
                    src={photoPreview}
                    alt="Meal preview"
                    style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 12, display: 'block' }}
                  />
                  <button
                    className="btn btn-secondary"
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      padding: '4px 10px',
                      fontSize: 11,
                      borderRadius: 999,
                      background: 'rgba(0,0,0,0.72)',
                      color: '#fff',
                      border: 'none',
                    }}
                    onClick={() => {
                      setPhotoPreview(null);
                      setPhotoBase64(null);
                    }}
                  >
                    Remove photo
                  </button>
                </div>
              ) : (
                <div className="row" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1, fontSize: 12, padding: '11px 10px', gap: 6 }}
                    onClick={() => cameraInputRef.current?.click()}
                  >
                    <Camera size={15} /> Take Meal Photo
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ flex: 1, fontSize: 12, padding: '11px 10px', gap: 6 }}
                    onClick={() => galleryInputRef.current?.click()}
                  >
                    <ImageIcon size={15} /> Upload Photo
                  </button>
                </div>
              )}
              <div className="muted" style={{ fontSize: 11, marginTop: 8, textAlign: 'center' }}>
                Photo optional — or just pick a restaurant & type what you ordered below
              </div>
            </div>

            {/* Restaurant Name Input + Autocomplete */}
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 5 }}>
                Restaurant / Chain (Locks onto 95–99% official menu data)
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={14}
                  style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', opacity: 0.55 }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 32, fontSize: 13 }}
                  placeholder="e.g. KFC, McDonald's, Al Baik, Nando's, Shake Shack, Chipotle..."
                  value={restaurantHint}
                  onChange={(e) => {
                    setRestaurantHint(e.target.value);
                    setSelectedQuantities({});
                    setMenuSearch('');
                    setMenuCategory('all');
                  }}
                />
              </div>
              {matchingChains.length > 0 && !selectedChain && (
                <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                  {matchingChains.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="btn btn-secondary"
                      style={{
                        fontSize: 11,
                        padding: '4px 9px',
                        borderRadius: 999,
                        borderColor: restaurantHint === c.name ? 'var(--accent)' : undefined,
                      }}
                      onClick={() => selectChainName(c.name)}
                    >
                      <ShieldCheck size={11} style={{ marginRight: 4, color: '#10B981' }} />
                      {c.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Chain Pills */}
              <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {(showAllChains ? VERIFIED_RESTAURANT_CHAINS.map((c) => c.name) : FEATURED_CHAINS).map((name) => {
                  const active = restaurantHint.toLowerCase() === name.toLowerCase();
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => selectChainName(name)}
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '4px 9px',
                        borderRadius: 999,
                        border: `1px solid ${active ? 'var(--accent)' : 'var(--border-subtle)'}`,
                        background: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                        color: active ? 'var(--accent)' : 'var(--text-primary)',
                        cursor: 'pointer',
                      }}
                    >
                      {name}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowAllChains((s) => !s)}
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '4px 9px',
                    borderRadius: 999,
                    border: '1px solid var(--border-subtle)',
                    background: 'transparent',
                    color: 'var(--accent)',
                    cursor: 'pointer',
                  }}
                >
                  {showAllChains ? 'Show fewer' : `+${VERIFIED_RESTAURANT_CHAINS.length - FEATURED_CHAINS.length} more chains`}
                </button>
              </div>
            </div>

            {/* Interactive Official Chain Menu Picker (Drop-Down Selection + Quantity Steppers) */}
            {selectedChain && chainMenuItems.length > 0 && (
              <div
                style={{
                  borderRadius: 16,
                  border: '1px solid rgba(16,185,129,0.35)',
                  background: 'var(--bg-elevated)',
                  padding: 12,
                }}
              >
                <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 6 }}>
                  <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                    <ShieldCheck size={14} style={{ color: '#10B981' }} />
                    <span style={{ fontWeight: 800, fontSize: 12 }}>
                      {selectedChain.name} Official Menu ({chainMenuItems.length})
                    </span>
                  </div>
                  {pickedSummary.count > 0 && (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: 'rgba(16,185,129,0.16)',
                        color: '#10B981',
                      }}
                    >
                      {pickedSummary.count} picked · {pickedSummary.kcal} kcal
                    </span>
                  )}
                </div>

                {/* Search inside this restaurant's menu */}
                <div style={{ position: 'relative', marginBottom: 8 }}>
                  <Search
                    size={13}
                    style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', opacity: 0.55 }}
                  />
                  <input
                    className="input"
                    style={{ paddingLeft: 28, paddingTop: 7, paddingBottom: 7, fontSize: 12 }}
                    placeholder={`Search ${selectedChain.name} menu (e.g. breast, fries, coleslaw, zero)...`}
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                  />
                </div>

                {/* Category Filter Tabs */}
                <div className="row" style={{ gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
                  {(['all', ...availableCategories] as const).map((cat) => {
                    const label =
                      cat === 'all'
                        ? 'All'
                        : cat === 'main'
                          ? 'Mains'
                          : cat === 'side'
                            ? 'Sides'
                            : cat === 'drink'
                              ? 'Drinks'
                              : cat === 'sauce'
                                ? 'Sauces'
                                : 'Desserts';
                    const active = menuCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setMenuCategory(cat)}
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '3px 9px',
                          borderRadius: 999,
                          cursor: 'pointer',
                          border: `1px solid ${active ? 'var(--accent)' : 'var(--border-subtle)'}`,
                          background: active ? 'var(--accent-soft)' : 'var(--bg-card)',
                          color: active ? 'var(--accent)' : 'var(--text-secondary)',
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Scrollable Menu List with - / + Quantity Steppers */}
                <div className="col" style={{ gap: 6, maxHeight: 230, overflowY: 'auto', paddingRight: 2 }}>
                  {filteredMenuItems.map((item) => {
                    const qty = selectedQuantities[item.id] ?? 0;
                    return (
                      <div
                        key={item.id}
                        className="row"
                        style={{
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 10px',
                          borderRadius: 12,
                          background: qty > 0 ? 'var(--accent-soft)' : 'var(--bg-card)',
                          border: `1px solid ${qty > 0 ? 'var(--accent)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: 12, lineHeight: 1.25 }}>{item.name}</div>
                          <div className="muted" style={{ fontSize: 10.5, marginTop: 2 }}>
                            {item.servingLabel} · <strong>{item.kcal} kcal</strong> ({item.proteinG}P / {item.carbsG}C / {item.fatG}F)
                          </div>
                        </div>
                        <div className="row" style={{ gap: 5, alignItems: 'center', flexShrink: 0 }}>
                          {qty > 0 && (
                            <>
                              <button
                                type="button"
                                onClick={() => adjustMenuQty(item.id, -1)}
                                aria-label={`Remove one ${item.name}`}
                                style={{
                                  width: 26,
                                  height: 26,
                                  borderRadius: 8,
                                  border: '1px solid var(--border-subtle)',
                                  background: 'var(--bg-card)',
                                  color: 'var(--text-primary)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                <Minus size={13} />
                              </button>
                              <span style={{ minWidth: 18, textAlign: 'center', fontWeight: 800, fontSize: 12 }}>
                                {qty}
                              </span>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => adjustMenuQty(item.id, 1)}
                            aria-label={`Add ${item.name}`}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 8,
                              border: '1px solid var(--accent)',
                              background: 'var(--accent)',
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {filteredMenuItems.length === 0 && (
                    <div className="muted" style={{ fontSize: 11, textAlign: 'center', padding: '10px 4px' }}>
                      No menu match for "{menuSearch}" — type it in the box below or snap a photo for live AI lookup.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Order Details (Optional Fallback for Unlisted Items / Local Spots) */}
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 5 }}>
                {selectedChain
                  ? 'Unlisted item or special note? (Optional — pick from menu above for 100% accuracy)'
                  : 'What did you order? (Optional if photo is clear)'}
              </label>
              <textarea
                className="input"
                rows={2}
                style={{ fontSize: 13, resize: 'none' }}
                placeholder='e.g. "3 spicy chicken breast, medium fries & coleslaw" or any item not listed above'
                value={orderText}
                onChange={(e) => setOrderText(e.target.value)}
              />
            </div>

            {/* Meal Slot */}
            <div className="row" style={{ gap: 6 }}>
              {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setMealSlot(slot)}
                  style={{
                    flex: 1,
                    padding: '7px 6px',
                    borderRadius: 10,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'capitalize',
                    cursor: 'pointer',
                    border: `1px solid ${mealSlot === slot ? 'var(--accent)' : 'var(--border-subtle)'}`,
                    background: mealSlot === slot ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                    color: mealSlot === slot ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {slot}
                </button>
              ))}
            </div>

            {error && (
              <div
                style={{
                  padding: '9px 11px',
                  borderRadius: 12,
                  background: 'rgba(239,68,68,0.12)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  color: '#EF4444',
                  fontSize: 12,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary"
              disabled={scanning}
              style={{ width: '100%', padding: '13px 16px', fontSize: 14, fontWeight: 800, gap: 8 }}
              onClick={runScan}
            >
              <Sparkles size={16} />
              {scanning
                ? 'Analyzing Official Nutrition...'
                : pickedSummary.count > 0 && !photoBase64 && !orderText.trim()
                  ? `Review Official Order (${pickedSummary.count} item${pickedSummary.count > 1 ? 's' : ''} · ${pickedSummary.kcal} kcal)`
                  : 'Analyze Plate & Official Macros'}
            </button>
          </div>
        ) : (
          /* Step 2: Itemized Receipt Review Card (Always Confirm Before Logging) */
          <div className="col" style={{ gap: 12 }}>
            {/* Accuracy & Restaurant Banner */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 14,
                background: tierStyle.bg,
                border: `1px solid ${tierStyle.border}`,
              }}
            >
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                  <ShieldCheck size={16} style={{ color: tierStyle.color }} />
                  <span style={{ fontWeight: 800, fontSize: 12, color: tierStyle.color }}>
                    {scanResult.accuracyBadge}
                  </span>
                </div>
                {scanResult.detectedRestaurant && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: 'var(--bg-card)',
                    }}
                  >
                    {scanResult.detectedRestaurant}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 11, marginTop: 4, opacity: 0.9 }}>{scanResult.summaryNote}</div>
            </div>

            {/* Allergy Alerts */}
            {scanResult.allergyAlerts.length > 0 && (
              <div
                style={{
                  padding: '9px 11px',
                  borderRadius: 12,
                  background: 'rgba(239,68,68,0.12)',
                  border: '1px solid rgba(239,68,68,0.35)',
                  color: '#EF4444',
                  fontSize: 11,
                }}
              >
                <div className="row" style={{ gap: 6, alignItems: 'center', fontWeight: 800, marginBottom: 3 }}>
                  <AlertTriangle size={14} /> Allergy & Cross-Contact Safety Check
                </div>
                {scanResult.allergyAlerts.map((a, idx) => (
                  <div key={idx}>{a}</div>
                ))}
              </div>
            )}

            {/* Live Totals Card */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 16,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                  <Flame size={16} style={{ color: '#F97316' }} />
                  <span style={{ fontWeight: 900, fontSize: 20 }}>{liveTotals.kcal} kcal</span>
                </div>
                <span className="muted" style={{ fontSize: 11 }}>
                  Fiber {liveTotals.fiberG}g · Na {liveTotals.sodiumMg}mg
                </span>
              </div>
              <div className="row" style={{ gap: 10, marginTop: 8, fontSize: 12, fontWeight: 700 }}>
                <span style={{ color: '#10B981' }}>Protein {liveTotals.proteinG}g</span>
                <span style={{ color: '#3B82F6' }}>Carbs {liveTotals.carbsG}g</span>
                <span style={{ color: '#F59E0B' }}>Fat {liveTotals.fatG}g</span>
              </div>
            </div>

            {/* Itemized Receipt Rows */}
            <div className="col" style={{ gap: 8 }}>
              {items.map((item) => {
                const mult = item.quantity;
                const rowP = Number((item.proteinG * mult).toFixed(1));
                const rowC = Number((item.carbsG * mult).toFixed(1));
                const rowF = Number((item.fatG * mult).toFixed(1));
                const rowKcal = Math.round(rowP * 4 + rowC * 4 + rowF * 9);
                return (
                  <div
                    key={item.id}
                    style={{
                      padding: 11,
                      borderRadius: 14,
                      background: 'var(--bg-elevated)',
                      border: `1px solid ${item.allergyWarning ? 'rgba(239,68,68,0.45)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800, fontSize: 13 }}>{item.name}</div>
                        <div className="muted" style={{ fontSize: 11 }}>
                          {item.servingLabel} · {item.sourceLabel}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 900, fontSize: 13 }}>{rowKcal} kcal</div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#EF4444',
                            cursor: 'pointer',
                            padding: 2,
                          }}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="row" style={{ gap: 10, fontSize: 11, marginTop: 4, fontWeight: 600 }}>
                      <span>P {rowP}g</span>
                      <span>C {rowC}g</span>
                      <span>F {rowF}g</span>
                      <span className="muted">Na {Math.round(item.sodiumMg * mult)}mg</span>
                    </div>

                    {item.hiddenCalorieNote && (
                      <div style={{ fontSize: 11, color: '#F59E0B', marginTop: 4 }}>
                        Guardrail: {item.hiddenCalorieNote}
                      </div>
                    )}

                    {/* Portion & Drink Sugar Controls */}
                    <div className="row" style={{ gap: 5, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      {Array.from(new Set([0.5, 1, 1.5, 2, 3, 4, item.quantity]))
                        .sort((a, b) => a - b)
                        .map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => updateItemQty(item.id, q)}
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: 8,
                              cursor: 'pointer',
                              border: `1px solid ${item.quantity === q ? 'var(--accent)' : 'var(--border-subtle)'}`,
                              background: item.quantity === q ? 'var(--accent-soft)' : 'var(--bg-card)',
                              color: item.quantity === q ? 'var(--accent)' : 'var(--text-secondary)',
                            }}
                          >
                            {q}×
                          </button>
                        ))}
                      {item.zeroSugarToggleAvailable && (
                        <button
                          type="button"
                          onClick={() => toggleZeroSugar(item.id)}
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '3px 9px',
                            borderRadius: 8,
                            cursor: 'pointer',
                            marginLeft: 'auto',
                            border: `1px solid ${item.isZeroSugar ? '#10B981' : 'var(--border-subtle)'}`,
                            background: item.isZeroSugar ? 'rgba(16,185,129,0.14)' : 'var(--bg-card)',
                            color: item.isZeroSugar ? '#10B981' : 'var(--text-primary)',
                          }}
                        >
                          {item.isZeroSugar ? 'Zero Sugar ✓' : 'Switch to Zero Sugar'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Sauce / Hidden Oil Add-ons */}
            <div>
              <div className="muted" style={{ fontSize: 11, fontWeight: 700, marginBottom: 5 }}>
                Add hidden restaurant extras (sauces / oil):
              </div>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                {QUICK_EXTRAS.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => addQuickExtra(ex)}
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: '4px 8px',
                      borderRadius: 999,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                    }}
                  >
                    <Plus size={11} /> {ex.label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div style={{ color: '#EF4444', fontSize: 12, fontWeight: 600 }}>{error}</div>
            )}

            {/* Action Buttons */}
            <div className="row" style={{ gap: 8, marginTop: 4 }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1, padding: '12px 10px', fontSize: 13 }}
                onClick={() => {
                  setScanResult(null);
                  setItems([]);
                }}
              >
                Scan Again
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={logging || items.length === 0}
                style={{ flex: 2, padding: '12px 14px', fontSize: 13, fontWeight: 800, gap: 6 }}
                onClick={confirmAndLog}
              >
                <CheckCircle2 size={15} />
                {logging ? 'Logging...' : `Confirm & Log (${liveTotals.kcal} kcal)`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
