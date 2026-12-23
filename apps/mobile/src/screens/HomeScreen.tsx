import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  ChevronRight,
  Flame,
  Gift,
  Moon,
  Play,
  Timer,
  WifiOff,
} from 'lucide-react';
import { CelebrationModal } from '../components/Visuals';
import { CoachAvatar } from '../components/CoachAvatar';
import { getMealPhoto, getWorkoutPhoto } from '../data/visualMedia';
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
  onRefresh,
}) => {
  const [celebration, setCelebration] = useState<{ title: string; subtitle: string; badge: string } | null>(null);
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
    weeklySessionsDone: 3,
    weeklySessionsTarget: 4,
    refeedBonusAvailable: true,
    cheatMealUnlocked: false,
    cheatMealClaimed: false,
  };

  const kcalTarget = targets?.caloriesKcal ?? 2400;
  const proTarget = targets?.proteinG ?? 165;
  const kcalPct = Math.min(100, Math.round((consumed.kcal / kcalTarget) * 100));
  const proPct = Math.min(100, Math.round((consumed.proteinG / proTarget) * 100));
  const readinessScore = readiness?.score ?? 86;
  const readinessColor =
    readinessScore >= 75 ? '#10B981' : readinessScore >= 55 ? '#F59E0B' : '#EF4444';

  const claimReward = async (rewardType: 'refeed_250' | 'cheat_meal_pass') => {
    setClaiming(true);
    try {
      const res = await apiRequest<{ message: string; xpEarned: number }>('/v1/rewards/claim', {
        method: 'POST',
        body: JSON.stringify({ rewardType }),
      });
      setCelebration({
        badge: `+${res.xpEarned} XP`,
        title: rewardType === 'cheat_meal_pass' ? 'Cheat Meal Unlocked!' : '+250 kcal Refeed Added!',
        subtitle: res.message,
      });
      onRefresh();
    } finally {
      setClaiming(false);
    }
  };

  const workoutImg = getWorkoutPhoto(workout?.titleEn);
  const mealImg = getMealPhoto(nextMeal?.slot);
  const coachName = dashboard?.user?.coachName ?? 'Marcus';
  const remainingPro = Math.max(0, proTarget - consumed.proteinG);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '14px 16px 24px' }}>
      {celebration && <CelebrationModal {...celebration} onClose={() => setCelebration(null)} />}

      {/* 1. Minimal Athlete Header */}
      <div
        className="stagger-1"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 2px 0' }}
      >
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
            {ramadan ? 'Ramadan Schedule' : new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
          <h1 style={{ margin: '2px 0 0', fontSize: 24, fontWeight: 900, lineHeight: 1.1 }}>
            {dashboard?.profile?.displayName ?? 'Athlete'}
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            className="tabular"
            style={{
              fontSize: 12,
              fontWeight: 700,
              padding: '6px 11px',
              borderRadius: 999,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              color: '#F59E0B',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Flame size={13} fill="#F59E0B" /> {rewards.streakDays}d
          </span>
          {(offlineMode || pendingSyncCount > 0) && (
            <span
              style={{
                padding: '6px 9px',
                borderRadius: 999,
                background: 'rgba(239,68,68,0.14)',
                color: 'var(--coral)',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <WifiOff size={13} />
            </span>
          )}
        </div>
      </div>

      {/* 2. Full-Bleed Visual Today's Workout Hero */}
      <div className="photo-hero stagger-1">
        <img src={workoutImg} alt={workout?.titleEn ?? 'Today Workout'} className="photo-hero-img" />
        <div className="photo-hero-scrim" />
        <div className="photo-hero-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.14)',
                backdropFilter: 'blur(8px)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              {ramadan ? <Moon size={11} /> : <Activity size={11} />}
              {ramadan ? 'Post-Iftar Session' : "Today's Session"}
            </span>
            <span className="tabular" style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.85)' }}>
              {workout?.estimatedMin ?? 48} min · {workout?.exercises?.length ?? 5} lifts
            </span>
          </div>

          <h2 style={{ margin: '0 0 4px', fontSize: 23, fontWeight: 900, lineHeight: 1.15, color: '#FFFFFF' }}>
            {workout?.titleEn ?? 'Full Body Strength'}
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: 12.5, color: 'rgba(255,255,255,0.78)', lineHeight: 1.4 }}>
            Warm-up, calibrated %1RM working sets, cardio &amp; cooldown ready.
          </p>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-lime"
              style={{ flex: 1, padding: '12px 16px', fontSize: 13.5 }}
              onClick={() => onStartWorkout(false)}
            >
              <Play size={14} fill="currentColor" /> Start Workout
            </button>
            <button
              className="btn"
              title="30-minute express session"
              style={{
                background: 'rgba(255,255,255,0.14)',
                backdropFilter: 'blur(8px)',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.18)',
                padding: '12px 13px',
              }}
              onClick={() => onStartWorkout(true)}
            >
              <Timer size={14} /> 30m
            </button>
          </div>
        </div>
      </div>

      {/* 3. Clean 3-Metric Daily Insights Row */}
      <div className="stagger-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        {/* Readiness */}
        <button
          type="button"
          className="card card-interactive"
          onClick={() => onNavigate('progress')}
          style={{ textAlign: 'left', padding: 13, cursor: 'pointer' }}
        >
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600 }}>Readiness</div>
          <div className="tabular" style={{ fontSize: 22, fontWeight: 800, marginTop: 4, color: readinessColor }}>
            {readinessScore}
            <span style={{ fontSize: 11, fontWeight: 600, opacity: 0.75 }}>%</span>
          </div>
          <div style={{ height: 4, borderRadius: 99, background: 'var(--bg-elevated)', marginTop: 8, overflow: 'hidden' }}>
            <div style={{ width: `${readinessScore}%`, height: '100%', background: readinessColor, borderRadius: 99 }} />
          </div>
        </button>

        {/* Calories */}
        <button
          type="button"
          className="card card-interactive"
          onClick={() => onNavigate('nutrition')}
          style={{ textAlign: 'left', padding: 13, cursor: 'pointer' }}
        >
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600 }}>Calories</div>
          <div className="tabular" style={{ fontSize: 19, fontWeight: 800, marginTop: 6 }}>
            {consumed.kcal}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>of {kcalTarget}</div>
          <div style={{ height: 4, borderRadius: 99, background: 'var(--bg-elevated)', marginTop: 6, overflow: 'hidden' }}>
            <div style={{ width: `${kcalPct}%`, height: '100%', background: 'var(--lime)', borderRadius: 99 }} />
          </div>
        </button>

        {/* Protein */}
        <button
          type="button"
          className="card card-interactive"
          onClick={() => onNavigate('nutrition')}
          style={{ textAlign: 'left', padding: 13, cursor: 'pointer' }}
        >
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600 }}>Protein</div>
          <div className="tabular" style={{ fontSize: 19, fontWeight: 800, marginTop: 6 }}>
            {consumed.proteinG}g
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>of {proTarget}g</div>
          <div style={{ height: 4, borderRadius: 99, background: 'var(--bg-elevated)', marginTop: 6, overflow: 'hidden' }}>
            <div style={{ width: `${proPct}%`, height: '100%', background: '#10B981', borderRadius: 99 }} />
          </div>
        </button>
      </div>

      {/* 4. Visual Next Meal Card */}
      {nextMeal && (
        <div
          className="card card-interactive stagger-3"
          onClick={() => onNavigate('nutrition')}
          style={{
            padding: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            cursor: 'pointer',
          }}
        >
          <img
            src={mealImg}
            alt={nextMeal.titleEn}
            style={{
              width: 68,
              height: 68,
              borderRadius: 16,
              objectFit: 'cover',
              flexShrink: 0,
              background: 'var(--bg-elevated)',
            }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Next Meal · {nextMeal.slot}
            </div>
            <div
              style={{
                fontSize: 14.5,
                fontWeight: 700,
                marginTop: 2,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {nextMeal.titleEn}
            </div>
            <div className="tabular" style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 3 }}>
              {nextMeal.kcal} kcal · {nextMeal.proteinG}g protein
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        </div>
      )}

      {/* 5. Concise 1-Line AI Coach Insight */}
      <div
        className="card card-interactive stagger-3"
        onClick={() => onNavigate('coach')}
        style={{
          padding: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          cursor: 'pointer',
        }}
      >
        <CoachAvatar
          name={coachName}
          personality={dashboard?.user?.coachPersonality ?? 'relentless_motivator'}
          size={44}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>
            Coach {coachName} · Live Insight
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2, lineHeight: 1.38 }}>
            {readinessScore >= 75
              ? `Readiness is ${readinessScore}% — green light to push top sets today. ${remainingPro}g protein left.`
              : `Readiness dipped to ${readinessScore}% — keep 1–2 reps in reserve and prioritize sleep tonight.`}
          </div>
        </div>
        <ArrowRight size={16} style={{ color: 'var(--lime)', flexShrink: 0 }} />
      </div>

      {/* 6. Compact Weekly Consistency & Reward Strip */}
      <div
        className="card stagger-4"
        style={{
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              background: 'var(--reward-bg)',
              color: 'var(--amber)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Gift size={16} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>
              Weekly Goal · {rewards.weeklySessionsDone}/{rewards.weeklySessionsTarget} Sessions
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              {rewards.cheatMealUnlocked && !rewards.cheatMealClaimed
                ? 'Cheat Meal Pass ready to claim'
                : 'Hit all weekly sessions to unlock Cheat Meal Pass'}
            </div>
          </div>
        </div>
        {rewards.cheatMealUnlocked && !rewards.cheatMealClaimed ? (
          <button
            className="btn btn-lime"
            style={{ padding: '7px 11px', fontSize: 11 }}
            disabled={claiming}
            onClick={() => claimReward('cheat_meal_pass')}
          >
            Claim
          </button>
        ) : rewards.refeedBonusAvailable ? (
          <button
            className="btn btn-ghost"
            style={{ padding: '7px 11px', fontSize: 11 }}
            disabled={claiming}
            onClick={() => claimReward('refeed_250')}
          >
            +250 kcal
          </button>
        ) : null}
      </div>
    </div>
  );
};
