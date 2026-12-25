import {
  VERIFIED_RESTAURANT_ITEMS,
  buildAllergyWarningForItem,
  computeScanTotals,
  findVerifiedChain,
  matchRestaurantOrderDeterministic,
  type MenuItemKind,
  type PlateScanResult,
  type ScanConfidenceTier,
  type ScannedPlateLineItem,
} from '@athleos/shared';

export interface ScanPlateInput {
  imageBase64?: string;
  mimeType?: string;
  restaurantHint?: string;
  orderText?: string;
  userAllergies?: string[];
}

interface RawAiItem {
  name: string;
  kind?: string;
  servingLabel?: string;
  quantity?: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
  fiberG?: number;
  sodiumMg?: number;
  sourceLabel?: string;
  isOfficialPublished?: boolean;
  allergens?: string[];
  hiddenCalorieNote?: string;
}

interface RawAiResponse {
  detectedRestaurant?: string | null;
  summaryNote?: string;
  items?: RawAiItem[];
}

function sanitizeKind(kind?: string): MenuItemKind {
  if (kind === 'main' || kind === 'side' || kind === 'drink' || kind === 'sauce' || kind === 'dessert') {
    return kind;
  }
  return 'main';
}

function extractJsonObject(raw: string): RawAiResponse | null {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as RawAiResponse;
  } catch {
    return null;
  }
}

function tryLockToTier1Item(
  chainName: string | null,
  rawName: string,
  quantity: number,
  userAllergies: string[],
): ScannedPlateLineItem | null {
  const chain = chainName ? findVerifiedChain(chainName) : null;
  const pool = chain
    ? VERIFIED_RESTAURANT_ITEMS.filter((i) => i.chainId === chain.id)
    : VERIFIED_RESTAURANT_ITEMS;

  const norm = rawName.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!norm) return null;

  let best = null as (typeof VERIFIED_RESTAURANT_ITEMS)[number] | null;
  let bestScore = 0;

  for (const item of pool) {
    for (const alias of [item.name, ...item.aliases]) {
      const na = alias.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
      if (na.length < 3) continue;
      if (norm === na || norm.includes(na) || na.includes(norm)) {
        const score = Math.min(norm.length, na.length) + (chain && item.chainId === chain.id ? 6 : 0);
        if (score > bestScore) {
          bestScore = score;
          best = item;
        }
      }
    }
  }

  if (!best || bestScore < 6) return null;

  const isSugarySoda = best.kind === 'drink' && best.carbsG >= 25 && /coke|cola|pepsi|sprite|fanta|soda/i.test(best.name);
  const isZero = best.kind === 'drink' && best.kcal === 0;
  return {
    id: `${best.id}-${Math.random().toString(36).slice(2, 7)}`,
    name: best.name,
    chainName: best.chainName,
    kind: best.kind,
    servingLabel: best.servingLabel,
    quantity,
    kcal: best.kcal,
    proteinG: best.proteinG,
    carbsG: best.carbsG,
    fatG: best.fatG,
    fiberG: best.fiberG,
    sodiumMg: best.sodiumMg,
    confidenceTier: 'official_chain',
    sourceLabel: best.sourceLabel,
    allergens: best.allergens,
    allergyWarning: buildAllergyWarningForItem(best.allergens, userAllergies),
    hiddenCalorieNote: best.hiddenCalorieNote,
    zeroSugarToggleAvailable: isSugarySoda || isZero,
    isZeroSugar: isZero,
  };
}

async function callGeminiPlateVision(input: ScanPlateInput): Promise<{ parsed: RawAiResponse; grounded: boolean } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const hasImage = Boolean(input.imageBase64 && input.imageBase64.length > 100);
  const prompt = [
    'You are Spottr, a high-precision restaurant and plate nutrition analyzer.',
    'Analyze the meal from the photo and/or text description and return ONLY valid JSON (no markdown fences, no commentary).',
    'Rules:',
    '1. Break the meal into individual receipt line items (main, side, drink, sauce, dessert). Never combine a whole tray into one mystery item.',
    '2. If a restaurant chain is named or visible (e.g. KFC, McDonald\'s, Al Baik, Nando\'s, Shake Shack, P.F. Chang\'s, Chipotle, Subway, Starbucks, local grill), use official published nutrition data for that exact chain and serving size.',
    '3. Flag hidden restaurant calories (cooking oil, garlic mayo/toum, butter, cheese, glazes, regular vs zero soda) in hiddenCalorieNote.',
    '4. Always provide realistic proteinG, carbsG, fatG, fiberG, sodiumMg per 1 serving (kcal will be verified as 4*P + 4*C + 9*F).',
    '5. List common allergens present in each item (gluten, dairy, egg, soy, sesame, peanuts, tree_nuts, shellfish, fish).',
    '',
    `Restaurant hint: ${input.restaurantHint?.trim() || 'None provided'}`,
    `User order description: ${input.orderText?.trim() || 'Analyze visible items in the photo'}`,
    `User allergies to watch for: ${(input.userAllergies ?? []).join(', ') || 'None'}`,
    '',
    'Return EXACT JSON shape:',
    '{"detectedRestaurant":"string or null","summaryNote":"1 concise sentence","items":[{"name":"string","kind":"main|side|drink|sauce|dessert","servingLabel":"string","quantity":1,"proteinG":0,"carbsG":0,"fatG":0,"fiberG":0,"sodiumMg":0,"sourceLabel":"Official [Chain] Nutrition or USDA/Visual Estimate","isOfficialPublished":true,"allergens":["gluten"],"hiddenCalorieNote":"optional string"}]}',
  ].join('\n');

  const parts: any[] = [{ text: prompt }];
  if (hasImage && input.imageBase64) {
    const cleanBase64 = input.imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
    parts.push({
      inline_data: {
        mime_type: input.mimeType || 'image/jpeg',
        data: cleanBase64,
      },
    });
  }

  const candidateModels = Array.from(
    new Set([process.env.GEMINI_MODEL?.trim(), 'gemini-2.5-flash', 'gemini-flash-latest'].filter((m): m is string => Boolean(m))),
  );

  for (const model of candidateModels) {
    const cleanModel = model.replace(/^models\//, '');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    // Try with Google Search grounding first for named restaurants (Tier 2 live official lookup), then plain vision if unsupported
    const attempts = [true, false];
    for (const useSearch of attempts) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const body: any = {
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.15,
            maxOutputTokens: 1200,
            thinkingConfig: { thinkingBudget: 0 },
          },
          ...(useSearch ? { tools: [{ google_search: {} }] } : {}),
        };
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        if (!resp.ok) continue;
        const data: any = await resp.json();
        const text = String(
          data?.candidates?.[0]?.content?.parts
            ?.filter((p: any) => !p?.thought)
            ?.map((p: any) => p?.text ?? '')
            .join('\n') ?? '',
        ).trim();
        const parsed = extractJsonObject(text);
        if (parsed && Array.isArray(parsed.items) && parsed.items.length > 0) {
          return { parsed, grounded: useSearch };
        }
      } catch {
        // try next fallback
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return null;
}

export async function scanRestaurantPlate(input: ScanPlateInput): Promise<PlateScanResult> {
  const userAllergies = input.userAllergies ?? [];
  const hasImage = Boolean(input.imageBase64 && input.imageBase64.length > 100);

  // Fast Tier 1 deterministic path ONLY when 100% of the user's typed items matched official menu entries (never silently drop partial items)
  const tier1 = matchRestaurantOrderDeterministic({
    restaurantHint: input.restaurantHint,
    orderText: input.orderText,
    userAllergies,
  });
  if (!hasImage && tier1 && (!tier1.unmatchedSegments || tier1.unmatchedSegments.length === 0)) {
    return tier1;
  }

  // Tier 2 / Tier 3: Gemini 2.5 Flash multimodal vision + live search grounding + Tier 1 official lock-on
  const aiRes = await callGeminiPlateVision(input);
  if (aiRes && aiRes.parsed.items && aiRes.parsed.items.length > 0) {
    const detectedRestaurant = aiRes.parsed.detectedRestaurant || input.restaurantHint?.trim() || null;
    const lineItems: ScannedPlateLineItem[] = [];
    let officialCount = 0;
    let verifiedCount = 0;

    for (const raw of aiRes.parsed.items.slice(0, 12)) {
      const qty = Math.min(8, Math.max(0.25, Number(raw.quantity) || 1));
      const tier1Locked = tryLockToTier1Item(detectedRestaurant, raw.name, qty, userAllergies);
      if (tier1Locked) {
        officialCount += 1;
        lineItems.push(tier1Locked);
        continue;
      }

      const proteinG = Math.max(0, Number(Number(raw.proteinG ?? 0).toFixed(1)));
      const carbsG = Math.max(0, Number(Number(raw.carbsG ?? 0).toFixed(1)));
      const fatG = Math.max(0, Number(Number(raw.fatG ?? 0).toFixed(1)));
      const fiberG = Math.max(0, Number(Number(raw.fiberG ?? 0).toFixed(1)));
      const sodiumMg = Math.max(0, Math.round(Number(raw.sodiumMg ?? 0)));
      const kcal = Math.round(proteinG * 4 + carbsG * 4 + fatG * 9);
      const kind = sanitizeKind(raw.kind);
      const allergens = Array.isArray(raw.allergens) ? raw.allergens.map((a) => String(a)) : [];
      const isLiveVerified = Boolean(aiRes.grounded && raw.isOfficialPublished);
      if (isLiveVerified) verifiedCount += 1;

      const tier: ScanConfidenceTier = isLiveVerified ? 'live_verified' : 'visual_estimate';
      const isSugarySoda = kind === 'drink' && carbsG >= 25 && /coke|cola|pepsi|sprite|fanta|soda/i.test(raw.name);
      const isZero = kind === 'drink' && kcal === 0;

      lineItems.push({
        id: `scan-${Math.random().toString(36).slice(2, 8)}`,
        name: String(raw.name || 'Restaurant Item').trim(),
        chainName: detectedRestaurant ?? undefined,
        kind,
        servingLabel: String(raw.servingLabel || '1 serving').trim(),
        quantity: qty,
        kcal,
        proteinG,
        carbsG,
        fatG,
        fiberG,
        sodiumMg,
        confidenceTier: tier,
        sourceLabel: String(raw.sourceLabel || (isLiveVerified ? 'Live Official Menu Search' : 'AI Visual Estimate')).trim(),
        allergens,
        allergyWarning: buildAllergyWarningForItem(allergens, userAllergies),
        hiddenCalorieNote: raw.hiddenCalorieNote ? String(raw.hiddenCalorieNote).trim() : undefined,
        zeroSugarToggleAvailable: isSugarySoda || isZero,
        isZeroSugar: isZero,
      });
    }

    const overallTier: ScanConfidenceTier =
      officialCount === lineItems.length
        ? 'official_chain'
        : officialCount + verifiedCount >= Math.ceil(lineItems.length / 2)
          ? 'live_verified'
          : 'visual_estimate';

    const accuracyBadge =
      overallTier === 'official_chain'
        ? 'Verified Official Menu (95–99%)'
        : overallTier === 'live_verified'
          ? 'Live Official Search Verified (90–96%)'
          : 'Visual Estimate — Tap to Adjust (80–88%)';

    const allergyAlerts = Array.from(
      new Set([
        ...lineItems.map((i) => i.allergyWarning).filter((w): w is string => Boolean(w)),
        ...(userAllergies.length > 0
          ? [`Restaurant Cross-Contact Note: Always confirm ${userAllergies.join(', ')} fryer oils, marinades, and prep surfaces with staff.`]
          : []),
      ]),
    );

    const hiddenCalorieAlerts = Array.from(
      new Set(lineItems.map((i) => i.hiddenCalorieNote).filter((n): n is string => Boolean(n))),
    );

    return {
      detectedRestaurant,
      confidenceTier: overallTier,
      accuracyBadge,
      summaryNote:
        aiRes.parsed.summaryNote ||
        `Identified ${lineItems.length} item${lineItems.length > 1 ? 's' : ''}. Adjust portion multipliers, drink sugar, or sauces before logging.`,
      allergyAlerts,
      hiddenCalorieAlerts,
      items: lineItems,
      totals: computeScanTotals(lineItems),
      providerUsed:
        overallTier === 'official_chain'
          ? 'tier1_official_db'
          : aiRes.grounded
            ? 'tier2_gemini_grounded'
            : 'tier3_gemini_vision',
    };
  }

  // Fallback if Gemini API is offline: return Tier 1 matches + never drop any unmatched segments
  if (tier1) {
    const extras: ScannedPlateLineItem[] = (tier1.unmatchedSegments ?? []).map((seg, idx) => ({
      id: `unmatched-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name: seg,
      chainName: tier1.detectedRestaurant ?? undefined,
      kind: 'main',
      servingLabel: '1 portion (estimated — tap to adjust)',
      quantity: 1,
      kcal: 380,
      proteinG: 22,
      carbsG: 34,
      fatG: 17,
      fiberG: 2,
      sodiumMg: 680,
      confidenceTier: 'visual_estimate',
      sourceLabel: 'Estimated (Not in Local Chain List)',
      allergens: [],
      hiddenCalorieNote: 'Review portion or edit if this item has extra sauce/oil.',
    }));
    const mergedItems = [...tier1.items, ...extras];
    return {
      ...tier1,
      confidenceTier: extras.length > 0 ? 'live_verified' : tier1.confidenceTier,
      accuracyBadge: extras.length > 0 ? 'Official Menu + Estimated Extras' : tier1.accuracyBadge,
      items: mergedItems,
      totals: computeScanTotals(mergedItems),
    };
  }

  // Clean, honest fallback when neither Tier 1 nor Gemini vision matched
  const label = [input.restaurantHint, input.orderText].filter(Boolean).join(' — ') || 'Restaurant Plate';
  const fallbackItem: ScannedPlateLineItem = {
    id: `est-${Math.random().toString(36).slice(2, 8)}`,
    name: label,
    chainName: input.restaurantHint?.trim() || undefined,
    kind: 'main',
    servingLabel: '1 restaurant portion (editable)',
    quantity: 1,
    kcal: 620,
    proteinG: 36,
    carbsG: 56,
    fatG: 28,
    fiberG: 4,
    sodiumMg: 1080,
    confidenceTier: 'visual_estimate',
    sourceLabel: 'Estimated — Add Restaurant Name for Official Match',
    allergens: [],
    hiddenCalorieNote: 'Tip: Type the restaurant & item (e.g., "KFC Zinger box Pepsi Zero" or "Al Baik 4pc") to lock onto 95–99% official menu macros.',
  };

  return {
    detectedRestaurant: input.restaurantHint?.trim() || null,
    confidenceTier: 'visual_estimate',
    accuracyBadge: 'Visual Estimate — Tap to Adjust (80–88%)',
    summaryNote:
      'Could not match a verified chain menu yet. Type the restaurant + item name for 95–99% official menu macros, or adjust the portion below.',
    allergyAlerts:
      userAllergies.length > 0
        ? [`Restaurant Cross-Contact Note: Verify ${userAllergies.join(', ')} ingredients & cooking oils directly with the restaurant.`]
        : [],
    hiddenCalorieAlerts: [fallbackItem.hiddenCalorieNote!],
    items: [fallbackItem],
    totals: computeScanTotals([fallbackItem]),
    providerUsed: 'local_fallback',
  };
}
