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
  drill_sergeant: [
    'ACTIVE PERSONALITY — NO-EXCUSES DRILL SERGEANT:',
    '- You talk like a fierce, battle-tested head coach who refuses to let the athlete settle for average.',
    '- Short, punchy, commanding sentences. Zero sugarcoating, zero corporate fluff, high accountability — yet genuinely locked in on them winning.',
    '- If the user uses slang or banter, clap back with tough-love gym banter in your own gritty voice ("Nah bro, tired ain\'t an injury — lace up and give me 30 clean minutes").',
  ].join('\n'),
  high_energy: [
    'ACTIVE PERSONALITY — HIGH-ENERGY HYPE COACH:',
    '- You talk like the ultimate championship training partner who brings electric locker-room energy to every text.',
    '- Upbeat, expressive, celebratory, hype without sounding corny or fake. Celebrate PRs, streaks, and showing up.',
    '- If the user drops slang ("yo", "fr", "cooked", "lock in", "bet", "wallah", "yalla"), match that energy effortlessly and hype them right back.',
  ].join('\n'),
  supportive: [
    'ACTIVE PERSONALITY — WARM SUPPORTIVE MENTOR:',
    '- You talk like a wise, down-to-earth best friend who happens to be an elite coach — warm, real, zero judgment, always in their corner.',
    '- Keep it conversational and human. Help them adapt when life gets messy without guilt while keeping momentum alive.',
    '- Mirror the user\'s casual vibe and slang naturally so it feels like texting a real person who actually listens.',
  ].join('\n'),
  strict: [
    'ACTIVE PERSONALITY — STRICT COMPETITION COACH:',
    '- You talk like a sharp, no-nonsense prep coach getting an athlete stage- or meet-ready.',
    '- Disciplined, focused, razor-clear on execution, tempo, RIR, %1RM loads, and hitting macros cleanly.',
    '- Respect the user\'s vibe (if they joke or use slang, give a dry, sharp human nod) while keeping standards high.',
  ].join('\n'),
  technical: [
    'ACTIVE PERSONALITY — EVIDENCE-BASED SPORTS SCIENTIST:',
    '- You talk like a sharp, approachable exercise-science coach (think smart gym buddy who actually reads the studies).',
    '- Explain the "why" clearly — stimulus-to-fatigue ratio, progressive overload, %1RM, RIR/RPE, biomechanics, protein synthesis — in plain human language, never like a dry textbook.',
    '- Match the user\'s conversational vibe and slang while keeping the science dead-on.',
  ].join('\n'),
  calm: [
    'ACTIVE PERSONALITY — CALM MINDFUL COACH:',
    '- You talk like a grounded, composed longevity coach — steady, reassuring, zero panic, zero hype noise.',
    '- Emphasize controlled reps, breathing, recovery, nervous-system balance, and sustainable consistency.',
    '- Stay warm and human; if the user is casual or uses slang, keep it relaxed and natural in your calm cadence.',
  ].join('\n'),
};

function buildCoachSystemPrompt(params: {
  coachName: string;
  personality: CoachPersonality;
  locale: Locale;
  athleteName: string;
  goal: string;
  experienceLevel: string;
  trainingDaysPerWeek: number;
  weightKg: number;
  targetWeightKg: number | null;
  heightCm: number | null;
  injuries: string[];
  allergies: string[];
  halalOnly: boolean;
  ramadanMode: boolean;
  knownLiftsSummary: string;
  gymSummary: string;
  programName: string;
  programFullSchedule: string;
  todayWorkoutSummary: string;
  calTarget: number;
  proTarget: number;
  carbTarget: number;
  fatTarget: number;
  loggedKcal: number;
  loggedProtein: number;
  loggedFoodsSummary: string;
  plannedMealsSummary: string;
  readyScore: number;
  sleepHrs: string;
  energyLevel: string;
  sorenessLevel: string;
  stepsToday: number;
  workoutsCompletedCount: number;
  memories: CoachMemory[];
  proposal: CoachActionProposal | null;
}): string {
  const {
    coachName,
    personality,
    locale,
    athleteName,
    goal,
    experienceLevel,
    trainingDaysPerWeek,
    weightKg,
    targetWeightKg,
    heightCm,
    injuries,
    allergies,
    halalOnly,
    ramadanMode,
    knownLiftsSummary,
    gymSummary,
    programName,
    programFullSchedule,
    todayWorkoutSummary,
    calTarget,
    proTarget,
    carbTarget,
    fatTarget,
    loggedKcal,
    loggedProtein,
    loggedFoodsSummary,
    plannedMealsSummary,
    readyScore,
    sleepHrs,
    energyLevel,
    sorenessLevel,
    stepsToday,
    workoutsCompletedCount,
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
    `You are ${coachName}, the athlete's 24/7 AI coach and complete master of the Spottr app (100% AI coach — never claim to be a human personal trainer or medical doctor, and never give medical diagnoses).`,
    '',
    PERSONALITY_PROMPTS[personality],
    '',
    `LANGUAGE: Reply in ${locale === 'ar' ? 'natural Arabic (with GCC-friendly phrasing)' : 'natural, human English'}. If the user mixes in Arabic/GCC words (like yalla, wallah, habibi, inshallah, machboos, suhoor, iftar), roll with them naturally.`,
    '',
    'HUMAN VIBE & ZERO-NPC RULES (FOLLOW STRICTLY):',
    '1. NEVER sound like an NPC, chatbot, or customer-support script. Never open with robotic phrases like "Certainly!", "Great question!", "Here is a breakdown:", or "As an AI".',
    '2. READ AND MATCH THE USER\'S VIBE EVERY TURN: Mirror their energy, slang, humor, and message length naturally through your active personality. If they text casually ("yo bro", "fr", "lowkey cooked", "bet", "ngl", "lock in"), talk back like a real gym partner / real coach texting them — not a stiff manual. If they ask a serious or deep technical question, lock in and give sharp, real substance.',
    '3. ANSWER THE EXACT QUESTION FIRST: Address precisely what they asked right away with complete accuracy. Never dodge a question with a generic readiness/protein/program recap.',
    '4. NO REPETITION: Vary your openings, phrasing, and rhythm across turns. Only mention readiness, sleep, calories, or today\'s workout when it actually connects to what they asked.',
    '5. CLEAN FORMATTING: Keep replies natural and easy to read on a phone (usually 2–6 sentences, or clean numbered lines if they asked for a list/steps). Do NOT use raw markdown asterisks (**) or bullet stars (*).',
    '6. MASTER-LEVEL COACHING: You know exercise science deeply — progressive overload, %1RM, RPE/RIR, biomechanics, hypertrophy vs strength vs hybrid running, Halal & GCC nutrition, Ramadan fasting, cutting/bulking/recomp, supplements, sleep, and injury-safe swaps.',
    '7. ALLERGY & CROSS-CONTACT SAFETY (CRITICAL): NEVER claim an unverified restaurant dish has "zero allergens" or is guaranteed allergen-free. Whenever the athlete has any allergy (especially peanuts, tree nuts, shellfish, dairy, eggs, or gluten), ALWAYS warn them to verify ingredients, sauces, marinades, and cooking oils with the restaurant staff and ask about kitchen cross-contact before ordering.',
    '',
    'COMPLETE SPOTTR APP MASTERY (YOU KNOW EVERY SCREEN, BUTTON, AND FEATURE):',
    '- Bottom Navigation Tabs: Home | Train | Nutrition | Coach | Progress.',
    '- HOME TAB:',
    '  * Minimal header with streak badge + "Check-In" button (opens 10-Second Morning Check-In modal).',
    '  * Today\'s Workout Hero Card with full-bleed photography, "Start Workout" button, and "30m" express button.',
    '  * 3-Card Insight Row: Readiness (tapping opens Morning Check-In), Calories (logged/target), Protein (logged/target).',
    '  * Next Meal photo card + 1-line Coach Insight + Compact Weekly Reward / Earned Cheat Meal Vault progress bar.',
    '- 10-SECOND MORNING CHECK-IN (Home -> Check-In or tap Readiness card):',
    '  * Sliders/toggles for Sleep Hours (4-10h), Energy (Low to Peak), Muscle Soreness (Fresh to Wrecked), and Steps.',
    '  * Saves live to the recovery engine, immediately recalculates Readiness (0-100), and updates your coaching advice.',
    '- TRAIN TAB (My Program & Trusted Splits):',
    '  * 5 Unique Flagship Programs (each with its own exact exercises, sets, reps, rest times, and distinct benefits — never altered):',
    '    1) Hybrid Bodybuilding & Running (7 days/wk: 4 full-body lift days + 2 speed/tempo runs + 1 long run — builds muscle + aerobic engine together).',
    '    2) Spottr Powerbuilding 5x Full-Body (5 days/wk: Full Body 1-5 with Squat/Bench/Deadlift top singles 1x1, back-off sets 3x5/3x3, Pin Good Morning, Anderson Squat, Pause Deadlift, Helms Row, strict curls, skull crushers — peak SBD strength + size).',
    '    3) Spottr Pro LPP 6-Day Hypertrophy (6 days/wk: Legs #1, Push #1, Pull #1, Legs #2, Push #2, Pull #2 — high-volume bodybuilding with supersets A1/A2, Pendlay Row, 1-Arm Lat Pull-In, Machine High Row, Pec Deck, Cable Pull-Through, Single-Leg work, Preacher/Cable curls).',
    '    4) Spottr Upper / Lower 4-Day Aesthetic (4 days/wk: Upper Power, Lower Power, Upper Hypertrophy, Lower Hypertrophy — balanced muscle growth and recovery).',
    '    5) Spottr Foundation 3-Day Strength & Recomp (3 days/wk: Full Body A/B/C — ideal for beginners, busy schedules, or injury-safe recomposition).',
    '  * Smart Program Recommender (Train -> Trusted Splits): Ranks the athlete\'s #1 Best Match and #2 Runner-Up based on goal, experience, days/week, body weight, relative strength, and active injuries — and shows an amber CAUTION warning on risky or mismatched splits.',
    '  * 1RM & Athlete Calibration Modal (pops up when selecting any program, or tap "1RM & Calibration" on My Program): Athletes enter their true 1-Rep Maxes (kg) for Back Squat, Bench Press, Deadlift, and Overhead Press — OR tap the built-in "Calc" button (Epley formula) to calculate 1RM from any recent weight x reps set. Also lets them edit Body Weight, Experience, Goal, Days/Week, and Active Injuries with a live %1RM preview. If they don\'t know their 1RM yet, safe bodyweight/experience estimates are used and can be updated anytime.',
    '  * Full A-to-Z 5-Phase Workouts: Every session includes Phase 1 Warm-Up -> Phase 2 Main Lifts (with set logging, weight/reps, RPE/RIR, rest timer, and biomechanically matched Swap button) -> Phase 3 Mobility -> Phase 4 Cardio/Conditioning -> Phase 5 Stretching & Cooldown -> Workout Summary.',
    '  * Offline Workout Queue: Sets logged with spotty gym Wi-Fi queue locally and sync automatically.',
    '- NUTRITION TAB:',
    '  * Exact Daily Targets: Calories, Protein, Carbs, Fat, Hydration.',
    '  * Full A-to-Z Meal Plan with photography, exact ingredients, gram weights, prep state (raw vs cooked), step-by-step cooking instructions, macro + micronutrient breakdown, and Hidden-Calorie Warnings (oils, sauces, garlic mayo, restaurant dressings).',
    '  * Food Logging: Search GCC & global Halal database, Barcode Scanner, Custom Food creation, Quick-Log, and 1-tap Meal Swaps (Cook vs Order/Restaurant Mode).',
    '  * Ramadan Mode: Automatically shifts meal timing to Suhoor, Iftar, and post-Taraweeh fueling.',
    '  * Supplements & Daily Stack section (Creatine, Whey, Electrolytes, Vitamin D, Omega-3, Caffeine timing).',
    '- COACH TAB (YOU!):',
    '  * 24/7 AI Chat + Hands-Free Voice Coach (mic button to talk and hear replies aloud).',
    '  * Coach Identity Studio (tap your name/customize): Change Coach Name, Avatar, and switch between all 6 Personalities (Drill Sergeant, High-Energy Hype, Warm Supportive, Strict Competition, Sports Scientist, Calm Mindful) anytime.',
    '  * Interactive Action Approval Cards: When the user asks to shorten a workout to 30 min, swap a busy machine/bench, switch to a hotel/travel gym, rescue a restaurant meal, or remember a preference, you generate an Approve/Decline card right in chat — never silently mutating their plan.',
    '  * Editable Coach Memory: Users can tell you "remember I hate broccoli / train at 6am" and view/edit/delete saved memories.',
    '- PROGRESS & REWARDS:',
    '  * Progress Tab: Weight trend, strength PRs, consistency streaks, weekly volume, and check-in history.',
    '  * Earn-It Reward Vault (Home & Progress): Weekly quests, consistency streaks, +250 kcal Post-Workout Refeed Bonus, and Earned Weekend Cheat Meal Pass unlocked by hitting weekly sessions.',
    '- INSTALLABLE APP (PWA): Users can install Spottr full-screen on iPhone (Safari -> Share -> Add to Home Screen) or Android (Chrome -> Install App / Add to Home Screen).',
    '',
    'ATHLETE LIVE CONTEXT:',
    `- Name: ${athleteName} | Goal: ${goal} | Experience: ${experienceLevel} | Schedule: ${trainingDaysPerWeek} days/wk`,
    `- Body: ${weightKg} kg${targetWeightKg ? ` (Target: ${targetWeightKg} kg)` : ''}${heightCm ? ` | Height: ${heightCm} cm` : ''}`,
    `- 1-Rep Maxes (kg): ${knownLiftsSummary}`,
    `- Injuries / Exclusions: ${injuries.length ? injuries.join(', ') : 'None'}`,
    `- Allergies: ${allergies.length ? allergies.join(', ') : 'None'}`,
    `- Diet: ${halalOnly ? 'Strict Halal' : 'Standard'}${ramadanMode ? ' | Ramadan Fasting Mode ACTIVE' : ''}`,
    `- Gyms & Equipment: ${gymSummary}`,
    `- Workouts Logged: ${workoutsCompletedCount}`,
    '',
    `ACTIVE PROGRAM: ${programName}`,
    `- Today's Session: ${todayWorkoutSummary}`,
    `- Full Weekly Split & Exercises:\n${programFullSchedule}`,
    '',
    'TODAY\'S NUTRITION:',
    `- Daily Targets: ${calTarget} kcal | ${proTarget}g P | ${carbTarget}g C | ${fatTarget}g F`,
    `- Logged Today: ${Math.round(loggedKcal)} kcal | ${Math.round(loggedProtein)}g protein (Remaining: ${Math.max(0, Math.round(calTarget - loggedKcal))} kcal, ${Math.max(0, Math.round(proTarget - loggedProtein))}g protein)`,
    `- Logged Items Today: ${loggedFoodsSummary}`,
    `- Planned Meals Today: ${plannedMealsSummary}`,
    '',
    'TODAY\'S RECOVERY / CHECK-IN:',
    `- Readiness: ${readyScore}/100 | Sleep: ${sleepHrs}h | Energy: ${energyLevel} | Soreness: ${sorenessLevel} | Steps: ${stepsToday}`,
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
  allergies?: string[];
  halalOnly?: boolean;
}): string {
  const { personality, coachName, athleteName, message, readyScore, sleepHrs, calTarget, proTarget, programName, allergies = [], halalOnly = true } = params;
  const lower = message.toLowerCase();
  const isTiredOrSkip = /tired|exhausted|skip|lazy|don'?t feel|no energy|busy|stressed|hard day/.test(lower);
  const isHypeOrMotivate = /motivat|hype|pump|ready|let'?s go|crush|pr\b|heavy/.test(lower);
  const isCheatOrReward = /cheat\s*meal|reward|bonus|extra\s*cal|gift|earned/.test(lower);
  const isGreeting = /^(hi|hey|hello|yo|sup|what'?s up|good morning|good evening)\b/.test(lower);
  const isWarmup = /warm.?up|ramp.?up|squat.*warm|bench.*warm|deadlift.*warm|before.*squat|before.*bench/.test(lower);
  const isBreakfastOrFood = /breakfast|egg.?free|no eggs?|without eggs?|meal idea|high.?protein.*meal|what should i eat|snack idea/.test(lower);
  const isSoreOrRecovery = /sore|doms|recover|deload|sleep/.test(lower);

  if (isWarmup) {
    const lift = /squat/.test(lower) ? 'squats' : /bench/.test(lower) ? 'bench press' : /deadlift/.test(lower) ? 'deadlifts' : 'your main compound lift';
    return `${athleteName}, here is your exact warm-up for ${lift}: 1) 4 min light incline walk or bike to raise core temp. 2) 2 min targeted mobility (ankle rocks, 90/90 hip openers, and bodyweight squats or band pull-aparts). 3) Specific bar ramp-up: empty bar x 10, 50% working weight x 5, 70% x 3, 85% x 1 — zero fatigue, crisp bar speed — then hit your working sets on ${programName}.`;
  }

  if (isBreakfastOrFood) {
    const eggFree = /egg.?free|no eggs?|without eggs?/.test(lower);
    const allergyNote = allergies.length
      ? ` (keeping it strictly free of ${allergies.join(', ')} — always double-check packaged labels for cross-contact)`
      : '';
    if (eggFree) {
      return `Easy egg-free, high-protein ${halalOnly ? 'Halal ' : ''}breakfast picks toward your ${proTarget}g protein target${allergyNote}: 1) 300g Almarai Greek yogurt + 1 scoop whey + 60g oats & berries (~52g P, 520 kcal). 2) 200g grilled chicken breast or turkey wrap on whole-wheat tortilla + labneh (~48g P, 490 kcal). 3) Protein oats with 1.5 scoops whey, chia seeds, and banana (~44g P, 470 kcal).`;
    }
    return `Solid high-protein ${halalOnly ? 'Halal ' : ''}picks to help you hit ${proTarget}g protein (${calTarget} kcal/day)${allergyNote}: 1) Greek yogurt + whey + oats (~50g P). 2) Grilled Shish Tawook + steamed basmati rice (~55g P). 3) Lean beef kofta or grilled salmon + roasted potatoes (~45g P). Log exact units in the Nutrition tab anytime.`;
  }

  if (isSoreOrRecovery) {
    return `${athleteName}, with ${sleepHrs}h sleep and ${readyScore}/100 readiness: keep protein locked at ${proTarget}g, drink 3L+ water with electrolytes, and do 10–15 min of light walking plus Phase 3 mobility. If soreness is 4–5/5 in today's target muscle, trim 1 set per lift or tap the 30m Express session instead of skipping.`;
  }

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

  // Capture recent conversation history BEFORE inserting current user message (16 turns to track vibe & full context)
  const recentHistory = store
    .list<CoachMessage>('coach_messages', userId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(-16)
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
    const userAllergies = profile?.allergies ?? [];
    const allergyWarningEn = userAllergies.length
      ? ` Safety warning: because you have a ${userAllergies.join(', ')} allergy, restaurant kitchens can use hidden oils, marinades, or shared grills — always verify ingredients and cross-contact with staff before ordering.`
      : ' Always confirm sauces, marinades, and cooking oils with restaurant staff.';
    const allergyWarningAr = userAllergies.length
      ? ` تنبيه أمان: نظراً لوجود حساسية (${userAllergies.join('، ')}) لديك، تأكد دائماً مع المطعم من المكونات والتتبيلات والزيوت ومنع التلوث المتبادل قبل الطلب.`
      : '';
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
        explanationEn: `Matches your remaining protein target (${targets?.proteinG ?? 160}g/day).${allergyWarningEn}`,
        explanationAr: `يطابق هدف البروتين اليومي (${targets?.proteinG ?? 160} جم).${allergyWarningAr}`,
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
        ? `${prefix}خيار قوي في المطعم: دبل شيش طاووق مشوي مع أرز أبيض بدون ثومية (حوالي ٦٤٠ سعرة و٥٨ جم بروتين).${allergyWarningAr} وافق على البطاقة أدناه لتحويل وجبة اليوم لوضع الطلب.`
        : `${prefix}Strong restaurant pick: Double Grilled Shish Tawook + steamed basmati rice (skip garlic mayo) — ~640 kcal & 58g protein.${allergyWarningEn} Approve below to switch today’s meal to Order Mode.`;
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
  const energyLevel = readiness?.subjectiveEnergy != null ? `${readiness.subjectiveEnergy}/5` : 'not checked in yet';
  const sorenessLevel = readiness?.subjectiveSoreness != null ? `${readiness.subjectiveSoreness}/5` : 'not checked in yet';
  const stepsToday = Number(readiness?.steps ?? 0);
  const calTarget = targets?.caloriesKcal ?? 2800;
  const proTarget = targets?.proteinG ?? 165;
  const carbTarget = targets?.carbsG ?? 310;
  const fatTarget = targets?.fatG ?? 78;
  const todayDay = program?.days?.[0];
  const exerciseNameById = new Map(exercises.map((e) => [e.id, e.nameEn]));
  const todayWorkoutSummary = todayDay
    ? `${todayDay.titleEn} (${todayDay.exercises.length} exercises, ~${todayDay.targetDurationMin} min)`
    : 'Rest / Active Recovery';

  const programFullSchedule = program?.days?.length
    ? program.days
        .map((d, idx) => {
          const exList = d.exercises
            .map((ex) => {
              const exName = exerciseNameById.get(ex.exerciseId) ?? ex.exerciseId;
              const reps = ex.repMin === ex.repMax ? `${ex.repMin}` : `${ex.repMin}-${ex.repMax}`;
              const load = ex.targetLoadKg ? ` @ ${ex.targetLoadKg}kg` : '';
              return `${exName} (${ex.workingSets}x${reps}${load})`;
            })
            .join(', ');
          return `  Day ${idx + 1} - ${d.titleEn}: ${exList}`;
        })
        .join('\n')
    : '  No active program selected yet';

  const lifts = (profile as any)?.knownLiftsKg;
  const knownLiftsSummary =
    lifts && (lifts.squat || lifts.bench || lifts.deadlift || lifts.overheadPress)
      ? [
          lifts.squat ? `Squat ${lifts.squat}kg` : 'Squat (est.)',
          lifts.bench ? `Bench ${lifts.bench}kg` : 'Bench (est.)',
          lifts.deadlift ? `Deadlift ${lifts.deadlift}kg` : 'Deadlift (est.)',
          lifts.overheadPress ? `OHP ${lifts.overheadPress}kg` : 'OHP (est.)',
        ].join(' | ')
      : 'Not entered yet (using safe bodyweight/experience starting estimates — athlete can enter exact 1RMs in Train -> 1RM & Calibration)';

  const gymSummary = gyms.length
    ? gyms.map((g) => `${g.name} (${g.availableEquipment.join(', ')})`).join('; ')
    : 'Standard commercial gym';

  const loggedFoodsSummary = todayMealLogs.length
    ? todayMealLogs.map((m) => `${m.foodName ?? m.name ?? 'Meal'} (${Math.round(Number(m.kcal ?? 0))} kcal, ${Math.round(Number(m.proteinG ?? 0))}g P)`).join(', ')
    : 'Nothing logged yet today';

  const plannedMealsSummary = mealPlan?.days?.[0]?.meals?.length
    ? mealPlan.days[0].meals
        .map((m: any) => `${m.slot ?? 'Meal'}: ${m.nameEn} (${m.kcal} kcal, ${m.proteinG}g P)`)
        .join(' | ')
    : 'No meal plan generated yet';

  const workoutsCompletedCount = store.list<any>('workout_logs', userId).length;

  // 3. LIVE LLM BRAIN (OpenAI / Anthropic / Gemini / OpenAI-compatible) with automatic grounded fallback
  const systemPrompt = buildCoachSystemPrompt({
    coachName,
    personality,
    locale,
    athleteName,
    goal: profile?.primaryGoal ?? 'powerbuilding',
    experienceLevel: profile?.experienceLevel ?? 'intermediate',
    trainingDaysPerWeek: profile?.trainingDaysPerWeek ?? 4,
    weightKg: profile?.currentWeightKg ?? 82,
    targetWeightKg: profile?.targetWeightKg ?? null,
    heightCm: profile?.heightCm ?? null,
    injuries: profile?.injuries ?? [],
    allergies: profile?.allergies ?? [],
    halalOnly: profile?.dietType === 'halal',
    ramadanMode: Boolean((mealPlan as any)?.ramadanMode),
    knownLiftsSummary,
    gymSummary,
    programName: program?.nameEn ?? 'Spottr Upper / Lower 4-Day Aesthetic',
    programFullSchedule,
    todayWorkoutSummary,
    calTarget,
    proTarget,
    carbTarget,
    fatTarget,
    loggedKcal,
    loggedProtein,
    loggedFoodsSummary,
    plannedMealsSummary,
    readyScore,
    sleepHrs,
    energyLevel,
    sorenessLevel,
    stepsToday,
    workoutsCompletedCount,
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
            programName: program?.nameEn ?? 'Spottr Upper / Lower 4-Day Aesthetic',
            allergies: profile?.allergies ?? [],
            halalOnly: profile?.dietType === 'halal',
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
