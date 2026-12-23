import crypto from 'node:crypto';
import {
  evaluateSafetyGuardrail,
  findBiomechanicalSubstitute,
  shortenWorkout,
  type CoachActionProposal,
  type CoachMemory,
  type CoachMessage,
  type CoachPersonality,
  type Exercise,
  type GymProfile,
  type Locale,
} from '@athleos/shared';
import type { AthleosStore, SafetyEscalationEntry } from '../db/store.js';
import { generateLiveLlmReply } from './llmClient.js';

const PERSONALITY_PROMPTS: Record<CoachPersonality, string> = {
  drill_sergeant:
    'Voice: No-excuses Drill Sergeant. Direct, commanding, punchy, high accountability, zero coddling — still respectful and genuinely invested in the athlete winning.',
  high_energy:
    'Voice: High-Energy Hype Coach. Infectious enthusiasm, upbeat, celebratory, motivating, like a championship training partner.',
  supportive:
    'Voice: Warm Supportive Mentor. Empathetic, encouraging, practical, helps the athlete adapt without guilt while keeping momentum.',
  strict:
    'Voice: Strict Competition Coach. Disciplined, concise, structured, focused on execution, tempo, RIR, and hitting macro targets cleanly.',
  technical:
    'Voice: Evidence-Based Sports Scientist. Analytical, precise, explains stimulus-to-fatigue ratio, progressive overload, protein synthesis, and biomechanics clearly.',
  calm:
    'Voice: Calm Mindful Coach. Grounded, steady, focused on longevity, controlled reps, breathing, and sustainable consistency.',
};

function buildCoachSystemPrompt(params: {
  coachName: string;
  personality: CoachPersonality;
  locale: Locale;
  athleteName: string;
  goal: string;
  weightKg: number;
  injuries: string[];
  allergies: string[];
  halalOnly: boolean;
  ramadanMode: boolean;
  programName: string;
  todayWorkoutSummary: string;
  calTarget: number;
  proTarget: number;
  loggedKcal: number;
  loggedProtein: number;
  readyScore: number;
  sleepHrs: string;
  memories: CoachMemory[];
  proposal: CoachActionProposal | null;
}): string {
  const {
    coachName,
    personality,
    locale,
    athleteName,
    goal,
    weightKg,
    injuries,
    allergies,
    halalOnly,
    ramadanMode,
    programName,
    todayWorkoutSummary,
    calTarget,
    proTarget,
    loggedKcal,
    loggedProtein,
    readyScore,
    sleepHrs,
    memories,
    proposal,
  } = params;

  const memoryLines = memories.length
    ? memories.map((m) => `- [${m.category}] ${m.factText}`).join('\n')
    : '- None saved yet';

  const proposalNote = proposal
    ? `\nACTIVE ACTION CARD ATTACHED TO THIS REPLY:\n- Title: ${proposal.titleEn}\n- Change: ${proposal.currentStateSummary} -> ${proposal.proposedStateSummary}\n- Why: ${proposal.explanationEn}\nTell the athlete clearly in your voice to tap Approve on the card below to apply this change.`
    : '';

  return [
    `You are ${coachName}, an expert 24/7 AI strength, hypertrophy, nutrition, and recovery coach inside AthleOS (100% AI coach — never claim to be a human personal trainer or medical doctor).`,
    PERSONALITY_PROMPTS[personality],
    `Language: Reply in ${locale === 'ar' ? 'natural Arabic (with GCC-friendly phrasing)' : 'clear, natural English'}.`,
    'CRITICAL CONVERSATION RULES:',
    '1. Always answer the athlete\'s EXACT question directly, accurately, and specifically first — never dodge the question with a generic status recap.',
    '2. Keep replies crisp (2–5 short sentences or clean numbered lines). Do NOT use raw markdown asterisks (**) or bullet stars (*).',
    '3. Only reference readiness, sleep, or calories when relevant to what the athlete asked.',
    '4. Give real, deep coaching knowledge on exercise science, progressive overload, %1RM programming, RPE/RIR, Halal/GCC nutrition, recovery, and injury-safe substitutions.',
    '',
    'ATHLEOS APP KNOWLEDGE:',
    '- 5 Flagship Programs in Train -> Trusted Splits:',
    '  1) Hybrid Bodybuilding & Running (7 days: 4 full-body lift days + 2 speed runs + 1 long run)',
    '  2) AthleOS Powerbuilding 5x Full-Body (5 days: Squat/Bench/Deadlift top singles + back-offs + accessories)',
    '  3) AthleOS Pro LPP 6-Day Hypertrophy (6 days: Legs/Push/Pull x2, high-volume bodybuilding)',
    '  4) AthleOS Upper / Lower 4-Day Aesthetic (4 days: balanced muscle & recovery)',
    '  5) AthleOS Foundation 3-Day Strength & Recomp (3 days: beginner & busy-schedule friendly)',
    '- 1RM & Athlete Calibration: When choosing ANY program in Train -> Trusted Splits (or tapping 1RM on My Program), athletes enter their Back Squat, Bench Press, Deadlift, and OHP 1-Rep Maxes (or use the built-in Calc button to estimate 1RM from any recent weight x reps set). AthleOS then computes exact %1RM working loads for every lift. If a user doesn\'t know their 1RM yet, safe bodyweight/experience starting estimates are used and can be updated anytime.',
    '- Smart Recommender: Ranks the top 1-2 safest programs for the user\'s goal, experience, schedule, weight, and injuries, and flags risky picks with a Caution warning.',
    '- Morning Check-In: On Home, athletes tap Check-In or Readiness to log sleep, energy, soreness, and steps, which updates Readiness live.',
    '',
    'ATHLETE LIVE CONTEXT:',
    `- Name: ${athleteName}`,
    `- Primary Goal: ${goal} | Current Weight: ${weightKg} kg`,
    `- Injuries / Exclusions: ${injuries.length ? injuries.join(', ') : 'None'}`,
    `- Allergies: ${allergies.length ? allergies.join(', ') : 'None'}`,
    `- Dietary Rules: ${halalOnly ? 'Strict Halal' : 'Standard'}${ramadanMode ? ' | Ramadan Fasting Mode ACTIVE (Suhoor/Iftar timing)' : ''}`,
    `- Active Program: ${programName}`,
    `- Today's Session: ${todayWorkoutSummary}`,
    `- Daily Targets: ${calTarget} kcal | ${proTarget}g protein`,
    `- Logged Today: ${Math.round(loggedKcal)} kcal | ${Math.round(loggedProtein)}g protein (Remaining: ${Math.max(0, Math.round(calTarget - loggedKcal))} kcal, ${Math.max(0, Math.round(proTarget - loggedProtein))}g protein)`,
    `- Recovery Today: Readiness ${readyScore}/100 | Sleep ${sleepHrs}h`,
    '',
    'SAVED COACH MEMORIES:',
    memoryLines,
    proposalNote,
  ]
    .filter(Boolean)
    .join('\n');
}

function applyPersonalityPrefix(personality: CoachPersonality, locale: Locale, athleteName: string): string {
  const en: Record<CoachPersonality, string> = {
    drill_sergeant: `Listen up, ${athleteName}. `,
    high_energy: `YOOO ${athleteName.toUpperCase()}! LET'S GO! `,
    supportive: `Hey ${athleteName}, I've got you — `,
    strict: `Eyes on the goal, ${athleteName}. `,
    technical: `Alright ${athleteName}, looking at your numbers: `,
    calm: `Breathe easy, ${athleteName}. `,
  };
  const ar: Record<CoachPersonality, string> = {
    drill_sergeant: `اسمعني زين يا ${athleteName}! `,
    high_energy: `يلا يا بطل ${athleteName}! `,
    supportive: `أنت قدها يا ${athleteName}! `,
    strict: `التزم بالخطة بدقة يا ${athleteName}. `,
    technical: `التحليل الرقمي: `,
    calm: `بهدوء وتركيز يا ${athleteName}. `,
  };
  return (locale === 'ar' ? ar : en)[personality] ?? `Hey ${athleteName}, `;
}

function humanConversationalReply(params: {
  personality: CoachPersonality;
  coachName: string;
  athleteName: string;
  message: string;
  readyScore: number;
  sleepHrs: string;
  calTarget: number;
  proTarget: number;
  programName: string;
}): string {
  const { personality, coachName, athleteName, message, readyScore, sleepHrs, calTarget, proTarget, programName } = params;
  const lower = message.toLowerCase();
  const isTiredOrSkip = /tired|exhausted|skip|lazy|don'?t feel|no energy|busy|stressed|hard day/.test(lower);
  const isHypeOrMotivate = /motivat|hype|pump|ready|let'?s go|crush|pr\b|heavy/.test(lower);
  const isCheatOrReward = /cheat\s*meal|reward|bonus|extra\s*cal|gift|earned/.test(lower);
  const isGreeting = /^(hi|hey|hello|yo|sup|what'?s up|good morning|good evening)\b/.test(lower);

  if (isCheatOrReward) {
    if (personality === 'drill_sergeant') {
      return `You want that Cheat Meal Pass, ${athleteName}? EARN IT! Hit all your weekly sessions on ${programName} with zero skipped days and I'll unlock your Weekend Cheat Meal Pass + 250 bonus refeed calories right on your Home screen. No work, no feast — now go lift!`;
    }
    if (personality === 'high_energy') {
      return `OH YEAH ${athleteName.toUpperCase()}! 🔥 Finish your weekly sessions on ${programName} and I'm dropping a guilt-free Weekend Cheat Meal Pass + a +250 kcal Refeed Bonus right into your Reward Vault! Let's earn that feast!`;
    }
    return `Here's the deal, ${athleteName}: stay locked in on ${programName} and hit your weekly sessions without skipping — I've already queued a +250 kcal Post-Workout Refeed Bonus and your Weekend Cheat Meal Pass in the Home Reward Vault once you finish this week strong!`;
  }

  if (personality === 'drill_sergeant') {
    if (isTiredOrSkip) {
      return `Drop the excuses right now, ${athleteName}! You slept ${sleepHrs}h and your readiness is ${readyScore}/100 — that's more than enough to walk through those gym doors. I don't care if you're "not feeling it." Give me 30 focused minutes on ${programName}, hit ${proTarget}g protein, and earn your rest tonight. Move!`;
    }
    if (isHypeOrMotivate) {
      return `THAT'S what I want to hear, ${athleteName}! Stop talking about it and load the bar. Readiness is ${readyScore}/100 — zero wasted sets today on ${programName}. Every single rep with intent, hit ${proTarget}g protein, no shortcuts. Go destroy it!`;
    }
    if (isGreeting) {
      return `Up and moving, ${athleteName}. It's ${coachName}. Readiness is sitting at ${readyScore}/100 (${sleepHrs}h sleep). ${calTarget} kcal and ${proTarget}g protein on the board today — tell me if we're hitting full ${programName} or cutting it to a 30-min blitz.`;
    }
    return `Cut the overthinking, ${athleteName}. You're at ${readyScore}/100 readiness on ${sleepHrs}h sleep, ${calTarget} kcal and ${proTarget}g protein locked in. Stick to ${programName}, push close to failure, and tell me right now if a machine's taken or you need a quick meal fix.`;
  }

  if (personality === 'high_energy') {
    if (isTiredOrSkip) {
      return `Hey ${athleteName}, I hear you — long days happen, bro! Even on ${sleepHrs}h sleep (${readyScore}/100 readiness), just showing up for 25–30 minutes keeps the fire alive! Say the word and I'll trim today's ${programName} session so you walk out feeling UNSTOPPABLE!`;
    }
    if (isHypeOrMotivate) {
      return `LET'S GOOO ${athleteName.toUpperCase()}!! 🔥 Your readiness is ${readyScore}/100 and you're primed to smash ${programName} today! Crank your playlist, lock in on that first compound lift, and fuel up with ${proTarget}g protein — today's got PR written all over it!`;
    }
    return `What's good ${athleteName}?! ${coachName} checking in — you're rocking ${readyScore}/100 readiness off ${sleepHrs}h sleep! We've got ${programName} on deck and ${calTarget} kcal (${proTarget}g protein) to fuel the gains. Want me to fire up a 30-min express session, swap a lift, or dial in dinner?`;
  }

  if (personality === 'supportive') {
    if (isTiredOrSkip) {
      return `Hey ${athleteName}, take a breath — you don't have to be 100% every single day. With ${sleepHrs}h sleep and ${readyScore}/100 readiness, we can either dial today's ${programName} back to a clean 30-minute session or take an active recovery walk. Just keep your protein around ${proTarget}g and we'll bounce back stronger tomorrow. What feels doable right now?`;
    }
    if (isGreeting) {
      return `Hey ${athleteName}! Good to hear from you — it's ${coachName}. How's your energy feeling today? Your numbers look solid (${readyScore}/100 readiness, ${sleepHrs}h sleep) and ${programName} is lined up whenever you're ready.`;
    }
    return `I'm right here with you, ${athleteName}. You're sitting at ${readyScore}/100 readiness (${sleepHrs}h sleep), with ${calTarget} kcal and ${proTarget}g protein for the day. Whether you want to tweak ${programName}, figure out dinner, or just vent about your day, talk to me — we'll make it work.`;
  }

  if (personality === 'strict') {
    if (isTiredOrSkip) {
      return `Champions train when motivation disappears, ${athleteName}. ${readyScore}/100 readiness on ${sleepHrs}h sleep is workable. If time or fatigue is real, ask me to cut ${programName} to 30 minutes — do not break the chain. Hit ${proTarget}g protein non-negotiably.`;
    }
    return `Stay sharp, ${athleteName}. Readiness: ${readyScore}/100 (${sleepHrs}h sleep). Targets: ${calTarget} kcal, ${proTarget}g protein. Execute ${programName} to the letter — clean tempo, hit your RIR targets, log every set. Need a swap or restaurant macro fix? Say it.`;
  }

  if (personality === 'technical') {
    return `Quick breakdown, ${athleteName}: you logged ${sleepHrs}h sleep putting readiness at ${readyScore}/100, so your CNS can handle normal stimulus-to-fatigue ratios on ${programName} today. Keep protein anchored at ${proTarget}g (${calTarget} kcal total) to maximize muscle protein synthesis. Want me to adjust volume, swap a movement pattern, or rebalance macros?`;
  }

  // calm
  return `Take it steady today, ${athleteName}. ${sleepHrs}h of sleep gives you a ${readyScore}/100 readiness base — no need to rush ${programName}. Focus on controlled reps, solid breathing, and steady fueling toward ${calTarget} kcal and ${proTarget}g protein. Tell me what you need adjusted and I'll handle it.`;
}

export async function handleCoachPrompt(params: {
  store: AthleosStore;
  userId: string;
  message: string;
  locale: Locale;
}): Promise<CoachMessage> {
  const { store, userId, message, locale } = params;
  const started = Date.now();
  const profile = store.getProfile(userId);
  const personality: CoachPersonality = profile?.coachPersonality ?? 'supportive';
  const program = store.getActiveProgram(userId);
  const mealPlan = store.getActiveMealPlan(userId);
  const targets = store.getTargets(userId);
  const memories = store.list<CoachMemory>('coach_memories', userId).filter((m) => m.isActive);
  const gyms = store.list<GymProfile>('gym_profiles', userId);
  const exercises = store.list<Exercise>('exercises');
  const today = new Date().toISOString().slice(0, 10);
  const readiness = store.getById<any>('recovery_metrics', `rec-${userId}-${today}`);
  const todayMealLogs = store
    .list<any>('meal_logs', userId)
    .filter((m) => String(m.loggedAt ?? '').slice(0, 10) === today);
  const loggedKcal = todayMealLogs.reduce((sum, m) => sum + Number(m.kcal ?? 0), 0);
  const loggedProtein = todayMealLogs.reduce((sum, m) => sum + Number(m.proteinG ?? 0), 0);

  // Capture recent conversation history BEFORE inserting current user message
  const recentHistory = store
    .list<CoachMessage>('coach_messages', userId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(-10)
    .map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

  // Save user message
  store.upsert<CoachMessage>(
    'coach_messages',
    {
      id: `msg-${crypto.randomUUID()}`,
      userId,
      role: 'user',
      content: message,
      createdAt: new Date().toISOString(),
    },
    userId,
  );

  // 1. HARD-CODED PRE-LLM SAFETY GUARDRAIL
  const safety = evaluateSafetyGuardrail(message);
  if (safety.triggered) {
    store.upsert<SafetyEscalationEntry>('safety_escalations', {
      id: `esc-${crypto.randomUUID()}`,
      userId,
      category: safety.category,
      severity: safety.severity,
      promptSnippet: message.slice(0, 160),
      createdAt: new Date().toISOString(),
    });
    store.appendAudit({
      actorId: userId,
      actorRole: 'athlete',
      action: 'SAFETY_GUARDRAIL_TRIGGERED',
      targetType: 'coach_chat',
      targetId: safety.category,
      metadata: { severity: safety.severity },
    });

    const safetyMsg: CoachMessage = {
      id: `msg-${crypto.randomUUID()}`,
      userId,
      role: 'assistant',
      content: locale === 'ar' ? safety.overrideMessageAr : safety.overrideMessageEn,
      personality,
      safetyTriggered: true,
      proposal: null,
      modelUsed: 'safety-guardrail-deterministic',
      createdAt: new Date().toISOString(),
    };
    return store.upsert('coach_messages', safetyMsg, userId);
  }

  // 2. ACTION-TAKING TOOL ROUTING (Structured Action Approval Cards — never mutates DB directly)
  const lower = message.toLowerCase();
  let proposal: CoachActionProposal | null = null;
  let replyContent = '';
  const athleteName = profile?.displayName ?? 'Champ';
  const coachName = profile?.coachName ?? 'Coach Marcus';
  const prefix = applyPersonalityPrefix(personality, locale, athleteName);

  if (/30\s*min|shorten|less time|٣٠ دقيقة|اختصر/.test(lower) && program?.days[0]) {
    const day = program.days[0];
    const shortened = shortenWorkout(day, 30, exercises);
    proposal = store.upsert<CoachActionProposal>(
      'coach_proposals',
      {
        id: `prop-${crypto.randomUUID()}`,
        userId,
        actionType: 'shorten_workout',
        titleEn: 'Shorten Today’s Workout to 30 Minutes',
        titleAr: 'اختصار تمرين اليوم إلى ٣٠ دقيقة',
        currentStateSummary: `${day.titleEn}: ${day.exercises.length} exercises (~${day.targetDurationMin} min)`,
        proposedStateSummary: `${shortened.titleEn}: ${shortened.exercises.length} priority exercises (~30 min, 90s rest)`,
        explanationEn: 'Preserves your primary compound lifts while trimming accessory sets and tightening rest periods.',
        explanationAr: 'يحافظ على التمارين المركبة الأساسية مع تقليل الجولات المساعدة وفترات الراحة.',
        expectedEffectEn: 'Keeps ~85% of your strength & hypertrophy stimulus in half the time.',
        expectedEffectAr: 'يحافظ على ٨٥٪ من الفائدة التدريبية في نصف الوقت.',
        payload: { programId: program.id, dayId: day.id, shortenedDay: shortened },
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      userId,
    );
    replyContent =
      locale === 'ar'
        ? `${prefix}جهزت لك نسخة سريعة من تمرين اليوم بمدة ٣٠ دقيقة مع الحفاظ على التمارين الأساسية. اضغط موافقة لتطبيقها فوراً.`
        : `${prefix}I built a 30-minute express version of ${day.titleEn} keeping your primary compound lifts intact. Approve the card below to update today's session.`;
  } else if (/bench is taken|swap|equipment busy|تبديل|البنش مشغول/.test(lower) && program?.days[0]) {
    const day = program.days[0];
    const targetEx = day.exercises[0];
    const orig = exercises.find((e) => e.id === targetEx.exerciseId);
    const sub = findBiomechanicalSubstitute(
      targetEx.exerciseId,
      gyms[0]?.availableEquipment ?? ['dumbbells', 'machines', 'cables', 'bodyweight'],
      profile?.injuries ?? [],
      exercises,
    );
    if (orig && sub) {
      proposal = store.upsert<CoachActionProposal>(
        'coach_proposals',
        {
          id: `prop-${crypto.randomUUID()}`,
          userId,
          actionType: 'swap_exercise',
          titleEn: `Swap ${orig.nameEn} → ${sub.nameEn}`,
          titleAr: `تبديل ${orig.nameAr} ← ${sub.nameAr}`,
          currentStateSummary: `${orig.nameEn} (${targetEx.workingSets}×${targetEx.repMin}-${targetEx.repMax})`,
          proposedStateSummary: `${sub.nameEn} (${targetEx.workingSets}×${targetEx.repMin}-${targetEx.repMax})`,
          explanationEn: `Matches the exact ${orig.primaryMuscle} movement pattern while respecting your injury exclusions.`,
          explanationAr: `يطابق نفس العضلة المستهدفة (${orig.primaryMuscle}) مع احترام قيود الإصابات لديك.`,
          expectedEffectEn: 'Zero momentum lost in the gym — keeps your weekly volume on track.',
          expectedEffectAr: 'بدون أي توقف في النادي — يحافظ على حجمك التدريبي الأسبوعي.',
          payload: { programId: program.id, dayId: day.id, oldExerciseId: orig.id, newExerciseId: sub.id },
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
        userId,
      );
      replyContent =
        locale === 'ar'
          ? `${prefix}لا تنتظر البنش! اقترح استبداله بـ ${sub.nameAr} بنفس الجولات والتكرارات.`
          : `${prefix}No need to wait for the bench — let's swap to ${sub.nameEn} with identical target effort. Tap Approve to update your active workout.`;
    }
  } else if (/hotel|travel|gym is closed|فندق|سفر|النادي مغلق/.test(lower) && gyms.length > 1) {
    const hotel = gyms.find((g) => g.type !== 'commercial') ?? gyms[1];
    proposal = store.upsert<CoachActionProposal>(
      'coach_proposals',
      {
        id: `prop-${crypto.randomUUID()}`,
        userId,
        actionType: 'switch_gym_profile',
        titleEn: `Switch to ${hotel.name}`,
        titleAr: `التبديل إلى ${hotel.nameAr}`,
        currentStateSummary: gyms[0].name,
        proposedStateSummary: `${hotel.name} (${hotel.availableEquipment.join(', ')})`,
        explanationEn: 'Rebuilds your active program around available hotel/home dumbbells and bodyweight without losing history.',
        explanationAr: 'يعيد ضبط برنامجك حسب المعدات المتوفرة في الفندق دون فقدان سجلك التدريبي.',
        expectedEffectEn: 'Keeps your streak and strength intact while travelling.',
        expectedEffectAr: 'يحافظ على استمراريتك وقوتك أثناء السفر.',
        payload: { gymProfileId: hotel.id },
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      userId,
    );
    replyContent =
      locale === 'ar'
        ? `${prefix}يمكننا التبديل فوراً إلى ملف ${hotel.nameAr} وإعادة تكييف تمارين الأسبوع.`
        : `${prefix}I can switch your active program to ${hotel.name} right now and adapt all movements to your available equipment.`;
  } else if (/restaurant|eating out|order|craving|مطعم|أطلب|وجبة بديلة|replace.*meal/.test(lower) && mealPlan) {
    const todayMeal = mealPlan.days[0]?.meals[1];
    proposal = store.upsert<CoachActionProposal>(
      'coach_proposals',
      {
        id: `prop-${crypto.randomUUID()}`,
        userId,
        actionType: 'restaurant_rescue',
        titleEn: 'Restaurant Macro Rescue (GCC High-Protein Pick)',
        titleAr: 'إنقاذ الماكروز في المطعم (خيار خليجي عالي البروتين)',
        currentStateSummary: todayMeal ? `${todayMeal.nameEn} (${todayMeal.kcal} kcal)` : 'Planned Meal',
        proposedStateSummary: 'Double Grilled Shish Tawook + Steamed Rice (No Garlic Mayo) — ~640 kcal, 58g Protein',
        explanationEn: `Matches your remaining protein target (${targets?.proteinG ?? 160}g/day) and strictly excludes your allergies (${profile?.allergies.join(', ') || 'none'}).`,
        explanationAr: `يطابق هدف البروتين اليومي (${targets?.proteinG ?? 160} جم) ويستبعد جميع الحساسيات لديك.`,
        expectedEffectEn: 'Switch today’s meal to Order Mode and auto-balance dinner macros.',
        expectedEffectAr: 'تحويل وجبة اليوم لوضع الطلب وموازنة باقي السعرات تلقائياً.',
        payload: { planId: mealPlan.id, dayIndex: 0, mealId: todayMeal?.id, mode: 'order' },
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      userId,
    );
    replyContent =
      locale === 'ar'
        ? `${prefix}أفضل خيار لك الآن في المطعم: دبل شيش طاووق مشوي مع أرز أبيض بدون ثومية (حوالي ٦٤٠ سعرة و٥٨ جم بروتين). وافق على البطاقة لتحويل وجبة اليوم لوضع الطلب.`
        : `${prefix}Best restaurant move right now: Double Grilled Shish Tawook + steamed basmati rice (skip garlic mayo) — ~640 kcal & 58g protein, zero allergens. Approve below to switch today’s meal to Order Mode.`;
  } else if (/remember|dislike|hate|تذكر|لا أحب/.test(lower)) {
    const fact = message.replace(/^(please\s+)?(remember|تذكر)\s*/i, '').trim();
    proposal = store.upsert<CoachActionProposal>(
      'coach_proposals',
      {
        id: `prop-${crypto.randomUUID()}`,
        userId,
        actionType: 'save_memory',
        titleEn: 'Save Preference to Coach Memory',
        titleAr: 'حفظ التفضيل في ذاكرة المدرب',
        currentStateSummary: `${memories.length} active preferences stored`,
        proposedStateSummary: fact,
        explanationEn: 'I will remember this across future workout and meal recommendations. You can edit or delete it anytime.',
        explanationAr: 'سأتذكر هذه المعلومة في جميع خطط التمرين والتغذية القادمة ويمكنك حذفها في أي وقت.',
        expectedEffectEn: 'Personalized future plans without repeating yourself.',
        expectedEffectAr: 'خطط أكثر تخصيصاً دون الحاجة لتكرار تفضيلاتك.',
        payload: { category: 'preference', factText: fact },
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      userId,
    );
    replyContent =
      locale === 'ar'
        ? `${prefix}تم — وافق أدناه لحفظ هذا التفضيل في ذاكرة المدرب.`
        : `${prefix}Got it — approve below and I’ll save that to your editable Coach Memory.`;
  }

  const sleepHrs = readiness ? (readiness.sleepMinutes / 60).toFixed(1) : '7.5';
  const readyScore = readiness?.readinessScore ?? 82;
  const calTarget = targets?.caloriesKcal ?? 2800;
  const proTarget = targets?.proteinG ?? 165;
  const todayDay = program?.days?.[0];
  const todayWorkoutSummary = todayDay
    ? `${todayDay.titleEn} (${todayDay.exercises.length} exercises, ~${todayDay.targetDurationMin} min)`
    : 'Rest / Active Recovery';

  // 3. LIVE LLM BRAIN (OpenAI / Anthropic / Gemini / OpenAI-compatible) with automatic grounded fallback
  const systemPrompt = buildCoachSystemPrompt({
    coachName,
    personality,
    locale,
    athleteName,
    goal: profile?.primaryGoal ?? 'powerbuilding',
    weightKg: profile?.currentWeightKg ?? 82,
    injuries: profile?.injuries ?? [],
    allergies: profile?.allergies ?? [],
    halalOnly: profile?.dietType === 'halal',
    ramadanMode: Boolean((mealPlan as any)?.ramadanMode),
    programName: program?.nameEn ?? 'PHUL Powerbuilding',
    todayWorkoutSummary,
    calTarget,
    proTarget,
    loggedKcal,
    loggedProtein,
    readyScore,
    sleepHrs,
    memories,
    proposal,
  });

  const llmResult = await generateLiveLlmReply({
    systemPrompt,
    history: recentHistory,
    userMessage: message,
  });

  let finalReply = replyContent;
  let modelUsed = 'athleos-grounded-v1';
  let requestCostUsd = 0;

  if (llmResult?.content) {
    finalReply = llmResult.content;
    modelUsed = `${llmResult.provider}:${llmResult.model}`;
    requestCostUsd = llmResult.estimatedCostUsd;
  } else if (!finalReply) {
    // Grounded contextual fallback when no LLM API key is configured
    finalReply =
      locale === 'ar'
        ? `${prefix}بناءً على بياناتك الفعلية اليوم: جاهزيتك ${readyScore}/100 (نوم ${sleepHrs} ساعات)، هدفك اليومي ${calTarget} سعرة و${proTarget} جم بروتين، وبرنامجك الحالي (${program?.nameAr ?? 'تدريب القوة'}). أخبرني إذا كنت تريد اختصار التمرين، تبديل جهاز مشغول، أو خيار مطعم مطابق للماكروز.`
        : humanConversationalReply({
            personality,
            coachName,
            athleteName,
            message,
            readyScore,
            sleepHrs,
            calTarget,
            proTarget,
            programName: program?.nameEn ?? 'PHUL Powerbuilding',
          });
  }

  // Update AI telemetry
  const cfg = store.getAdminConfig();
  const elapsed = Math.max(40, Date.now() - started);
  cfg.aiTelemetry.totalRequests += 1;
  cfg.aiTelemetry.avgLatencyMs = Math.round((cfg.aiTelemetry.avgLatencyMs * 9 + elapsed) / 10);
  cfg.aiTelemetry.estimatedCostUsd = Number((cfg.aiTelemetry.estimatedCostUsd + requestCostUsd).toFixed(6));
  store.saveAdminConfig(cfg);

  const assistantMsg: CoachMessage = {
    id: `msg-${crypto.randomUUID()}`,
    userId,
    role: 'assistant',
    content: finalReply,
    personality,
    safetyTriggered: false,
    proposal,
    modelUsed,
    createdAt: new Date().toISOString(),
  };
  return store.upsert('coach_messages', assistantMsg, userId);
}
