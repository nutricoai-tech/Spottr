import React, { useState } from 'react';
import { Activity, CheckCircle2, Flame, Gift, Lock, Moon, Play, ShoppingBag, Timer, Trophy, Utensils, WifiOff, Zap } from 'lucide-react';
import { CelebrationModal, MacroRings, MuscleEnergyMap, MuscleTag, ReadinessRing } from '../components/Visuals';
import { CoachAvatar } from '../components/CoachAvatar';
import { apiRequest } from '../services/api';

interface Props {
  dashboard: any;
  offlineMode: boolean;
  pendingSyncCount: number;
  onNavigate: (tab: 'home' | 'train' | 'nutrition' | 'coach' | 'progress') => void;
  onStartWorkout: (shorten30?: boolean) => void;
  onSyncWearable: (band?: 'green' | 'red') => void;
  onRefresh: () => void;
}

export const HomeScreen: React.FC<Props> = ({
  dashboard,
  offlineMode,
  pendingSyncCount,
  onNavigate,
  onStartWorkout,
  onSyncWearable,
  onRefresh,
}) => {
  const [celebration, setCelebration] = useState<{ title: string; subtitle: string; badge: string } | null>(null);
  const [doneQuests, setDoneQuests] = useState<string[]>([]);
  const [claiming, setClaiming] = useState(false);

  const readiness = dashboard?.readiness;
  const targets = dashboard?.targets;
  const consumed = dashboard?.consumed ?? { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  const workout = dashboard?.todaysWorkout;
  const nextMeal = dashboard?.nextMeal;
  const ramadan = Boolean(dashboard?.user?.ramadanModeEnabled);
  const rewards = dashboard?.rewards ?? {
    streakDays: 6,
    xp: 1330,
    level: 6,
    nextLevelXp: 1500,
    weeklySessionsDone: 3,
    weeklySessionsTarget: 4,
    refeedBonusAvailable: true,
    cheatMealUnlocked: false,
    cheatMealClaimed: false,
  };

  const kcalPct = targets ? Math.min(100, Math.round((consumed.kcal / targets.caloriesKcal) * 100)) : 0;
  const proPct = targets ? Math.min(100, Math.round((consumed.proteinG / targets.proteinG) * 100)) : 0;
  const carbPct = targets ? Math.min(100, Math.round((consumed.carbsG / targets.carbsG) * 100)) : 0;
  const hustlePct = Math.min(100, Math.round((rewards.weeklySessionsDone / rewards.weeklySessionsTarget) * 100));
  const xpPct = Math.min(100, Math.round(((rewards.xp % 250) / 250) * 100));

  const claimReward = async (rewardType: 'refeed_250' | 'cheat_meal_pass' | 'daily_quest', questId?: string) => {
    setClaiming(true);
    try {
      const res = await apiRequest<{ message: string; xpEarned: number }>('/v1/rewards/claim', {
        method: 'POST',
        body: JSON.stringify({ rewardType }),
      });
      if (questId) setDoneQuests((prev) => [...prev, questId]);
      setCelebration({
        badge: `+${res.xpEarned} HUSTLE XP`,
        title:
          rewardType === 'cheat_meal_pass'
            ? 'Cheat Meal Pass Unlocked!'
            : rewardType === 'refeed_250'
              ? '+250 kcal Refeed Added!'
              : 'Daily Quest Crushed!',
        subtitle: res.message,
      });
      onRefresh();
    } finally {
      setClaiming(false);
    }
  };

  const dailyQuests = [
    { id: 'q-protein', label: `Hit ${targets?.proteinG ?? 164}g Protein`, xp: '+100 XP', color: 'var(--blue)' },
    { id: 'q-steps', label: 'Crush 8,500+ Steps', xp: '+100 XP', color: '#10B981' },
    { id: 'q-water', label: 'Drink 3.5L Water', xp: '+100 XP', color: '#A855F7' },
  ];

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 16 }}>
      {celebration && <CelebrationModal {...celebration} onClose={() => setCelebration(null)} />}

      {/* High-Energy Streak, Level & XP Strip */}
      <div className="card" style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--lime)', fontWeight: 800, letterSpacing: '0.06em' }}>
              LEVEL {rewards.level} ATHLETE · {rewards.xp.toLocaleString()} XP
            </div>
            <h1 style={{ margin: '2px 0 0', fontSize: 22, fontWeight: 800 }}>
              Let&apos;s work, {dashboard?.profile?.displayName ?? 'Champ'}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span
              className="tabular"
              style={{
                fontSize: 12,
                fontWeight: 800,
                padding: '6px 10px',
                borderRadius: 999,
                background: 'var(--reward-bg)',
                border: '1px solid var(--reward-border)',
                color: 'var(--amber)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Flame size={13} /> {rewards.streakDays}d
            </span>
            {offlineMode || pendingSyncCount > 0 ? (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '5px 8px',
                  borderRadius: 999,
                  background: 'rgba(220,38,38,0.14)',
                  color: 'var(--coral)',
                }}
              >
                <WifiOff size={12} />
              </span>
            ) : null}
          </div>
        </div>
        {/* Clean XP Progress Bar */}
        <div style={{ height: 6, borderRadius: 99, background: 'var(--bg-elevated)', marginTop: 10, overflow: 'hidden' }}>
          <div
            style={{
              width: `${xpPct}%`,
              height: '100%',
              background: 'var(--lime)',
              transition: 'width 0.5s ease',
            }}
          />
        </div>
      </div>

      {/* Ramadan Banner */}
      {ramadan && (
        <div
          className="card-reward"
          style={{
            borderRadius: 16,
            padding: '12px 14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 800, color: 'var(--amber)', fontSize: 13 }}>
            <Moon size={15} /> Ramadan &amp; Fasting Mode Active
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
            Suhoor / Iftar / Post-Taraweeh timing · Week-1 heavy volume auto-scaled -15%.
          </div>
        </div>
      )}

      {/* Alive Coach Push Card */}
      <div className="card card-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CoachAvatar avatar={dashboard?.profile?.coachAvatar} size={38} online />
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--lime)', lineHeight: 1.1 }}>
                {dashboard?.profile?.coachName ?? 'Coach Marcus'}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 700 }}>
                ONLINE NOW · PUSHING YOU TODAY
              </div>
            </div>
          </div>
          <button className="chip active" style={{ padding: '5px 10px', fontSize: 11 }} onClick={() => onNavigate('coach')}>
            Talk →
          </button>
        </div>
        <p style={{ margin: '10px 0 0', fontSize: 14, lineHeight: 1.55, color: 'var(--text-primary)', fontWeight: 600 }}>
          {dashboard?.briefingEn}
        </p>
      </div>

      {/* EARN-IT REWARD VAULT (Cheat Meal Pass + +250 kcal Refeed Bonus) */}
      <div className="card card-reward">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, color: 'var(--amber)', letterSpacing: '0.07em' }}>
            <Gift size={14} /> EARN-IT REWARD VAULT
          </span>
          <span className="tabular" style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-primary)' }}>
            {rewards.weeklySessionsDone} / {rewards.weeklySessionsTarget} Workouts
          </span>
        </div>

        {/* Weekly Hustle Bar */}
        <div style={{ height: 8, borderRadius: 99, background: 'var(--bg-elevated)', marginTop: 10, overflow: 'hidden' }}>
          <div
            style={{
              width: `${hustlePct}%`,
              height: '100%',
              background: 'var(--lime)',
              transition: 'width 0.5s ease',
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, marginTop: 12 }}>
          {/* Gift 1: +250 kcal Refeed Bonus */}
          <div style={{ background: 'var(--bg-surface)', padding: 11, borderRadius: 14, border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--lime)' }}>WORK HARD BONUS</div>
            <div style={{ fontSize: 14, fontWeight: 800, marginTop: 3 }}>+250 kcal Refeed</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>+50g carbs · +12g pro</div>
            <button
              className={rewards.refeedBonusAvailable ? 'btn btn-lime' : 'btn btn-ghost'}
              style={{ width: '100%', padding: '7px 8px', fontSize: 11, marginTop: 9 }}
              disabled={!rewards.refeedBonusAvailable || claiming}
              onClick={() => claimReward('refeed_250')}
            >
              {rewards.refeedBonusAvailable ? 'Claim +250 kcal' : 'Claimed Today ✓'}
            </button>
          </div>

          {/* Gift 2: Weekend Cheat Meal Pass */}
          <div style={{ background: 'var(--bg-surface)', padding: 11, borderRadius: 14, border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--amber)' }}>ZERO-SKIP REWARD</div>
            <div style={{ fontSize: 14, fontWeight: 800, marginTop: 3 }}>Cheat Meal Pass</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>Guilt-free +600 kcal</div>
            {rewards.cheatMealClaimed ? (
              <button className="btn btn-ghost" style={{ width: '100%', padding: '7px 8px', fontSize: 11, marginTop: 9 }} disabled>
                Pass Active ✓
              </button>
            ) : rewards.cheatMealUnlocked ? (
              <button
                className="btn btn-lime"
                style={{ width: '100%', padding: '7px 8px', fontSize: 11, marginTop: 9 }}
                disabled={claiming}
                onClick={() => claimReward('cheat_meal_pass')}
              >
                <Trophy size={12} /> Claim Pass!
              </button>
            ) : (
              <button
                className="btn btn-ghost"
                style={{ width: '100%', padding: '7px 8px', fontSize: 11, marginTop: 9, color: 'var(--amber)' }}
                onClick={() => onStartWorkout(false)}
              >
                <Lock size={11} /> 1 Lift Left → Go!
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Today's Trusted Workout Hero (Option 1 Jet-Black / Option 3 Royal Cobalt) */}
      <div className="card-mission">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--hero-sub)', fontWeight: 800, letterSpacing: '0.06em' }}>
            TODAY&apos;S A-TO-Z SESSION · +180 XP
          </span>
          <span className="tabular" style={{ fontSize: 12, color: 'var(--hero-sub)', fontWeight: 600 }}>
            {workout?.targetDurationMin ?? 60} min · {workout?.exercises?.length ?? 5} lifts
          </span>
        </div>
        <h2 style={{ margin: '6px 0 8px', fontSize: 21, fontWeight: 800, color: 'var(--hero-ink)' }}>
          {workout?.titleEn ?? 'Upper Power'}
        </h2>
        <div style={{ fontSize: 11, color: 'var(--hero-sub)', marginBottom: 14 }}>
          Warm-Up → Main Lifts → Optional Mobility → Cardio → Cool-Down Stretch
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn"
            style={{ flex: 1, padding: 13, background: '#ffffff', color: '#111113', fontWeight: 800 }}
            onClick={() => onStartWorkout(false)}
          >
            <Play size={15} /> Start Session
          </button>
          <button
            className="btn"
            style={{ padding: '13px 13px', background: 'rgba(255,255,255,0.14)', color: '#ffffff' }}
            onClick={() => onStartWorkout(true)}
          >
            <Timer size={14} /> 30m
          </button>
        </div>
      </div>

      {/* Interactive Daily Hustle Quests */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Zap size={15} color="var(--lime)" /> Daily Hustle Quests
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Tap to bank XP</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {dailyQuests.map((q) => {
            const done = doneQuests.includes(q.id);
            return (
              <button
                key={q.id}
                disabled={done || claiming}
                onClick={() => claimReward('daily_quest', q.id)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: 13,
                  background: done ? 'rgba(16,185,129,0.14)' : 'var(--bg-elevated)',
                  border: `1px solid ${done ? '#10B981' : 'var(--border-subtle)'}`,
                  color: 'var(--text-primary)',
                  cursor: done ? 'default' : 'pointer',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={16} color={done ? '#10B981' : q.color} />
                  {q.label}
                </span>
                <span style={{ fontSize: 11, fontWeight: 800, color: done ? '#10B981' : q.color }}>
                  {done ? 'DONE ✓' : q.xp}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Concentric Macro Rings & Next Meal */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <MacroRings kcalPct={kcalPct} proPct={proPct} carbPct={carbPct} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 14 }}>
              <Flame size={15} color="var(--lime)" /> Daily Fuel
            </div>
            <div className="tabular" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
              {consumed.kcal}{' '}
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                / {targets?.caloriesKcal ?? 2900} kcal
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8, fontSize: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--blue)', fontWeight: 700 }}>Protein</span>
                <span className="tabular">{consumed.proteinG} / {targets?.proteinG ?? 164}g</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--amber)', fontWeight: 700 }}>Carbs</span>
                <span className="tabular">{consumed.carbsG} / {targets?.carbsG ?? 350}g</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--purple)', fontWeight: 700 }}>Fat</span>
                <span className="tabular">{consumed.fatG} / {targets?.fatG ?? 78}g</span>
              </div>
            </div>
          </div>
        </div>

        {nextMeal && (
          <div
            style={{
              marginTop: 12,
              padding: '10px 12px',
              borderRadius: 14,
              background: 'var(--bg-elevated)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 10, color: 'var(--lime)', fontWeight: 800, letterSpacing: '0.06em' }}>
                UP NEXT · {nextMeal.mode.toUpperCase()}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{nextMeal.nameEn}</div>
              <div className="tabular" style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                {nextMeal.kcal} kcal · {nextMeal.proteinG}g P
              </div>
            </div>
            <button className="btn btn-ghost" style={{ padding: '8px 10px' }} onClick={() => onNavigate('nutrition')}>
              <Utensils size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Readiness Arc Gauge + Biometrics */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <ReadinessRing score={readiness?.readinessScore ?? 84} band={readiness?.readinessBand ?? 'green'} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 14 }}>
              <Activity size={15} color="var(--blue)" /> Recovery &amp; Readiness
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
              <div style={{ background: 'var(--bg-elevated)', padding: '7px 9px', borderRadius: 10 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>SLEEP</div>
                <div className="tabular" style={{ fontSize: 14, fontWeight: 800 }}>
                  {((readiness?.sleepMinutes ?? 450) / 60).toFixed(1)}h
                </div>
              </div>
              <div style={{ background: 'var(--bg-elevated)', padding: '7px 9px', borderRadius: 10 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>HRV</div>
                <div className="tabular" style={{ fontSize: 14, fontWeight: 800 }}>{readiness?.hrvMs ?? 68} ms</div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button className="btn btn-ghost" style={{ flex: 1, fontSize: 11, padding: '8px 10px' }} onClick={() => onSyncWearable('green')}>
            Sync Apple Health (Peak)
          </button>
          <button className="btn btn-coral" style={{ flex: 1, fontSize: 11, padding: '8px 10px' }} onClick={() => onSyncWearable('red')}>
            Simulate 4h Poor Sleep
          </button>
        </div>
      </div>

      {/* Weekly Muscle Energy Heatmap */}
      <div className="card">
        <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 10 }}>Weekly Muscle Activation</div>
        <MuscleEnergyMap />
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => onNavigate('coach')}>
          <Zap size={14} color="var(--lime)" /> AI Coach
        </button>
        <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => onNavigate('nutrition')}>
          <ShoppingBag size={14} color="var(--blue)" /> Groceries
        </button>
        <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => onNavigate('progress')}>
          <Activity size={14} color="var(--emerald)" /> Check-In
        </button>
      </div>
    </div>
  );
};
