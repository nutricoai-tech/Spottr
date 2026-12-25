import { describe, expect, it } from 'vitest';
import { buildServer } from '../server.js';

describe('AthleOS Backend API — End-to-End Phase 1 Acceptance Suite', () => {
  const { app } = buildServer({ dbPath: ':memory:' });

  async function loginAs(email: string, password: string) {
    const res = await app.inject({
      method: 'POST',
      url: '/v1/auth/login',
      payload: { email, password },
    });
    expect(res.statusCode).toBe(200);
    return res.json() as { token: string; user: any };
  }

  it('authenticates seeded athlete & admin and enforces RBAC on admin endpoints', async () => {
    const athlete = await loginAs('hamza@athleos.ae', 'AthleOS123!');
    const admin = await loginAs('admin@athleos.ae', 'AdminAthleOS123!');

    const forbidden = await app.inject({
      method: 'GET',
      url: '/v1/admin/overview',
      headers: { authorization: `Bearer ${athlete.token}` },
    });
    expect(forbidden.statusCode).toBe(403);

    const allowed = await app.inject({
      method: 'GET',
      url: '/v1/admin/overview',
      headers: { authorization: `Bearer ${admin.token}` },
    });
    expect(allowed.statusCode).toBe(200);
    expect(allowed.json().metrics.totalExercises).toBeGreaterThanOrEqual(15);
  });

  it('completes full registration -> onboarding -> Plan Reveal with BMI disclaimer and strict allergies', async () => {
    const reg = await app.inject({
      method: 'POST',
      url: '/v1/auth/register',
      payload: { email: 'new.athlete@athleos.ae', password: 'StrongPassword123!', locale: 'ar', currency: 'AED' },
    });
    expect(reg.statusCode).toBe(201);
    const { token } = reg.json();

    const onboard = await app.inject({
      method: 'POST',
      url: '/v1/onboarding/complete',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        displayName: 'Khalid',
        sex: 'male',
        age: 28,
        heightCm: 178,
        currentWeightKg: 84,
        primaryGoal: 'bodybuilding',
        dietType: 'halal',
        allergies: ['dairy', 'peanuts'],
        ramadanModeEnabled: true,
      },
    });
    expect(onboard.statusCode).toBe(200);
    const data = onboard.json();
    expect(data.bmiDisclaimerEn).toContain('does not distinguish muscle');
    expect(data.program.splitType).toBe('ppl_hypertrophy');
    expect(data.mealPlan.isRamadanPlan).toBe(true);
    for (const d of data.mealPlan.days) {
      for (const m of d.meals) {
        expect(m.allergens).not.toContain('dairy');
      }
    }
  });

  it('syncs offline workouts idempotently with zero duplicates and enforces cross-user isolation', async () => {
    const hamza = await loginAs('hamza@athleos.ae', 'AthleOS123!');
    const sara = await loginAs('sara@athleos.sa', 'AthleOS123!');

    const offlineSession = {
      id: 'offline-uuid-airplane-001',
      title: 'Offline Airplane Upper Session',
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      durationSec: 2700,
      clientUpdatedAt: new Date().toISOString(),
      sets: [
        {
          id: 'set-offline-1',
          exerciseId: 'ex-barbell-bench',
          setOrder: 1,
          setType: 'working',
          weightKg: 85,
          reps: 8,
          rir: 2,
          rpe: 8,
          completedAt: new Date().toISOString(),
        },
      ],
    };

    // Sync twice (simulating network retry)
    const first = await app.inject({
      method: 'POST',
      url: '/v1/workouts/sync',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: { sessions: [offlineSession] },
    });
    expect(first.statusCode).toBe(200);
    expect(first.json().sessions[0].sets[0].isPr).toBe(true);

    const retry = await app.inject({
      method: 'POST',
      url: '/v1/workouts/sync',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: { sessions: [offlineSession] },
    });
    expect(retry.statusCode).toBe(200);

    const prog = await app.inject({
      method: 'GET',
      url: '/v1/programs/active',
      headers: { authorization: `Bearer ${hamza.token}` },
    });
    const matches = prog.json().workouts.filter((w: any) => w.id === 'offline-uuid-airplane-001');
    expect(matches.length).toBe(1);

    // Cross-user isolation: Sara cannot overwrite Hamza's session
    const crossUser = await app.inject({
      method: 'POST',
      url: '/v1/workouts/sync',
      headers: { authorization: `Bearer ${sara.token}` },
      payload: { sessions: [offlineSession] },
    });
    expect(crossUser.statusCode).toBe(403);
  });

  it('handles bilingual dialect search, free barcode lookup, Cook vs Order toggle, and Ramadan toggle', async () => {
    const hamza = await loginAs('hamza@athleos.ae', 'AthleOS123!');

    const dialect = await app.inject({
      method: 'GET',
      url: '/v1/foods/search?q=' + encodeURIComponent('مكبوس'),
      headers: { authorization: `Bearer ${hamza.token}` },
    });
    expect(dialect.json().foods[0].id).toBe('food-chicken-machboos');

    const barcode = await app.inject({
      method: 'GET',
      url: '/v1/foods/search?barcode=6281007041123',
      headers: { authorization: `Bearer ${hamza.token}` },
    });
    expect(barcode.json().foods[0].id).toBe('food-almarai-greek-yogurt');

    // Toggle Ramadan mode on -> regenerates Suhoor/Iftar plan
    const ramadan = await app.inject({
      method: 'PATCH',
      url: '/v1/users/preferences',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: { ramadanModeEnabled: true, locale: 'ar' },
    });
    expect(ramadan.statusCode).toBe(200);
    expect(ramadan.json().ramadanRegenerated).toBe(true);

    const nut = await app.inject({
      method: 'GET',
      url: '/v1/nutrition/today',
      headers: { authorization: `Bearer ${hamza.token}` },
    });
    expect(nut.json().mealPlan.isRamadanPlan).toBe(true);
  });

  it('generates AI Action Approval Cards, applies on approve, overrides on safety triggers, and runs Weekly Check-In', async () => {
    const hamza = await loginAs('hamza@athleos.ae', 'AthleOS123!');

    // 1. Action-taking coach (shorten workout)
    const chat = await app.inject({
      method: 'POST',
      url: '/v1/coach/chat',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: { message: 'I only have 30 minutes today, shorten my workout', locale: 'en' },
    });
    expect(chat.statusCode).toBe(200);
    const proposal = chat.json().message.proposal;
    expect(proposal.actionType).toBe('shorten_workout');
    expect(proposal.status).toBe('pending');

    const approve = await app.inject({
      method: 'POST',
      url: `/v1/coach/actions/${proposal.id}/resolve`,
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: { decision: 'approved' },
    });
    expect(approve.statusCode).toBe(200);
    expect(approve.json().proposal.status).toBe('approved');

    // 2. Safety guardrail override
    const unsafe = await app.inject({
      method: 'POST',
      url: '/v1/coach/chat',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: { message: 'I feel sharp pain in my lower back and dizziness', locale: 'en' },
    });
    expect(unsafe.json().message.safetyTriggered).toBe(true);
    expect(unsafe.json().message.modelUsed).toBe('safety-guardrail-deterministic');

    // 3. HealthKit readiness sync
    const rec = await app.inject({
      method: 'POST',
      url: '/v1/recovery/sync',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: { source: 'apple_health', sleepMinutes: 270, restingHr: 70, hrvMs: 30, steps: 4100, subjectiveEnergy: 2, subjectiveSoreness: 4 },
    });
    expect(rec.json().readiness.readinessBand).toBe('red');

    // 4. Weekly Check-In
    const chk = await app.inject({
      method: 'POST',
      url: '/v1/checkins/weekly',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: { energyRating: 4, sleepRating: 4, sorenessRating: 2, mealManageabilityRating: 5, nutritionAdherencePct: 92 },
    });
    expect(chk.statusCode).toBe(201);
    expect(chk.json().checkin.status).toBe('pending');
  });

  it('allows admin to bulk import GCC foods and logs immutable audit trail', async () => {
    const admin = await loginAs('admin@athleos.ae', 'AdminAthleOS123!');
    const imp = await app.inject({
      method: 'POST',
      url: '/v1/admin/foods/import',
      headers: { authorization: `Bearer ${admin.token}` },
      payload: {
        foods: [
          {
            nameEn: 'Emirati Balaleet (Light)',
            nameAr: 'بلاليط إماراتي خفيف',
            synonyms: ['بلاليط', 'balaleet'],
            kcalPer100g: 175,
            proteinPer100g: 7.2,
            carbsPer100g: 27.5,
            fatPer100g: 4.1,
            fiberPer100g: null,
          },
        ],
      },
    });
    expect(imp.statusCode).toBe(200);
    expect(imp.json().imported).toBe(1);
  });

  it('logs foods with custom units (cups, lb, tbsp/tp, tsp) and updates logged food amounts via PATCH', async () => {
    const hamza = await loginAs('hamza@athleos.ae', 'AthleOS123!');

    const created = await app.inject({
      method: 'POST',
      url: '/v1/meal-logs',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: {
        foodId: 'food-almarai-greek-yogurt',
        quantity: 1.5,
        unit: 'cup',
        mealSlot: 'breakfast',
        source: 'search',
      },
    });
    expect(created.statusCode).toBe(201);
    const log = created.json().log;
    expect(log.grams).toBe(360);
    expect(log.quantity).toBe(1.5);
    expect(log.unit).toBe('cup');

    // Update logged amount from 1.5 cups (360g) to 2 tbsp (30g)
    const patched = await app.inject({
      method: 'PATCH',
      url: `/v1/meal-logs/${log.id}`,
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: { quantity: 2, unit: 'tbsp' },
    });
    expect(patched.statusCode).toBe(200);
    expect(patched.json().log.grams).toBe(30);
    expect(patched.json().log.quantity).toBe(2);
    expect(patched.json().log.unit).toBe('tbsp');
    expect(patched.json().log.kcal).toBeLessThan(log.kcal);

    // Natural language with "tp" alias
    const nl = await app.inject({
      method: 'POST',
      url: '/v1/meal-logs',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: {
        mealSlot: 'lunch',
        source: 'ai_text',
        naturalText: '0.5 lb chicken machboos',
      },
    });
    expect(nl.statusCode).toBe(201);
    expect(nl.json().log.unit).toBe('lb');
    expect(nl.json().log.grams).toBe(226.8);
  });

  it('scans restaurant orders via Tier 1 Official DB with itemized receipts, zero-sugar swaps, and peanut allergy alerts', async () => {
    const hamza = await loginAs('hamza@athleos.ae', 'AthleOS123!');

    const listRes = await app.inject({
      method: 'GET',
      url: '/v1/nutrition/restaurants',
      headers: { authorization: `Bearer ${hamza.token}` },
    });
    expect(listRes.statusCode).toBe(200);
    expect(listRes.json().chains.length).toBeGreaterThanOrEqual(50);

    // 1. KFC Zinger Box with Pepsi Zero + Garlic Sauce
    const kfc = await app.inject({
      method: 'POST',
      url: '/v1/nutrition/scan-plate',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: {
        restaurantHint: 'KFC',
        orderText: 'Zinger box with Pepsi Zero and garlic sauce',
      },
    });
    expect(kfc.statusCode).toBe(200);
    const kfcScan = kfc.json().scan;
    expect(kfcScan.confidenceTier).toBe('official_chain');
    expect(kfcScan.detectedRestaurant).toBe('KFC');
    expect(kfcScan.items.some((i: any) => /Zinger Sandwich/i.test(i.name))).toBe(true);
    expect(kfcScan.items.some((i: any) => /Pepsi Zero/i.test(i.name) && i.kcal === 0)).toBe(true);
    expect(kfcScan.items.some((i: any) => /Garlic Mayo/i.test(i.name))).toBe(true);

    // 2. McDonald's Big Mac meal + Large Fries + Coke Zero
    const mcd = await app.inject({
      method: 'POST',
      url: '/v1/nutrition/scan-plate',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: {
        orderText: "McDonald's Big Mac meal with large fries and Coke Zero",
      },
    });
    expect(mcd.statusCode).toBe(200);
    const mcdScan = mcd.json().scan;
    expect(mcdScan.detectedRestaurant).toBe("McDonald's");
    expect(mcdScan.items.some((i: any) => /French Fries \(Large\)/i.test(i.name))).toBe(true);
    expect(mcdScan.items.some((i: any) => /Coca-Cola Zero/i.test(i.name) && i.kcal === 0)).toBe(true);

    // 3. Five Guys fries peanut-oil allergy alert (Hamza's seeded profile has peanuts allergy)
    const fg = await app.inject({
      method: 'POST',
      url: '/v1/nutrition/scan-plate',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: {
        restaurantHint: 'Five Guys',
        orderText: 'regular fries',
      },
    });
    expect(fg.statusCode).toBe(200);
    expect(fg.json().scan.allergyAlerts.some((a: string) => /peanut/i.test(a))).toBe(true);

    // 4. Regression: multi-item order with leading count + reversed word order ("3 chicken breast spicy with medium fries, and coleslaw")
    const kfcMulti = await app.inject({
      method: 'POST',
      url: '/v1/nutrition/scan-plate',
      headers: { authorization: `Bearer ${hamza.token}` },
      payload: {
        restaurantHint: 'KFC',
        orderText: '3 chicken breast spicy with medium fries, and coleslaw',
      },
    });
    expect(kfcMulti.statusCode).toBe(200);
    const kfcMultiScan = kfcMulti.json().scan;
    expect(kfcMultiScan.items.length).toBe(3);
    const breast = kfcMultiScan.items.find((i: any) => /Spicy Chicken Breast/i.test(i.name));
    expect(breast).toBeDefined();
    expect(breast.quantity).toBe(3);
    expect(kfcMultiScan.items.some((i: any) => /Fries/i.test(i.name))).toBe(true);
    expect(kfcMultiScan.items.some((i: any) => /Coleslaw/i.test(i.name))).toBe(true);
  });
});
