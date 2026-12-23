import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Barcode,
  BellRing,
  Brain,
  Check,
  Download,
  Dumbbell,
  Flame,
  Mail,
  Moon,
  Scale,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Users,
  Utensils,
  Zap,
} from 'lucide-react';

interface WaitlistEntry {
  id: string;
  email: string;
  name: string | null;
  goal: string | null;
  createdAt: string;
}

const LOCAL_WAITLIST_KEY = 'athleos_waitlist_fallback_v1';
const WAITLIST_SHEET_URL =
  (import.meta.env.VITE_WAITLIST_SHEET_URL as string | undefined)?.trim() ||
  'https://script.google.com/macros/s/AKfycbzRcPyZ4vlCAYbUt8bzwCpXuJAaO8ZSJM9R5y91v4wjO6glaj_3Rex3tkK3CTqJqkehSQ/exec';
const IS_LOCAL_DEV =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const COACH_PERSONAS = [
  {
    id: 'drill',
    name: 'Drill Sergeant',
    badge: 'No Excuses',
    color: '#E84C22',
    quote:
      '"You said you wanted 85kg lean by summer. Skip zero sets today — 4x8 Incline Press, hit your 195g protein, and earn that Friday cheat meal."',
    tag: 'High-accountability push',
  },
  {
    id: 'hype',
    name: 'Hype Coach',
    badge: 'Energy 24/7',
    color: '#D97706',
    quote:
      '"LET\'S GO! Your readiness just hit 91/100 and you\'re 1 workout away from unlocking your +600 kcal Weekend Cheat Meal Pass. Time to break PRs!"',
    tag: 'Momentum & streak energy',
  },
  {
    id: 'science',
    name: 'Sports Scientist',
    badge: 'Evidence-First',
    color: '#2563EB',
    quote:
      '"Your rolling 7-day weight trend plateaued with 92% logging adherence. Applying a -125 kcal deterministic adjustment while holding 2.1g/kg protein."',
    tag: 'Precision biomechanics & macros',
  },
  {
    id: 'supportive',
    name: 'Supportive Mentor',
    badge: 'Balanced',
    color: '#059669',
    quote:
      '"Rough sleep last night? No stress — I scaled today\'s Upper Power volume down 15% and swapped lunch to Grilled Chicken Shawarma Bowl so you stay consistent."',
    tag: 'Sustainable long-term wins',
  },
];

const DEMO_FOODS = [
  { id: 'chicken-raw', name: 'Chicken Breast — Raw', kcal100: 120, p100: 22.5, c100: 0, f100: 2.6, servingG: 150 },
  { id: 'chicken-grilled', name: 'Chicken Breast — Grilled', kcal100: 165, p100: 31, c100: 0, f100: 3.6, servingG: 150 },
  { id: 'chicken-boiled', name: 'Chicken Breast — Boiled', kcal100: 151, p100: 28.9, c100: 0, f100: 3.2, servingG: 150 },
  { id: 'rice-cooked', name: 'Basmati Rice — Cooked', kcal100: 130, p100: 2.7, c100: 28.2, f100: 0.3, servingG: 200 },
  { id: 'greek-yogurt', name: 'Almarai Greek Yogurt', kcal100: 97, p100: 10.0, c100: 4.5, f100: 4.2, servingG: 170 },
  { id: 'olive-oil', name: 'Extra Virgin Olive Oil', kcal100: 884, p100: 0, c100: 0, f100: 100, servingG: 15 },
];

const UNIT_GRAMS: Record<string, { label: string; toG: (v: number, srv: number) => number }> = {
  g: { label: 'Grams (g)', toG: (v) => v },
  kg: { label: 'Kilograms (kg)', toG: (v) => v * 1000 },
  lb: { label: 'Pounds (lb)', toG: (v) => v * 453.592 },
  cup: { label: 'Cups (cup)', toG: (v) => v * 240 },
  tbsp: { label: 'Tablespoons (tbsp)', toG: (v) => v * 15 },
  serving: { label: 'Servings', toG: (v, srv) => v * srv },
};

const KINETIC_ROW_1 = [
  { tag: 'BARCODE SCANNER', title: 'Live Camera + Photo Decode', desc: 'Instant EAN-13 & UPC-A scanning with package-label fine tuning.', color: '#2563EB' },
  { tag: 'EXACT UNITS', title: 'g · kg · lb · cups · tbsp', desc: 'Log exact portions and edit logged amounts inline anytime.', color: '#E84C22' },
  { tag: '5-PHASE WORKOUTS', title: 'Warm-Up to Cool-Down', desc: 'Dynamic prep, main lifts, optional mobility, cardio finisher & stretches.', color: '#059669' },
  { tag: 'REWARD VAULT', title: 'Earn Your Cheat Meals', desc: 'Hit your weekly workouts to unlock +250 kcal refeeds & +600 kcal passes.', color: '#D97706' },
  { tag: '100% AI COACH', title: 'Zero Human PT Fees', desc: '24/7 motivation, form cues, and adjustments anywhere on Earth.', color: '#2563EB' },
];

const KINETIC_ROW_2 = [
  { tag: '70+ FOODS', title: 'Raw · Grilled · Boiled · Air-Fried', desc: 'Preparation-specific calories so chicken breast is never guessed.', color: '#E84C22' },
  { tag: 'GCC & HALAL', title: 'Ramadan Mode Native', desc: 'Auto-shifts meals to Suhoor/Iftar and scales training volume safely.', color: '#059669' },
  { tag: 'A-TO-Z RECIPES', title: 'Macros, Micros & Steps', desc: 'Hidden-calorie guardrails and checkable step-by-step cooking guides.', color: '#D97706' },
  { tag: 'SUPPLEMENTS', title: 'Creatine & Vitamin Stack', desc: '1-tap daily check-off with timing, dosing, and hydration tracking.', color: '#2563EB' },
  { tag: 'SAFETY FIRST', title: 'Deterministic Guardrails', desc: 'Injury swaps and red-flag safety checks run before every AI reply.', color: '#E84C22' },
];

const CHAPTERS = [
  {
    num: 'Onboarding',
    title: 'A 1-on-1 AI interview instead of long forms',
    desc: 'Right after signup, your named AI coach interviews you about your body, injuries, Halal rules, schedule, and personality preference, then builds your exact training split and daily macros.',
    badge: '60-Second Custom Blueprint',
    color: '#2563EB',
    metric: '100% Personalized',
    previewTitle: 'Coach Marcus · Onboarding Chat',
    previewLines: [
      'Goal locked: Powerbuilding (82kg -> 85kg lean)',
      'Diet rules: Strict Halal · Peanut-free · UAE macros',
      'Program built: 4-Day Upper/Lower Power + Hypertrophy',
      'Daily Target: 2,640 kcal · 195g P · 285g C · 72g F',
    ],
  },
  {
    num: 'Precision fuel',
    title: 'Exact units, live barcode scanner & A–Z recipes',
    desc: 'Search 70+ preparation-specific foods (raw, grilled, boiled, air-fried, pan-fried), scan any grocery barcode live with your camera, log in g/kg/lb/cups/tbsp, and cook exact-calorie recipes.',
    badge: 'MyFitnessPal-Speed + GCC Native',
    color: '#E84C22',
    metric: '0 Hidden Calories',
    previewTitle: 'Live Barcode & Portion Popup',
    previewLines: [
      'Scanned #6281007041123 · Almarai Greek Yogurt',
      'Exact Unit: 1.5 cups (360g) · Match Package Label ready',
      'Macros: 349 kcal · 36.0g P · 16.2g C · 15.1g F',
      'Includes Micronutrients + Creatine & Vitamin Stack',
    ],
  },
  {
    num: 'Complete workouts',
    title: 'Full 5-phase A–Z training sessions',
    desc: 'Never walk into the gym guessing. Every trusted workout includes Dynamic Warm-Up, Main Lifts with double progression & rest timers, Optional Mobility, Post-Workout Cardio, and Static Cool-Down.',
    badge: 'Warm-Up -> Lifts -> Cardio -> Stretch',
    color: '#059669',
    metric: '5 Structured Phases',
    previewTitle: 'Upper Power · 5-Phase Pro Flow',
    previewLines: [
      'Phase 1: Band Pull-Aparts + Ramp-Up Sets (6 min)',
      'Phase 2: Barbell Bench 4x6 @ 85kg (+2.5kg PR!)',
      'Phase 3: Optional Thoracic & Shoulder Mobility (5 min)',
      'Phase 4 & 5: Incline Zone-2 Walk + Box Breathing',
    ],
  },
  {
    num: 'Earned rewards',
    title: 'Proactive coach push & earned cheat meals',
    desc: 'Stay locked in with streaks, athlete XP levels, daily hustle quests, a +250 kcal Refeed Bonus, and an unlockable Weekend Cheat Meal Pass (+600 kcal) once you complete your weekly sessions.',
    badge: 'Gamified Discipline',
    color: '#D97706',
    metric: '4/4 Sessions = Unlocked',
    previewTitle: 'Reward Vault · Weekend Pass Ready',
    previewLines: [
      'Weekly Sessions: 4 / 4 Completed (100% Hustle)',
      'Refeed Bonus: +250 kcal (+50g C, +12g P) Ready',
      'Weekend Cheat Meal Pass (+600 kcal): UNLOCKED',
      'Coach Push: "You earned it — back on target Sunday!"',
    ],
  },
];

const MUSCLES = [
  { name: 'Chest & Front Delts', pct: 92, sets: '16 sets', color: '#E84C22' },
  { name: 'Back & Lats', pct: 86, sets: '15 sets', color: '#2563EB' },
  { name: 'Quads & Glutes', pct: 88, sets: '14 sets', color: '#059669' },
  { name: 'Arms & Rear Delts', pct: 76, sets: '12 sets', color: '#D97706' },
];

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [scrollY, setScrollY] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [playTab, setPlayTab] = useState<'coach' | 'nutrition' | 'savings'>('coach');
  const [personaId, setPersonaId] = useState('drill');
  const [foodId, setFoodId] = useState('chicken-raw');
  const [qty, setQty] = useState('250');
  const [unit, setUnit] = useState('g');
  const [ptSpend, setPtSpend] = useState(450);
  const [ramadanMode, setRamadanMode] = useState(false);
  const [barsVisible, setBarsVisible] = useState(true);
  const [telemetryScroll, setTelemetryScroll] = useState(0.95);
  const [smashPhase, setSmashPhase] = useState<'idle' | 'striking' | 'shattering' | 'revealed'>('idle');
  const [displayPrice, setDisplayPrice] = useState(500);

  // Early-Access Waitlist State
  const [wlEmail, setWlEmail] = useState('');
  const [wlName, setWlName] = useState('');
  const [wlSubmitting, setWlSubmitting] = useState(false);
  const [wlStatus, setWlStatus] = useState<string | null>(null);
  const [wlEntries, setWlEntries] = useState<WaitlistEntry[]>([]);
  const [wlCount, setWlCount] = useState(0);
  const [showFounderList, setShowFounderList] = useState(false);

  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const telemetryRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Load current waitlist count & entries from Google Sheets, API, or localStorage fallback
  const loadWaitlist = async () => {
    if (WAITLIST_SHEET_URL) {
      try {
        const resp = await fetch(WAITLIST_SHEET_URL);
        if (resp.ok) {
          const data = await resp.json();
          if (typeof data.count === 'number') setWlCount(data.count);
          return;
        }
      } catch {
        // fall through
      }
    }
    try {
      const resp = await fetch('/v1/waitlist');
      if (resp.ok) {
        const data = await resp.json();
        setWlCount(Number(data.count) || 0);
        setWlEntries(Array.isArray(data.entries) ? data.entries : []);
        return;
      }
    } catch {
      // fall back to localStorage
    }
    try {
      const raw = localStorage.getItem(LOCAL_WAITLIST_KEY);
      const parsed: WaitlistEntry[] = raw ? JSON.parse(raw) : [];
      setWlEntries(parsed);
      setWlCount(parsed.length);
    } catch {
      setWlEntries([]);
      setWlCount(0);
    }
  };

  useEffect(() => {
    loadWaitlist();
  }, []);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrollY(y);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(docH > 0 ? Math.min(100, (y / docH) * 100) : 0);

      if (telemetryRef.current) {
        const r = telemetryRef.current.getBoundingClientRect();
        const prog = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height * 0.4)));
        setTelemetryScroll(prog);
      }

      const mid = window.innerHeight * 0.46;
      chapterRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid - 130) {
          setActiveChapter(idx);
        }
      });
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            if (entry.target === telemetryRef.current) {
              setBarsVisible(true);
            }
          }
        });
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el) => io.observe(el));
    if (telemetryRef.current) io.observe(telemetryRef.current);
    return () => io.disconnect();
  }, []);

  // Scroll-linked 3D hero physics (richer spread, tilt, lift & headline parallax)
  const fanProgress = Math.min(1, Math.max(0, scrollY / 460));
  const heroTextLift = Math.min(48, scrollY * 0.12);
  const heroTextOpacity = Math.max(0.25, 1 - scrollY / 760);
  const leftX = -205 - fanProgress * 135;
  const rightX = 205 + fanProgress * 135;
  const sideRotate = 8 + fanProgress * 11;
  const centerScale = 1 + fanProgress * 0.09;
  const badgeShift = fanProgress * 58;

  // Smooth bounded horizontal glide on scroll (no modulo snap/teleport)
  const railShift1 = -Math.min(520, scrollY * 0.16);
  const railShift2 = -520 + Math.min(520, scrollY * 0.16);

  // Scroll-driven readiness ring stroke
  const ringCircumference = 2 * Math.PI * 52;
  const ringOffset = ringCircumference * (1 - Math.min(0.91, Math.max(0.72, telemetryScroll * 0.96)));

  const activePersona = COACH_PERSONAS.find((p) => p.id === personaId) ?? COACH_PERSONAS[0];
  const activeFood = DEMO_FOODS.find((f) => f.id === foodId) ?? DEMO_FOODS[0];

  const liveMacros = useMemo(() => {
    const num = Math.max(0, Number(qty) || 0);
    const grams = Math.round(UNIT_GRAMS[unit].toG(num, activeFood.servingG));
    const factor = grams / 100;
    return {
      grams,
      kcal: Math.round(activeFood.kcal100 * factor),
      p: Number((activeFood.p100 * factor).toFixed(1)),
      c: Number((activeFood.c100 * factor).toFixed(1)),
      f: Number((activeFood.f100 * factor).toFixed(1)),
    };
  }, [activeFood, qty, unit]);

  const annualSavings = Math.max(0, ptSpend * 12 - 119);
  const currentChap = CHAPTERS[activeChapter];

  const handleSmashWallet = () => {
    if (smashPhase !== 'idle') return;
    setSmashPhase('striking');
    window.setTimeout(() => {
      setSmashPhase('shattering');
    }, 340);
    window.setTimeout(() => {
      setSmashPhase('revealed');
      // Smooth 60fps price drop counter from $500 -> $9.99
      const start = performance.now();
      const duration = 650;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = 500 - (500 - 9.99) * eased;
        setDisplayPrice(Number(current.toFixed(2)));
        if (t < 1) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    }, 880);
  };

  const handleResetWallet = () => {
    setSmashPhase('idle');
    setDisplayPrice(500);
  };

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = wlEmail.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      setWlStatus('Please enter a valid email address.');
      return;
    }
    const alreadyLocal = wlEntries.some((x) => x.email.toLowerCase() === cleaned);
    if (alreadyLocal && !WAITLIST_SHEET_URL && !IS_LOCAL_DEV) {
      setWlStatus("You're already on the early-access list — we'll email you the moment Spottr launches!");
      return;
    }

    setWlSubmitting(true);
    setWlStatus(null);
    try {
      if (WAITLIST_SHEET_URL) {
        const resp = await fetch(WAITLIST_SHEET_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            email: cleaned,
            name: wlName.trim(),
            source: 'landing_page',
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok === false) {
            setWlStatus(data.error || 'Please enter a valid email address.');
            return;
          }
          if (typeof data.count === 'number') setWlCount(data.count);
          setWlStatus(
            data.alreadyJoined
              ? "You're already on the early-access list — we'll email you the moment Spottr launches!"
              : "You're in! We'll notify you first when Spottr launches.",
          );
          setWlEmail('');
          setWlName('');
          return;
        }
      }

      if (IS_LOCAL_DEV) {
        const resp = await fetch('/v1/waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: cleaned,
            name: wlName.trim() || undefined,
            source: 'landing_page',
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          setWlStatus(
            data.alreadyJoined
              ? "You're already on the early-access list — we'll email you the moment Spottr launches!"
              : "You're in! We'll notify you first when Spottr launches.",
          );
          setWlEmail('');
          setWlName('');
          await loadWaitlist();
          return;
        }
      }

      // Fallback local persistence only if Google Sheet endpoint is unreachable
      const entry: WaitlistEntry = {
        id: `wl-${Date.now()}`,
        email: cleaned,
        name: wlName.trim() || null,
        goal: null,
        createdAt: new Date().toISOString(),
      };
      const updated = [entry, ...wlEntries];
      setWlEntries(updated);
      setWlCount(updated.length);
      try {
        localStorage.setItem(LOCAL_WAITLIST_KEY, JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
      setWlStatus("You're in! We'll notify you first when Spottr launches.");
      setWlEmail('');
      setWlName('');
      return;
    } catch {
      // fallback to localStorage if network unavailable
    } finally {
      setWlSubmitting(false);
    }

    // Local fallback persistence
    const existing = wlEntries.find((x) => x.email.toLowerCase() === cleaned);
    if (existing) {
      setWlStatus("You're already on the early-access list — we'll notify you at launch!");
    } else {
      const entry: WaitlistEntry = {
        id: `wl-${Date.now()}`,
        email: cleaned,
        name: wlName.trim() || null,
        goal: null,
        createdAt: new Date().toISOString(),
      };
      const updated = [entry, ...wlEntries];
      setWlEntries(updated);
      setWlCount(updated.length);
      try {
        localStorage.setItem(LOCAL_WAITLIST_KEY, JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
      setWlStatus("You're in! We'll notify you first when Spottr launches.");
      setWlEmail('');
      setWlName('');
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Email', 'Name', 'Signed Up At'],
      ...wlEntries.map((e) => [e.email, e.name || '', e.createdAt]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spottr-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Top Scroll Progress Indicator */}
      <div className="scroll-progress" style={{ width: `${scrollPct}%` }} />

      {/* Floating Glass Pill Navbar */}
      <header className="nav-wrap">
        <nav className={`nav-pill ${scrollY > 60 ? 'compact' : ''}`}>
          <a href="#top" className="brand">
            <svg viewBox="0 0 120 120" width="30" height="30" style={{ borderRadius: 8, flexShrink: 0 }} aria-label="Spottr Logo">
              <defs>
                <linearGradient id="wb-bg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#131A2C" />
                  <stop offset="100%" stopColor="#06080D" />
                </linearGradient>
                <linearGradient id="wb-blue" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#2563EB" />
                </linearGradient>
              </defs>
              <rect width="120" height="120" fill="url(#wb-bg)" />
              <path d="M88 26 C64 20 34 26 28 45 C24 58 36 65 56 67 C43 60 40 53 44 47 C50 38 70 38 84 41 Z" fill="#FFFFFF" />
              <path d="M32 94 C56 100 86 94 92 75 C96 62 84 55 64 53 C77 60 80 67 76 73 C70 82 50 82 36 79 Z" fill="url(#wb-blue)" />
            </svg>
            <span style={{ fontWeight: 900, letterSpacing: '-0.02em' }}>SPOTTR</span>
          </a>
          <div className="nav-links">
            <a href="#telemetry">Telemetry</a>
            <a href="#story">How It Works</a>
            <a href="#playground">Try Live</a>
            <a href="#ramadan">Ramadan</a>
            <a href="#pricing">Est. Pricing</a>
            <a href="#waitlist">Waitlist</a>
          </div>
          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title="Switch Light / Dark Mode"
              aria-label="Switch theme"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <a href="#waitlist" className="btn btn-accent btn-sm">
              Join Waitlist <BellRing size={13} />
            </a>
          </div>
        </nav>
      </header>

      {/* HERO SECTION — HYBRID A (Crisp Editorial) + B (3-Phone 3D Scroll Fan) */}
      <section id="top" className="hero container">
        <div
          style={{
            transform: `translateY(-${heroTextLift}px)`,
            opacity: heroTextOpacity,
            transition: 'transform 0.1s ease-out',
          }}
        >
          <h1>
            Fire Your <span className="accent-word">$500/mo</span> Trainer.
            <br />
            Meet Your <span className="cobalt-word">24/7 AI</span> Coach.
          </h1>
          <form className="hero-waitlist-form" onSubmit={handleJoinWaitlist}>
            <div className="hero-waitlist-pill">
              <input
                type="email"
                required
                value={wlEmail}
                onChange={(e) => setWlEmail(e.target.value)}
                placeholder="Enter your email for early access..."
                aria-label="Email address for waitlist"
                className="hero-waitlist-input"
              />
              <button type="submit" className="btn btn-accent hero-waitlist-btn" disabled={wlSubmitting}>
                {wlSubmitting ? 'Joining...' : 'Join Waitlist'} <BellRing size={15} />
              </button>
            </div>
            {wlStatus && <div className="hero-waitlist-status">{wlStatus}</div>}
            <div className="hero-waitlist-meta">
              <span>
                <strong style={{ color: 'var(--text)' }}>
                  {wlCount > 0 ? `${wlCount} early athlete${wlCount === 1 ? '' : 's'} joined` : 'Be among the first'}
                </strong>{' '}
                · Free waitlist · No spam
              </span>
              <span className="hero-meta-dot">·</span>
              <a href="#playground" className="hero-sandbox-link">
                Try live sandbox <ArrowRight size={13} />
              </a>
            </div>
          </form>
          <p className="hero-sub">
            A 24/7 named AI coach, exact gram and barcode nutrition, complete 5-phase workouts, and earned cheat-meal
            rewards in one app. Zero human trainer fees.
          </p>
        </div>

        {/* Scroll-Reactive 3-Phone 3D Telemetry Fan */}
        <div className="fan-stage">
          <div
            className="float-badge"
            style={{ top: 20, left: 16, transform: `translate(${-badgeShift * 0.4}px, ${-badgeShift}px)` }}
          >
            <Barcode size={16} color="#2563EB" />
            <span>Live Camera Barcode Scanner</span>
          </div>
          <div
            className="float-badge"
            style={{ top: 28, right: 16, transform: `translate(${badgeShift * 0.4}px, ${badgeShift * 0.7}px)` }}
          >
            <Flame size={16} color="#E84C22" />
            <span>+250 kcal Refeed Earned</span>
          </div>
          <div
            className="float-badge"
            style={{ bottom: 20, left: 42, transform: `translate(${-badgeShift * 0.3}px, ${badgeShift * 0.5}px)` }}
          >
            <Scale size={16} color="#059669" />
            <span>Exact: 1.5 cups · 360g</span>
          </div>

          {/* Left Phone */}
          <div
            className="fan-phone light-card"
            style={{
              zIndex: 2,
              transform: `translateX(${leftX}px) translateY(${18 + fanProgress * 14}px) rotateZ(-${sideRotate}deg) rotateY(16deg)`,
            }}
          >
            <div className="phone-notch" />
            <span style={{ fontSize: 10, fontWeight: 900, color: '#E84C22', letterSpacing: '0.08em' }}>
              BARCODE + EXACT GRAMS
            </span>
            <div style={{ fontSize: 17, fontWeight: 900, lineHeight: 1.15 }}>Chicken Breast — Raw</div>
            <div
              className="tabular"
              style={{ background: '#F3F4F6', borderRadius: 14, padding: 12, fontWeight: 900, fontSize: 15 }}
            >
              250 g · 300 kcal
              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 2 }}>
                Supports g · kg · lb · cups · tbsp
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: 8, borderRadius: 10, textAlign: 'center' }}>
                <div style={{ fontSize: 14, fontWeight: 900 }}>56.3g</div>
                <div style={{ fontSize: 9, fontWeight: 800 }}>PRO</div>
              </div>
              <div style={{ background: '#DBEAFE', color: '#1D4ED8', padding: 8, borderRadius: 10, textAlign: 'center' }}>
                <div style={{ fontSize: 14, fontWeight: 900 }}>0g</div>
                <div style={{ fontSize: 9, fontWeight: 800 }}>CARB</div>
              </div>
              <div style={{ background: '#FEF3C7', color: '#B45309', padding: 8, borderRadius: 10, textAlign: 'center' }}>
                <div style={{ fontSize: 14, fontWeight: 900 }}>6.5g</div>
                <div style={{ fontSize: 9, fontWeight: 800 }}>FAT</div>
              </div>
            </div>
            <div
              style={{
                marginTop: 'auto',
                background: '#111827',
                color: '#FFFFFF',
                borderRadius: 12,
                padding: '11px 12px',
                fontSize: 12,
                fontWeight: 800,
                textAlign: 'center',
              }}
            >
              Add 300 kcal to Lunch ✓
            </div>
          </div>

          {/* Center Phone */}
          <div
            className="fan-phone obsidian-card"
            style={{
              zIndex: 5,
              transform: `scale(${centerScale}) translateY(${-fanProgress * 26}px)`,
            }}
          >
            <div className="phone-notch" style={{ background: 'rgba(148,163,184,0.28)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 10, fontWeight: 900, color: '#60A5FA', letterSpacing: '0.08em' }}>
                COACH MARCUS · 24/7 AI
              </span>
              <span
                style={{
                  background: '#059669',
                  color: '#FFF',
                  fontSize: 9.5,
                  fontWeight: 900,
                  padding: '3px 7px',
                  borderRadius: 99,
                }}
              >
                91 READY
              </span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 900 }}>Daily Precision Target</div>
            <div
              style={{
                width: 132,
                height: 132,
                borderRadius: '50%',
                border: '10px solid #2563EB',
                margin: '4px auto',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="tabular" style={{ fontSize: 28, fontWeight: 900 }}>
                2,640
              </span>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#93C5FD' }}>KCAL TARGET</span>
            </div>
            <div
              style={{
                background: '#1E293B',
                borderRadius: 14,
                padding: 11,
                fontSize: 11.5,
                lineHeight: 1.4,
                color: '#E2E8F0',
              }}
            >
              "Hit 85kg × 6 on Bench today and your Weekend Cheat Meal Pass unlocks immediately."
            </div>
            <div
              style={{
                marginTop: 'auto',
                background: '#2563EB',
                color: '#FFFFFF',
                borderRadius: 12,
                padding: '11px 12px',
                fontSize: 12,
                fontWeight: 800,
                textAlign: 'center',
              }}
            >
              Start 5-Phase Upper Power →
            </div>
          </div>

          {/* Right Phone */}
          <div
            className="fan-phone slate-card"
            style={{
              zIndex: 2,
              transform: `translateX(${rightX}px) translateY(${18 + fanProgress * 14}px) rotateZ(${sideRotate}deg) rotateY(-16deg)`,
            }}
          >
            <div className="phone-notch" style={{ background: 'rgba(148,163,184,0.28)' }} />
            <span style={{ fontSize: 10, fontWeight: 900, color: '#FBBF24', letterSpacing: '0.08em' }}>
              EARN-IT REWARD VAULT
            </span>
            <div style={{ fontSize: 17, fontWeight: 900 }}>Weekend Cheat Pass</div>
            <div
              style={{
                background: 'rgba(217, 119, 6, 0.16)',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                borderRadius: 14,
                padding: 12,
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 900, color: '#FBBF24' }}>4 / 4</div>
              <div style={{ fontSize: 11, color: '#E2E8F0', marginTop: 2 }}>Weekly Workouts Crushed</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 4 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#94A3B8' }}>WEEKLY MUSCLE ACTIVATION</div>
              {MUSCLES.slice(0, 3).map((m) => (
                <div key={m.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700, marginBottom: 3 }}>
                    <span>{m.name}</span>
                    <span>{m.pct}%</span>
                  </div>
                  <div style={{ height: 6, background: '#26324A', borderRadius: 99 }}>
                    <div style={{ width: `${m.pct}%`, height: '100%', background: m.color, borderRadius: 99 }} />
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: 'auto',
                background: '#D97706',
                color: '#FFFFFF',
                borderRadius: 12,
                padding: '10px 12px',
                fontSize: 11.5,
                fontWeight: 900,
                textAlign: 'center',
              }}
            >
              CLAIM +600 KCAL PASS
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL-VELOCITY KINETIC FEATURE RAIL (Moves left & right directly as you scroll!) */}
      <section className="kinetic-rail-section">
        <div className="kinetic-track" style={{ transform: `translate3d(${railShift1}px, 0, 0)`, marginBottom: 16 }}>
          {[...KINETIC_ROW_1, ...KINETIC_ROW_1].map((c, idx) => (
            <div key={`r1-${idx}`} className="kinetic-card">
              <div style={{ fontSize: 10, fontWeight: 900, color: c.color, letterSpacing: '0.1em' }}>{c.tag}</div>
              <div style={{ fontSize: 16, fontWeight: 900, margin: '6px 0 4px' }}>{c.title}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.45 }}>{c.desc}</div>
            </div>
          ))}
        </div>
        <div className="kinetic-track" style={{ transform: `translate3d(${railShift2}px, 0, 0)` }}>
          {[...KINETIC_ROW_2, ...KINETIC_ROW_2].map((c, idx) => (
            <div key={`r2-${idx}`} className="kinetic-card">
              <div style={{ fontSize: 10, fontWeight: 900, color: c.color, letterSpacing: '0.1em' }}>{c.tag}</div>
              <div style={{ fontSize: 16, fontWeight: 900, margin: '6px 0 4px' }}>{c.title}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.45 }}>{c.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* OBSIDIAN TELEMETRY BAND (Scroll-Driven Ring + Animated Muscle Bars) */}
      <section id="telemetry" ref={telemetryRef} className="obsidian-section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 28 }}>
            <div className="reveal-left" style={{ maxWidth: 640 }}>
              <h2 className="section-title">Precision that beats guesswork.</h2>
              <p className="section-sub">
                Every calorie, gram, progressive overload jump, and readiness score is computed by deterministic sports
                science engines while your AI coach handles daily accountability.
              </p>
            </div>

            {/* Scroll-Driven Animated SVG Readiness Ring */}
            <div
              className="reveal-right"
              style={{
                background: 'var(--obsidian-card)',
                border: '1px solid var(--obsidian-border)',
                borderRadius: 24,
                padding: '20px 26px',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
              }}
            >
              <svg width="124" height="124" viewBox="0 0 124 124">
                <circle cx="62" cy="62" r="52" fill="none" stroke="#24324E" strokeWidth="10" />
                <circle
                  cx="62"
                  cy="62"
                  r="52"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 62 62)"
                  style={{ transition: 'stroke-dashoffset 0.12s ease-out' }}
                />
                <text x="62" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="900">
                  {Math.round(Math.min(91, Math.max(72, telemetryScroll * 96)))}
                </text>
                <text x="62" y="75" textAnchor="middle" fill="#93C5FD" fontSize="9.5" fontWeight="800">
                  READINESS
                </text>
              </svg>
              <div>
                <div style={{ fontSize: 11, fontWeight: 900, color: '#34D399' }}>SCROLL-LINKED TELEMETRY</div>
                <div style={{ fontSize: 18, fontWeight: 900, marginTop: 4 }}>Live Readiness Engine</div>
                <div style={{ fontSize: 12.5, color: '#94A3B8', marginTop: 4, maxWidth: 190 }}>
                  Auto-scales sets &amp; volume from sleep, HRV &amp; soreness.
                </div>
              </div>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card reveal delay-1">
              <div className="stat-value tabular" style={{ color: '#60A5FA' }}>24/7</div>
              <div className="stat-label">Always-on AI Coach in your pocket</div>
            </div>
            <div className="stat-card reveal delay-2">
              <div className="stat-value tabular" style={{ color: '#E84C22' }}>$0</div>
              <div className="stat-label">Human personal trainer fees required</div>
            </div>
            <div className="stat-card reveal delay-3">
              <div className="stat-value tabular" style={{ color: '#10B981' }}>70+</div>
              <div className="stat-label">Verified raw/cooked food variants + global barcodes</div>
            </div>
            <div className="stat-card reveal delay-4">
              <div className="stat-value tabular" style={{ color: '#F59E0B' }}>5-Phase</div>
              <div className="stat-label">Warm-Up · Lifts · Mobility · Cardio · Cool-Down</div>
            </div>
          </div>

          {/* Animated Scroll-Triggered Muscle Activation Card */}
          <div
            className="reveal"
            style={{
              marginTop: 32,
              background: 'var(--obsidian-card)',
              border: '1px solid var(--obsidian-border)',
              borderRadius: 24,
              padding: 28,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 900, color: '#60A5FA', letterSpacing: '0.1em' }}>
                  LIVE TELEMETRY PREVIEW
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4 }}>Weekly Muscle Activation Heatmap</div>
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: '#94A3B8' }}>
                Auto-balanced by Spottr Progression Engine
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 20 }}>
              {MUSCLES.map((m) => (
                <div key={m.name} className="muscle-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 13.5, fontWeight: 800 }}>{m.name}</span>
                    <span
                      className="tabular"
                      style={{
                        background: m.color,
                        color: '#FFF',
                        fontSize: 11,
                        fontWeight: 900,
                        padding: '2px 8px',
                        borderRadius: 99,
                      }}
                    >
                      {m.pct}% · {m.sets}
                    </span>
                  </div>
                  <div className="muscle-track">
                    <div
                      className="muscle-fill"
                      style={{ width: barsVisible ? `${m.pct}%` : '4%', background: m.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STICKY SCROLLYTELLING SECTION */}
      <section id="story" className="story-section container">
        <div className="reveal">
          <h2 className="section-title">From signup chat to daily PRs.</h2>
          <p className="section-sub">
            Scroll down or click any chapter to see how Spottr guides your training, nutrition, and recovery day from
            start to finish.
          </p>
        </div>

        <div className="story-grid">
          <div className="chapters-col">
            {CHAPTERS.map((chap, idx) => (
              <div
                key={chap.num}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                className={`chapter-card ${activeChapter === idx ? 'active' : ''}`}
                onClick={() => setActiveChapter(idx)}
              >
                <div className="chapter-num" style={{ color: chap.color }}>
                  {chap.num}
                </div>
                <h3>{chap.title}</h3>
                <p>{chap.desc}</p>
              </div>
            ))}
          </div>

          <div
            className="sticky-preview"
            style={{
              borderColor: currentChap.color,
              transform: `perspective(1200px) rotateY(${activeChapter % 2 === 0 ? '-2deg' : '2deg'})`,
              transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <span
                  style={{
                    background: currentChap.color,
                    color: '#FFFFFF',
                    fontSize: 11,
                    fontWeight: 900,
                    padding: '5px 11px',
                    borderRadius: 999,
                  }}
                >
                  {currentChap.badge}
                </span>
                <span className="tabular" style={{ fontSize: 12, fontWeight: 800, color: '#94A3B8' }}>
                  0{activeChapter + 1} / 04
                </span>
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, marginBottom: 8 }}>{currentChap.previewTitle}</div>
              <div style={{ fontSize: 13.5, color: '#94A3B8', marginBottom: 22 }}>{currentChap.metric}</div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {currentChap.previewLines.map((line) => (
                  <div
                    key={line}
                    style={{
                      background: 'var(--obsidian-card)',
                      border: '1px solid var(--obsidian-border)',
                      borderRadius: 14,
                      padding: '13px 15px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      fontSize: 13.5,
                      fontWeight: 700,
                    }}
                  >
                    <Check size={16} color={currentChap.color} style={{ flexShrink: 0 }} />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 700 }}>
                Approval-gated AI · Safety guardrails always active
              </span>
              <a href="#waitlist" className="btn btn-accent btn-sm">
                Get Early Access →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE LIVE PLAYGROUND */}
      <section id="playground" className="playground-section">
        <div className="container">
          <div className="reveal">
            <h2 className="section-title">Test-drive Spottr right here.</h2>
            <p className="section-sub">
              Switch your AI coach personality, calculate exact food macros in any unit, or estimate annual savings over
              a monthly personal trainer.
            </p>
          </div>

          <div className="tab-strip">
            <button
              type="button"
              className={`tab-btn ${playTab === 'coach' ? 'active' : ''}`}
              onClick={() => setPlayTab('coach')}
            >
              <Brain size={15} /> AI Coach Personalities
            </button>
            <button
              type="button"
              className={`tab-btn ${playTab === 'nutrition' ? 'active' : ''}`}
              onClick={() => setPlayTab('nutrition')}
            >
              <Utensils size={15} /> Exact Food &amp; Unit Engine
            </button>
            <button
              type="button"
              className={`tab-btn ${playTab === 'savings' ? 'active' : ''}`}
              onClick={() => setPlayTab('savings')}
            >
              <Trophy size={15} /> PT Cost Savings Calculator
            </button>
          </div>

          <div className="playground-card reveal">
            {playTab === 'coach' && (
              <div className="playground-grid">
                <div>
                  <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--accent)', marginBottom: 8 }}>
                    CUSTOMIZABLE COACH IDENTITY
                  </div>
                  <h3 style={{ fontSize: 26, fontWeight: 900, marginBottom: 12 }}>
                    Pick the exact coaching voice that pushes YOU.
                  </h3>
                  <p style={{ fontSize: 14.5, color: 'var(--text-muted)', lineHeight: 1.55, marginBottom: 20 }}>
                    Name your AI coach, choose their avatar, and switch personalities anytime inside Settings — from
                    no-excuses Drill Sergeant to evidence-first Sports Scientist.
                  </p>
                  <div className="chip-row">
                    {COACH_PERSONAS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`chip ${personaId === p.id ? 'active' : ''}`}
                        onClick={() => setPersonaId(p.id)}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  style={{
                    background: 'var(--obsidian)',
                    color: '#F8FAFC',
                    borderRadius: 22,
                    padding: 24,
                    border: `2px solid ${activePersona.color}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                    <div style={{ fontWeight: 900, fontSize: 16 }}>Coach Marcus · {activePersona.name}</div>
                    <span
                      style={{
                        background: activePersona.color,
                        color: '#FFF',
                        fontSize: 10.5,
                        fontWeight: 900,
                        padding: '4px 10px',
                        borderRadius: 99,
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      {activePersona.badge}
                    </span>
                  </div>
                  <p style={{ fontSize: 15.5, lineHeight: 1.55, color: '#E2E8F0', marginBottom: 16 }}>
                    {activePersona.quote}
                  </p>
                  <div style={{ fontSize: 12, color: '#94A3B8', fontWeight: 700 }}>
                    Mode: {activePersona.tag} · Available 24/7 anywhere
                  </div>
                </div>
              </div>
            )}

            {playTab === 'nutrition' && (
              <div className="playground-grid">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--cobalt)', marginBottom: 8 }}>
                      EXACT PORTION &amp; PREPARATION ENGINE
                    </div>
                    <h3 style={{ fontSize: 25, fontWeight: 900 }}>Log exact grams, lbs, cups, or tablespoons.</h3>
                  </div>
                  <div className="chip-row">
                    {DEMO_FOODS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`chip ${foodId === f.id ? 'active' : ''}`}
                        onClick={() => setFoodId(f.id)}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10 }}>
                    <input
                      className="field-input tabular"
                      type="number"
                      min="0"
                      step="any"
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                      aria-label="Food quantity"
                    />
                    <select
                      className="field-input"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      aria-label="Food unit"
                    >
                      {Object.entries(UNIT_GRAMS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div
                  style={{
                    background: 'var(--obsidian)',
                    color: '#F8FAFC',
                    borderRadius: 22,
                    padding: 24,
                    border: '1px solid var(--obsidian-border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontWeight: 900, fontSize: 16 }}>{activeFood.name}</span>
                    <span className="tabular" style={{ fontSize: 12.5, fontWeight: 800, color: '#60A5FA' }}>
                      = {liveMacros.grams}g
                    </span>
                  </div>
                  <div className="tabular" style={{ fontSize: 44, fontWeight: 900, color: '#FFFFFF', marginBottom: 14 }}>
                    {liveMacros.kcal} <span style={{ fontSize: 16, color: '#94A3B8' }}>kcal</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                    <div style={{ background: '#1E293B', borderRadius: 12, padding: 12, textAlign: 'center' }}>
                      <div className="tabular" style={{ fontSize: 20, fontWeight: 900, color: '#E84C22' }}>
                        {liveMacros.p}g
                      </div>
                      <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 800 }}>Protein</div>
                    </div>
                    <div style={{ background: '#1E293B', borderRadius: 12, padding: 12, textAlign: 'center' }}>
                      <div className="tabular" style={{ fontSize: 20, fontWeight: 900, color: '#3B82F6' }}>
                        {liveMacros.c}g
                      </div>
                      <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 800 }}>Carbs</div>
                    </div>
                    <div style={{ background: '#1E293B', borderRadius: 12, padding: 12, textAlign: 'center' }}>
                      <div className="tabular" style={{ fontSize: 20, fontWeight: 900, color: '#F59E0B' }}>
                        {liveMacros.f}g
                      </div>
                      <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 800 }}>Fat</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {playTab === 'savings' && (
              <div className="playground-grid">
                <div>
                  <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--emerald)', marginBottom: 8 }}>
                    WHY 100% AI WINS
                  </div>
                  <h3 style={{ fontSize: 26, fontWeight: 900, marginBottom: 12 }}>
                    Stop paying thousands for 3 hours a week.
                  </h3>
                  <p style={{ fontSize: 14.5, color: 'var(--text-muted)', lineHeight: 1.55, marginBottom: 20 }}>
                    Slide your current monthly personal trainer cost to see how much you save every year with Spottr
                    coaching you 24/7.
                  </p>
                  <label style={{ display: 'block', fontSize: 13.5, fontWeight: 800, marginBottom: 10 }}>
                    Typical Human PT Cost:{' '}
                    <span className="tabular" style={{ color: 'var(--accent)' }}>
                      ${ptSpend} / month
                    </span>
                  </label>
                  <input
                    type="range"
                    min={150}
                    max={1000}
                    step={25}
                    value={ptSpend}
                    onChange={(e) => setPtSpend(Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#E84C22', cursor: 'pointer' }}
                  />
                </div>
                <div
                  style={{
                    background: 'var(--obsidian)',
                    color: '#F8FAFC',
                    borderRadius: 22,
                    padding: 26,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 900, color: '#34D399', letterSpacing: '0.1em' }}>
                    ESTIMATED ANNUAL SAVINGS
                  </div>
                  <div className="tabular" style={{ fontSize: 52, fontWeight: 900, margin: '8px 0', color: '#FFFFFF' }}>
                    ${annualSavings.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 13.5, color: '#94A3B8' }}>
                    While getting 24/7 AI workouts, exact nutrition, barcode scanning &amp; recovery guidance anywhere.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* GCC / UAE-FIRST + INTERACTIVE RAMADAN MODE */}
      <section id="ramadan" className="container" style={{ padding: '88px 24px 64px' }}>
        <div
          className="reveal"
          style={{
            background: ramadanMode ? '#0F172A' : 'var(--bg-elevated)',
            color: ramadanMode ? '#F8FAFC' : 'var(--text)',
            border: '1px solid var(--border)',
            borderRadius: 18,
            padding: '32px 28px',
            transition: 'background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2 className="section-title" style={{ marginBottom: 8 }}>
                1-tap Halal &amp; Ramadan adaptation.
              </h2>
              <p style={{ fontSize: 15, color: ramadanMode ? '#CBD5E1' : 'var(--text-muted)', maxWidth: 600 }}>
                Flip the live switch to see how Spottr shifts your entire meal schedule, hydration timing, and training
                volume automatically during Ramadan.
              </p>
            </div>
            <button
              type="button"
              className={`btn ${ramadanMode ? 'btn-accent' : 'btn-cobalt'}`}
              onClick={() => setRamadanMode((r) => !r)}
            >
              <Moon size={16} /> Ramadan Mode: {ramadanMode ? 'ON' : 'OFF'}
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              marginTop: 28,
            }}
          >
            {(ramadanMode
              ? [
                  { t: 'Suhoor (04:15 AM)', d: 'Slow-digesting Oats + Greek Yogurt + 40g Protein + Electrolytes' },
                  { t: 'Iftar (06:35 PM)', d: '3 Medjool Dates + Water + Grilled Chicken Machboos (Balanced)' },
                  { t: 'Training Window (09:00 PM)', d: 'Post-Taraweeh Strength · Volume smart-scaled -15% Week 1' },
                  { t: 'Pre-Sleep Fuel (11:30 PM)', d: 'Casein / Labneh + Honey + Magnesium Glycinate' },
                ]
              : [
                  { t: 'Breakfast (08:00 AM)', d: '3-Egg Shakshuka + Sourdough + Vitamin D3+K2 & Omega-3' },
                  { t: 'Lunch (01:30 PM)', d: 'Grilled Chicken Shawarma Bowl — Exact Weighed Grams' },
                  { t: 'Training Window (06:00 PM)', d: 'Full 5-Phase Upper Power + 5g Creatine Monohydrate' },
                  { t: 'Dinner (08:30 PM)', d: 'Grilled Salmon + Basmati Rice + Steamed Broccoli' },
                ]
            ).map((slot) => (
              <div
                key={slot.t}
                style={{
                  background: ramadanMode ? '#1E293B' : 'var(--bg-subtle)',
                  borderRadius: 18,
                  padding: 18,
                  border: ramadanMode ? '1px solid #334155' : '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 900, color: ramadanMode ? '#FBBF24' : 'var(--cobalt)' }}>
                  {slot.t}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 6, lineHeight: 1.45 }}>{slot.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ESTIMATED PRICING VS HUMAN PT (Clearly labeled illustrative/not final) */}
      <section id="pricing" className="container" style={{ padding: '24px 24px 72px' }}>
        <div className="reveal" style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto' }}>
          <h2 className="section-title">A fraction of a human personal trainer.</h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>
            Typical personal trainers charge <strong>$400–$600/month</strong> for a few hours a week. Below is our{' '}
            <strong>estimated launch pricing (not final)</strong> so you can see how affordable 24/7 AI coaching will
            be.
          </p>
        </div>

        {/* Interactive Click-to-Smash PT Wallet Comparison (Never uses .reveal so state changes never hide it) */}
        <div className={`smash-stage ${smashPhase === 'shattering' ? 'shaking' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            <span style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: '0.1em', color: '#60A5FA', textTransform: 'uppercase' }}>
              Interactive Comparison · Click Wallet To Smash
            </span>
            {smashPhase === 'revealed' && (
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: '#1E293B', color: '#E2E8F0', border: '1px solid #334155' }}
                onClick={handleResetWallet}
              >
                Smash Again ↻
              </button>
            )}
          </div>

          {smashPhase !== 'revealed' ? (
            <div style={{ textAlign: 'center', position: 'relative', padding: '14px 0 6px' }}>
              <div
                className="wallet-arena"
                onClick={handleSmashWallet}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleSmashWallet()}
              >
                {/* Swinging 20kg Spottr Barbell Mallet */}
                {(smashPhase === 'idle' || smashPhase === 'striking') && (
                  <div className={`hammer-arm ${smashPhase === 'striking' ? 'smashing' : ''}`}>
                    <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
                      <rect x="48" y="42" width="10" height="40" rx="5" transform="rotate(-35 48 42)" fill="#94A3B8" />
                      <rect x="14" y="10" width="48" height="28" rx="9" transform="rotate(-35 14 10)" fill="#E84C22" stroke="#FFFFFF" strokeWidth="3" />
                      <text x="33" y="30" fill="#FFFFFF" fontSize="11" fontWeight="900" transform="rotate(-35 33 30)">20KG</text>
                    </svg>
                  </div>
                )}

                {/* Phase 0 & 1: Intact Bulging Leather Wallet */}
                {(smashPhase === 'idle' || smashPhase === 'striking') && (
                  <div className={`wallet-whole ${smashPhase === 'striking' ? 'squashing' : ''}`}>
                    {/* Green $100 Bills Sticking Out Top */}
                    <div
                      style={{
                        position: 'absolute',
                        top: -12,
                        left: 28,
                        width: 110,
                        height: 36,
                        background: '#059669',
                        border: '2px solid #34D399',
                        borderRadius: 8,
                        transform: 'rotate(-7deg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 12,
                        fontWeight: 900,
                        color: '#ECFDF5',
                      }}
                    >
                      $100 BILLS
                    </div>
                    <div
                      style={{
                        position: 'absolute',
                        top: -14,
                        right: 26,
                        width: 110,
                        height: 36,
                        background: '#047857',
                        border: '2px solid #34D399',
                        borderRadius: 8,
                        transform: 'rotate(8deg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 12,
                        fontWeight: 900,
                        color: '#ECFDF5',
                      }}
                    >
                      $500 / MO
                    </div>

                    {/* Leather Wallet Body */}
                    <div
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        marginTop: 12,
                        background: 'linear-gradient(145deg, #3B261E, #1F1513)',
                        border: '2.5px solid #E84C22',
                        borderRadius: 22,
                        padding: '20px 22px',
                        boxShadow: '0 22px 46px rgba(232,76,34,0.28)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 10.5, fontWeight: 900, color: '#FCA5A5', letterSpacing: '0.08em' }}>
                          HUMAN PT WALLET
                        </span>
                        <span style={{ background: '#E84C22', color: '#FFF', fontSize: 10, fontWeight: 900, padding: '2px 8px', borderRadius: 99 }}>
                          OVERPRICED
                        </span>
                      </div>
                      <div className="tabular" style={{ fontSize: 44, fontWeight: 900, color: '#FFFFFF', lineHeight: 1 }}>
                        $500<span style={{ fontSize: 16, color: '#FCA5A5' }}>/mo</span>
                      </div>
                      <div style={{ fontSize: 12, color: '#CBD5E1', marginTop: 8 }}>
                        $6,000 / year · Only 3 hrs a week
                      </div>
                    </div>
                  </div>
                )}

                {/* Phase 2: Wallet Physically Splits in Half + Shockwave + Flying Bills & Shards */}
                {smashPhase === 'shattering' && (
                  <>
                    <div className="shockwave" />
                    <div className="wallet-half left">
                      <div
                        style={{
                          width: 310,
                          marginTop: 12,
                          background: 'linear-gradient(145deg, #3B261E, #1F1513)',
                          border: '2.5px solid #E84C22',
                          borderRadius: 22,
                          padding: '20px 22px',
                        }}
                      >
                        <div style={{ fontSize: 10.5, fontWeight: 900, color: '#FCA5A5', marginBottom: 8 }}>HUMAN PT WALLET</div>
                        <div className="tabular" style={{ fontSize: 44, fontWeight: 900, color: '#FFFFFF', lineHeight: 1 }}>$500/mo</div>
                        <div style={{ fontSize: 12, color: '#CBD5E1', marginTop: 8 }}>$6,000 / year · Only 3 hrs a week</div>
                      </div>
                    </div>
                    <div className="wallet-half right">
                      <div
                        style={{
                          width: 310,
                          marginLeft: -155,
                          marginTop: 12,
                          background: 'linear-gradient(145deg, #3B261E, #1F1513)',
                          border: '2.5px solid #E84C22',
                          borderRadius: 22,
                          padding: '20px 22px',
                        }}
                      >
                        <div style={{ fontSize: 10.5, fontWeight: 900, color: '#FCA5A5', marginBottom: 8 }}>HUMAN PT WALLET</div>
                        <div className="tabular" style={{ fontSize: 44, fontWeight: 900, color: '#FFFFFF', lineHeight: 1 }}>$500/mo</div>
                        <div style={{ fontSize: 12, color: '#CBD5E1', marginTop: 8 }}>$6,000 / year · Only 3 hrs a week</div>
                      </div>
                    </div>
                    <span className="shard fly-1" style={{ background: '#059669', color: '#ECFDF5' }}>$100</span>
                    <span className="shard fly-2" style={{ background: '#E84C22', color: '#FFF' }}>$500/mo</span>
                    <span className="shard fly-3" style={{ background: '#047857', color: '#ECFDF5' }}>$100</span>
                    <span className="shard fly-4" style={{ background: '#EF4444', color: '#FFF' }}>$6,000/yr</span>
                    <span className="shard fly-5" style={{ background: '#D97706', color: '#FFF' }}>PT Fees</span>
                    <span className="shard fly-6" style={{ background: '#334155', color: '#FCA5A5' }}>Late Replies</span>
                    <span className="shard fly-7" style={{ background: '#334155', color: '#FCA5A5' }}>3 hrs/wk only</span>
                    <span className="shard fly-8" style={{ background: '#059669', color: '#ECFDF5' }}>$100</span>
                  </>
                )}
              </div>

              <button
                type="button"
                className="btn btn-accent"
                style={{ marginTop: 22 }}
                onClick={handleSmashWallet}
                disabled={smashPhase !== 'idle'}
              >
                {smashPhase === 'idle' ? 'Click to Smash the $500/mo PT Wallet' : 'Smashing PT Fees...'}
              </button>
            </div>
          ) : (
            <div style={{ position: 'relative', textAlign: 'center', padding: '16px 0 8px' }}>
              <div className="smashed-reveal">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(16,185,129,0.16)', border: '1px solid rgba(16,185,129,0.45)', color: '#34D399', fontSize: 12, fontWeight: 900, padding: '6px 15px', borderRadius: 99, marginBottom: 16 }}>
                  <Check size={14} /> PT WALLET SMASHED · 98% CHEAPER
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 20, flexWrap: 'wrap' }}>
                  <span className="tabular" style={{ fontSize: 28, fontWeight: 800, color: '#64748B', textDecoration: 'line-through' }}>
                    $500/mo
                  </span>
                  <span className="tabular" style={{ fontSize: 58, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em' }}>
                    ~${displayPrice.toFixed(2)}<span style={{ fontSize: 19, color: '#93C5FD' }}>/mo</span>
                  </span>
                </div>
                <div style={{ fontSize: 15.5, fontWeight: 700, color: '#CBD5E1', marginTop: 10 }}>
                  Save <strong style={{ color: '#34D399' }}>$5,880+ every year</strong> with 24/7 AI workouts, exact barcode nutrition &amp; coaching everywhere.
                </div>
                <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 8 }}>
                  *Estimated launch pricing — final pricing TBA when Spottr publishes.
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="pricing-grid reveal">
          <div className="price-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 900, color: 'var(--text-muted)' }}>ATHLEOS FREE TIER</span>
              <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', background: 'var(--bg-subtle)', padding: '3px 9px', borderRadius: 99 }}>
                Estimated · Not Final
              </span>
            </div>
            <div className="tabular" style={{ fontSize: 44, fontWeight: 900 }}>
              $0 <span style={{ fontSize: 15, color: 'var(--text-muted)' }}>/ forever</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, fontWeight: 600 }}>
              {[
                '1-on-1 AI Coach Onboarding Interview',
                '70+ Verified Food Search & Exact Unit Logging',
                'Live Camera Barcode Scanner',
                'Trusted 5-Phase A-to-Z Workout Programs',
                'Supplements & Hydration Tracker',
              ].map((item) => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Check size={16} color="#059669" /> <span>{item}</span>
                </div>
              ))}
            </div>
            <a href="#waitlist" className="btn btn-dark" style={{ marginTop: 'auto' }}>
              Join Early-Access Waitlist
            </a>
          </div>

          <div className="price-card featured">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 900, color: '#60A5FA' }}>ATHLEOS PRO · 24/7 AI COACH</span>
              <span style={{ background: '#E84C22', color: '#FFF', fontSize: 10.5, fontWeight: 900, padding: '4px 10px', borderRadius: 99 }}>
                ESTIMATED · NOT FINAL
              </span>
            </div>
            <div className="tabular" style={{ fontSize: 44, fontWeight: 900 }}>
              ~$9.99 <span style={{ fontSize: 15, color: '#94A3B8' }}>/ mo (vs. $450+ PT)</span>
            </div>
            <div style={{ fontSize: 12, color: '#93C5FD', fontWeight: 700, marginTop: -10 }}>
              Illustrative launch estimate — final pricing will be announced when the app publishes.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, fontWeight: 600, color: '#E2E8F0' }}>
              {[
                'Unlimited 24/7 AI Coach Chat & 6 Custom Personalities',
                'Deterministic Weekly Calorie & Progression Auto-Adaptation',
                'A-to-Z Precision Recipes, Micros & Hidden-Calorie Guardrails',
                'Earn-It Reward Vault (+250 kcal Refeed & Cheat Meal Pass)',
                'Ramadan Mode, Biomechanical Swaps & Recovery Readiness',
              ].map((item) => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Zap size={16} color="#60A5FA" /> <span>{item}</span>
                </div>
              ))}
            </div>
            <a href="#waitlist" className="btn btn-cobalt" style={{ marginTop: 'auto' }}>
              Lock In Early-Access Notification <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* EARLY-ACCESS WAITLIST & EMAIL COLLECTOR */}
      <section id="waitlist" className="container" style={{ paddingBottom: 96 }}>
        <div className="waitlist-card reveal">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ maxWidth: 640 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(37,99,235,0.2)', color: '#93C5FD', padding: '5px 12px', borderRadius: 99, fontSize: 11.5, fontWeight: 900, marginBottom: 12 }}>
                <Mail size={13} /> LAUNCH NOTIFICATION LIST
              </div>
              <h2 className="section-title" style={{ color: '#FFFFFF', marginBottom: 10 }}>
                Be First When Spottr Launches.
              </h2>
              <p style={{ fontSize: 15.5, color: '#CBD5E1', lineHeight: 1.55 }}>
                Drop your email below to get notified the exact moment Spottr goes live on iOS, Android, and Web —
                plus early-access perks for founding athletes.
              </p>
            </div>

            {/* Live Waitlist Counter Badge */}
            <div className="waitlist-counter">
              <div className="tabular waitlist-counter-num">
                {wlCount}
              </div>
              <div className="waitlist-counter-label">
                <Users size={13} /> Waitlist Signups
              </div>
            </div>
          </div>

          <form onSubmit={handleJoinWaitlist} className="waitlist-form">
            <input
              className="waitlist-input"
              type="email"
              required
              placeholder="Enter your email address *"
              value={wlEmail}
              onChange={(e) => setWlEmail(e.target.value)}
              aria-label="Email address"
            />
            <input
              className="waitlist-input"
              type="text"
              placeholder="Name (optional)"
              value={wlName}
              onChange={(e) => setWlName(e.target.value)}
              aria-label="Name"
            />
            <button type="submit" className="btn btn-accent" disabled={wlSubmitting}>
              <BellRing size={15} /> {wlSubmitting ? 'Saving...' : 'Notify Me'}
            </button>
          </form>

          {wlStatus && (
            <div
              style={{
                marginTop: 14,
                background: 'rgba(16,185,129,0.16)',
                border: '1px solid rgba(16,185,129,0.4)',
                color: '#A7F3D0',
                borderRadius: 12,
                padding: '10px 14px',
                fontSize: 13.5,
                fontWeight: 700,
              }}
            >
              {wlStatus}
            </div>
          )}

          {/* Founder Waitlist Viewer & CSV Export */}
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid #26324A', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 600 }}>
              Zero spam. One email when Spottr launches.
            </span>
            {IS_LOCAL_DEV && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ background: '#1E293B', color: '#E2E8F0', border: '1px solid #334155' }}
                  onClick={() => {
                    setShowFounderList((v) => !v);
                    loadWaitlist();
                  }}
                >
                  <Users size={13} /> {showFounderList ? 'Hide' : 'Founder View'} ({wlCount})
                </button>
                {wlCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-sm btn-cobalt"
                    onClick={handleExportCsv}
                  >
                    <Download size={13} /> Export CSV
                  </button>
                )}
              </div>
            )}
          </div>

          {showFounderList && (
            <div
              style={{
                marginTop: 16,
                background: '#0B1120',
                border: '1px solid #26324A',
                borderRadius: 16,
                padding: 16,
                maxHeight: 260,
                overflowY: 'auto',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 900, color: '#60A5FA', marginBottom: 10 }}>
                COLLECTED WAITLIST EMAILS ({wlCount} TOTAL)
              </div>
              {wlEntries.length === 0 ? (
                <div style={{ fontSize: 13, color: '#94A3B8' }}>
                  No emails yet — submit the form above to test collecting your first signup!
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {wlEntries.map((entry) => (
                    <div
                      key={entry.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                        background: '#161F33',
                        borderRadius: 10,
                        padding: '9px 12px',
                        fontSize: 13,
                      }}
                    >
                      <div>
                        <strong style={{ color: '#FFFFFF' }}>{entry.email}</strong>
                        {entry.name && <span style={{ color: '#94A3B8', marginLeft: 8 }}>({entry.name})</span>}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#93C5FD', fontWeight: 700 }}>
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <footer className="footer">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 900, color: 'var(--text)' }}>
            <svg viewBox="0 0 120 120" width="24" height="24" style={{ borderRadius: 6, flexShrink: 0 }} aria-label="Spottr Logo">
              <rect width="120" height="120" fill="#0A0E18" />
              <path d="M88 26 C64 20 34 26 28 45 C24 58 36 65 56 67 C43 60 40 53 44 47 C50 38 70 38 84 41 Z" fill="#FFFFFF" />
              <path d="M32 94 C56 100 86 94 92 75 C96 62 84 55 64 53 C77 60 80 67 76 73 C70 82 50 82 36 79 Z" fill="#3B82F6" />
            </svg>
            SPOTTR — 100% AI Gym, Nutrition &amp; Recovery Coach
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <ShieldCheck size={14} color="var(--emerald)" /> Safety-First Deterministic Engines
            </span>
            <span>UAE / GCC &amp; Global</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
