import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Dumbbell, Flame, Send, ShieldCheck, Sparkles } from 'lucide-react';
import type { CoachPersonality, PrimaryGoal } from '@athleos/shared';
import { apiRequest } from '../services/api';
import { COACH_PERSONALITIES, CoachAvatar } from '../components/CoachAvatar';

interface Props {
  onCompleted: () => void;
}

interface ChatItem {
  id: string;
  role: 'coach' | 'user';
  text: string;
}

interface CollectedIntake {
  displayName: string;
  primaryGoal: PrimaryGoal;
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  age: number;
  sex: 'male' | 'female';
  heightCm: number;
  currentWeightKg: number;
  trainingDaysPerWeek: number;
  sessionDurationMin: number;
  dietType: 'halal' | 'omnivore' | 'vegetarian';
  allergies: string[];
  injuriesNote: string;
  ramadanModeEnabled: boolean;
  coachPersonality: CoachPersonality;
  coachName: string;
}

function parseGoal(text: string): PrimaryGoal {
  const t = text.toLowerCase();
  if (/powerbuild|phul|both|strength.*muscle|muscle.*strength/.test(t)) return 'powerbuilding';
  if (/powerlift|sbd|squat.*bench|5\/3\/1|max strength/.test(t)) return 'powerlifting';
  if (/bodybuild|hypertrophy|ppl|size|bulk|gain muscle|muscle/.test(t)) return 'bodybuilding';
  if (/cut|fat\s*loss|lose\s*fat|lose\s*weight|shred|lean\s*out|slim/.test(t)) return 'fat_loss';
  if (/recomp|tone|same time/.test(t)) return 'recomposition';
  return 'general_fitness';
}

function parseStats(text: string): { age: number; heightCm: number; currentWeightKg: number; sex: 'male' | 'female' } {
  const lower = text.toLowerCase();
  const sex: 'male' | 'female' = /\bfemale\b|\bwoman\b|\bgirl\b|\bf\b/.test(lower) ? 'female' : 'male';
  const nums = (text.match(/\d+(\.\d+)?/g) ?? []).map(Number);

  let age = 26;
  let heightCm = sex === 'female' ? 165 : 178;
  let currentWeightKg = sex === 'female' ? 62 : 82;

  const cmMatch = lower.match(/(\d{3})\s*cm/);
  const kgMatch = lower.match(/(\d{2,3}(\.\d+)?)\s*kg/);
  const ageMatch = lower.match(/(\d{2})\s*(yo|yrs|years|age)/);

  if (cmMatch) heightCm = Number(cmMatch[1]);
  if (kgMatch) currentWeightKg = Number(kgMatch[1]);
  if (ageMatch) age = Number(ageMatch[1]);

  if (!cmMatch || !kgMatch) {
    for (const n of nums) {
      if (n >= 135 && n <= 220) heightCm = Math.round(n);
      else if (n >= 40 && n <= 160 && n !== age) currentWeightKg = n;
      else if (n >= 16 && n <= 75) age = Math.round(n);
    }
  }
  return { age, heightCm, currentWeightKg, sex };
}

function parseSchedule(text: string): {
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  trainingDaysPerWeek: number;
  sessionDurationMin: number;
} {
  const lower = text.toLowerCase();
  const experienceLevel: 'beginner' | 'intermediate' | 'advanced' =
    /beginner|new|just start|never/.test(lower)
      ? 'beginner'
      : /advanced|pro|years|compete|experienced/.test(lower)
        ? 'advanced'
        : 'intermediate';

  const daysMatch = lower.match(/([2-6])\s*(day|d|x|times)/);
  const minsMatch = lower.match(/(\d{2,3})\s*(min|m\b)/);
  const nums = (lower.match(/\d+/g) ?? []).map(Number);

  let trainingDaysPerWeek = daysMatch ? Number(daysMatch[1]) : 4;
  let sessionDurationMin = minsMatch ? Number(minsMatch[1]) : 60;

  if (!daysMatch) {
    const d = nums.find((n) => n >= 2 && n <= 6);
    if (d) trainingDaysPerWeek = d;
  }
  if (!minsMatch) {
    const m = nums.find((n) => n >= 25 && n <= 120);
    if (m) sessionDurationMin = m;
  }

  return { experienceLevel, trainingDaysPerWeek, sessionDurationMin };
}

function parseLifestyle(text: string): {
  allergies: string[];
  ramadanModeEnabled: boolean;
  dietType: 'halal' | 'omnivore' | 'vegetarian';
  injuriesNote: string;
} {
  const lower = text.toLowerCase();
  const allergies: string[] = [];
  if (/peanut/.test(lower)) allergies.push('peanuts');
  if (/dairy|lactose|milk/.test(lower)) allergies.push('dairy');
  if (/shellfish|shrimp|seafood/.test(lower)) allergies.push('shellfish');
  if (/gluten|wheat/.test(lower)) allergies.push('gluten');
  if (/nut/.test(lower) && !allergies.includes('peanuts')) allergies.push('tree_nuts');

  const ramadanModeEnabled = /ramadan|fasting|suhoor|iftar/.test(lower);
  const dietType: 'halal' | 'omnivore' | 'vegetarian' = /veg|plant/.test(lower)
    ? 'vegetarian'
    : /non-halal|omnivore/.test(lower)
      ? 'omnivore'
      : 'halal';

  const injuries: string[] = [];
  if (/shoulder/.test(lower)) injuries.push('shoulder protection');
  if (/knee/.test(lower)) injuries.push('knee-safe swaps');
  if (/back|spine|lumbar/.test(lower)) injuries.push('lower-back protection');
  if (/wrist|elbow/.test(lower)) injuries.push('joint-friendly grips');

  return {
    allergies,
    ramadanModeEnabled,
    dietType,
    injuriesNote: injuries.length ? injuries.join(', ') : 'None reported',
  };
}

function parseCoachStyle(text: string): { coachPersonality: CoachPersonality; coachName: string } {
  const lower = text.toLowerCase();
  let coachPersonality: CoachPersonality = 'motivational';
  if (/angry|drill|ruthless|tough|yell|hardcore|sergeant/.test(lower)) coachPersonality = 'drill_sergeant';
  else if (/hype|motivat|energy|push/.test(lower)) coachPersonality = 'motivational';
  else if (/support|friend|kind|warm/.test(lower)) coachPersonality = 'supportive';
  else if (/strict|pro|no excuses|discipline/.test(lower)) coachPersonality = 'strict_pro';
  else if (/science|data|nerdy|evidence|biomech/.test(lower)) coachPersonality = 'science';
  else if (/calm|mentor|zen|chill/.test(lower)) coachPersonality = 'calm_mentor';

  const nameMatch = text.match(/(?:call you|name(?: you)?|coach)\s+([A-Z][a-zA-Z]{2,15})/i);
  const coachName = nameMatch ? `Coach ${nameMatch[1].replace(/^coach\s+/i, '')}` : 'Coach Marcus';

  return { coachPersonality, coachName };
}

export const OnboardingScreen: React.FC<Props> = ({ onCompleted }) => {
  const [step, setStep] = useState(0); // 0..5 interview steps, 6 = blueprint reveal
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [reveal, setReveal] = useState<any>(null);
  const [intake, setIntake] = useState<CollectedIntake>({
    displayName: 'Hamza',
    primaryGoal: 'powerbuilding',
    experienceLevel: 'intermediate',
    age: 26,
    sex: 'male',
    heightCm: 179,
    currentWeightKg: 82,
    trainingDaysPerWeek: 4,
    sessionDurationMin: 60,
    dietType: 'halal',
    allergies: [],
    injuriesNote: 'None reported',
    ramadanModeEnabled: false,
    coachPersonality: 'motivational',
    coachName: 'Coach Marcus',
  });

  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'm0',
      role: 'coach',
      text: "Hey! Welcome to Spottr. I'm your 24/7 AI Coach — I don't do generic templates. Let's chat for 60 seconds so I can design your exact workouts, recipes, and daily targets around your life. First, what's your name?",
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, reveal]);

  const appendCoach = (text: string, delay = 360) => {
    setTyping(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, { id: `c-${Date.now()}`, role: 'coach', text }]);
      setTyping(false);
    }, delay);
  };

  const finalizePlan = async (finalData: CollectedIntake) => {
    setTyping(true);
    try {
      const res = await apiRequest('/v1/onboarding/complete', {
        method: 'POST',
        body: JSON.stringify({
          displayName: finalData.displayName,
          primaryGoal: finalData.primaryGoal,
          experienceLevel: finalData.experienceLevel,
          age: finalData.age,
          sex: finalData.sex,
          heightCm: finalData.heightCm,
          currentWeightKg: finalData.currentWeightKg,
          targetWeightKg:
            finalData.primaryGoal === 'fat_loss'
              ? Math.max(45, finalData.currentWeightKg - 6)
              : finalData.primaryGoal === 'recomposition'
                ? finalData.currentWeightKg
                : finalData.currentWeightKg + 4,
          activityLevel: 'moderate',
          trainingDaysPerWeek: finalData.trainingDaysPerWeek,
          sessionDurationMin: finalData.sessionDurationMin,
          dietType: finalData.dietType,
          allergies: finalData.allergies,
          ramadanModeEnabled: finalData.ramadanModeEnabled,
        }),
      });

      await apiRequest('/v1/coach/persona', {
        method: 'PATCH',
        body: JSON.stringify({
          coachName: finalData.coachName,
          coachPersonality: finalData.coachPersonality,
        }),
      }).catch(() => {});

      const styleMeta = COACH_PERSONALITIES.find((p) => p.id === finalData.coachPersonality);
      setMessages((prev) => [
        ...prev,
        {
          id: `c-final-${Date.now()}`,
          role: 'coach',
          text: `All set, ${finalData.displayName}! I've locked in your custom blueprint using our science-backed training & nutrition engines (${styleMeta?.label ?? 'Motivational'} coaching mode active). Review your personalized plan below and let's get to work!`,
        },
      ]);
      setReveal(res);
      setStep(6);
    } finally {
      setTyping(false);
    }
  };

  const handleAnswer = (rawText: string) => {
    const answer = rawText.trim();
    if (!answer || typing || step >= 6) return;

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: answer }]);
    setInput('');

    if (step === 0) {
      const cleanName = answer.replace(/^(i'm|im|my name is|call me)\s+/i, '').trim().split(/\s+/)[0] || 'Champ';
      const next = { ...intake, displayName: cleanName };
      setIntake(next);
      setStep(1);
      appendCoach(
        `Great to meet you, ${cleanName}! What's the #1 transformation you want over the next 12 weeks? Tell me in your own words (lose fat, build muscle, powerbuilding strength + size, or body recomposition).`,
      );
      return;
    }

    if (step === 1) {
      const primaryGoal = parseGoal(answer);
      const next = { ...intake, primaryGoal };
      setIntake(next);
      setStep(2);
      appendCoach(
        `Locked in — we're focusing on ${primaryGoal.replace('_', ' ')}. Next, tell me your age, height (cm), weight (kg), and sex so I can calculate your exact daily calories & macros (e.g. "26, 179cm, 82kg, male").`,
      );
      return;
    }

    if (step === 2) {
      const stats = parseStats(answer);
      const next = { ...intake, ...stats };
      setIntake(next);
      setStep(3);
      appendCoach(
        `Got it (${stats.age} yrs · ${stats.heightCm} cm · ${stats.currentWeightKg} kg). Now tell me your training background, how many days per week you can realistically lift, and how long per session (e.g. "Intermediate, 4 days, 60 mins").`,
      );
      return;
    }

    if (step === 3) {
      const sched = parseSchedule(answer);
      const next = { ...intake, ...sched };
      setIntake(next);
      setStep(4);
      appendCoach(
        `Perfect — ${sched.trainingDaysPerWeek} days/week (${sched.sessionDurationMin} min sessions) at ${sched.experienceLevel} level. Any injuries/joint pain I should protect, food allergies, or Ramadan Mode preferences?`,
      );
      return;
    }

    if (step === 4) {
      const life = parseLifestyle(answer);
      const next = { ...intake, ...life };
      setIntake(next);
      setStep(5);
      const summaryBits = [
        life.allergies.length ? `no ${life.allergies.join(', ')}` : 'no allergies',
        life.injuries.length ? `protect ${life.injuries.join(', ')}` : null,
        life.ramadanModeEnabled ? 'Ramadan Mode ON' : null,
      ].filter(Boolean);
      appendCoach(
        `Noted (${summaryBits.join(' · ')}). Last thing — how do you want me to coach you every day? Pick a vibe (Angry Drill Sergeant, Hype Motivational, Supportive Friend, Strict Pro, or Science Partner) — you can also rename me!`,
      );
      return;
    }

    if (step === 5) {
      const style = parseCoachStyle(answer);
      const finalData = { ...intake, ...style };
      setIntake(finalData);
      finalizePlan(finalData);
    }
  };

  const quickReplies: Record<number, string[]> = {
    0: ['Hamza', 'Sara', 'Omar'],
    1: ['Powerbuilding (strength + muscle)', 'Lose fat & keep muscle', 'Bodybuilding hypertrophy', 'Body recomposition'],
    2: ['26, 179cm, 82kg, male', '24, 165cm, 60kg, female', '30, 182cm, 92kg, male'],
    3: ['Intermediate, 4 days, 60 mins', 'Beginner, 3 days, 45 mins', 'Advanced, 5 days, 60 mins'],
    4: ['No peanuts, no injuries', 'Enable Ramadan Mode', 'No allergies, protect shoulders'],
    5: ['Angry / Drill Sergeant', 'Hype Motivational', 'Supportive Friend', 'Strict Pro'],
  };

  const pct = Math.min(100, Math.round((step / 6) * 100));

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Sticky Coach Intake Header */}
      <div
        style={{
          padding: '14px 16px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-header)',
          backdropFilter: 'blur(14px)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CoachAvatar avatar="avatar-marcus" size={40} online />
            <div>
              <div className="display-font" style={{ fontWeight: 800, fontSize: 15 }}>
                {intake.coachName}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600 }}>
                1-on-1 Personal Plan Intake
              </div>
            </div>
          </div>
          <span
            className="tabular"
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: 'var(--lime)',
              padding: '4px 9px',
              borderRadius: 99,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {step >= 6 ? 'READY ✓' : `${pct}%`}
          </span>
        </div>
        <div style={{ height: 4, borderRadius: 99, background: 'var(--border-subtle)', marginTop: 10, overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: 'var(--lime)', transition: 'width 0.35s ease' }} />
        </div>
      </div>

      {/* Chat Messages */}
      <div style={{ flex: 1, padding: '16px 16px 100px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={m.id}
              className="animate-in"
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: 8,
                justifyContent: isUser ? 'flex-end' : 'flex-start',
              }}
            >
              {!isUser && <CoachAvatar avatar="avatar-marcus" size={28} />}
              <div
                style={{
                  maxWidth: '82%',
                  padding: '11px 14px',
                  borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  background: isUser ? 'var(--lime)' : 'var(--bg-surface)',
                  color: isUser ? 'var(--lime-ink)' : 'var(--text-primary)',
                  border: isUser ? 'none' : '1px solid var(--border-subtle)',
                  fontSize: 13.5,
                  lineHeight: 1.5,
                  fontWeight: isUser ? 600 : 400,
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                {m.text}
              </div>
            </div>
          );
        })}

        {typing && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CoachAvatar avatar="avatar-marcus" size={28} />
            <div
              style={{
                padding: '9px 14px',
                borderRadius: '16px 16px 16px 4px',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                fontSize: 12,
                color: 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              {intake.coachName} is designing your plan...
            </div>
          </div>
        )}

        {/* Personalized Blueprint Reveal Card */}
        {step >= 6 && reveal && (
          <div className="card card-hero pop-burst" style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, color: 'var(--lime)' }}>
              <Sparkles size={14} /> BUILT FOR {intake.displayName.toUpperCase()}
            </div>
            <h2 style={{ margin: 0, fontSize: 20 }}>Your Custom Spottr Blueprint</h2>

            <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 14, border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)' }}>ASSIGNED TRUSTED PROGRAM</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 15, fontWeight: 800, marginTop: 4 }}>
                <Dumbbell size={15} color="var(--lime)" /> {reveal.program?.nameEn}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                {intake.trainingDaysPerWeek} days/week · {intake.sessionDurationMin} min A-to-Z sessions (Warm-Up → Lifts → Mobility → Cardio → Stretch)
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 7 }}>
              {[
                { k: 'Calories', v: `${reveal.targets?.caloriesKcal ?? 2850}`, c: 'var(--lime)' },
                { k: 'Protein', v: `${reveal.targets?.proteinG ?? 165}g`, c: 'var(--blue)' },
                { k: 'Carbs', v: `${reveal.targets?.carbsG ?? 340}g`, c: 'var(--amber)' },
                { k: 'Fat', v: `${reveal.targets?.fatG ?? 78}g`, c: 'var(--purple)' },
              ].map((m) => (
                <div
                  key={m.k}
                  style={{
                    background: 'var(--bg-elevated)',
                    padding: '9px 6px',
                    borderRadius: 12,
                    textAlign: 'center',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 700 }}>{m.k}</div>
                  <div className="tabular" style={{ fontSize: 14, fontWeight: 800, color: m.c, marginTop: 2 }}>
                    {m.v}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11 }}>
              <span className="chip" style={{ cursor: 'default' }}>
                <ShieldCheck size={12} color="var(--emerald)" /> {intake.dietType.toUpperCase()}
              </span>
              <span className="chip" style={{ cursor: 'default' }}>
                <Flame size={12} color="var(--amber)" /> {COACH_PERSONALITIES.find((p) => p.id === intake.coachPersonality)?.label}
              </span>
              {intake.allergies.length > 0 && (
                <span className="chip" style={{ cursor: 'default' }}>
                  No {intake.allergies.join(', ')}
                </span>
              )}
              {intake.ramadanModeEnabled && (
                <span className="chip" style={{ cursor: 'default' }}>
                  Ramadan Mode ON
                </span>
              )}
            </div>

            <button className="btn btn-lime" style={{ width: '100%', padding: 14, fontSize: 14 }} onClick={onCompleted}>
              <CheckCircle2 size={16} /> Enter My Custom Plan <ArrowRight size={15} />
            </button>
          </div>
        )}

        {/* Quick Reply Suggestions for the current interview turn */}
        {step < 6 && !typing && quickReplies[step] && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4, paddingLeft: 36 }}>
            {quickReplies[step].map((q) => (
              <button key={q} className="chip" onClick={() => handleAnswer(q)}>
                {q}
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Sticky Chat Composer */}
      {step < 6 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAnswer(input);
          }}
          style={{
            position: 'sticky',
            bottom: 0,
            padding: '10px 14px 16px',
            background: 'var(--bg-header)',
            backdropFilter: 'blur(14px)',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            gap: 8,
          }}
        >
          <input
            className="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your answer to your coach..."
            disabled={typing}
          />
          <button className="btn btn-lime" type="submit" disabled={typing || !input.trim()} style={{ padding: '0 16px' }}>
            <Send size={16} />
          </button>
        </form>
      )}
    </div>
  );
};
