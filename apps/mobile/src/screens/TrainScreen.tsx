import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calculator,
  Check,
  CloudUpload,
  Disc3,
  Dumbbell,
  Flame,
  Heart,
  Library,
  Minus,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Wind,
  X,
} from 'lucide-react';
import {
  getVoiceCoachEnabled,
  playAudioCue,
  setVoiceCoachEnabled,
  speakCoachCue,
  stopCoachSpeech,
} from '../services/voiceCoach';
import {
  PROGRAM_LIBRARY,
  SEED_EXERCISES,
  calculateEstimated1Rm,
  findBiomechanicalSubstitute,
  recommendProgramsForAthlete,
  shortenWorkout,
  type AthleteProfile,
  type PrimaryGoal,
  type ProgramDay,
  type ProgramRecommendation,
  type ProgramTemplate,
  type WorkoutSession,
  type WorkoutSet,
} from '@athleos/shared';
import { apiRequest, enqueueOfflineWorkout, flushOfflineWorkoutQueue, getOfflineQueue } from '../services/api';
import { MuscleTag } from '../components/Visuals';
import { buildWorkoutAZPlan } from '../data/workoutPhases';
import { getProgramPhoto } from '../data/visualMedia';
import { PlateCalculatorModal, formatPlatesShort } from '../components/PlateCalculator';

const PR_STORAGE_KEY = 'spottr_exercise_prs_v1';

function loadStoredPrs(): Record<string, number> {
  try {
    const raw = localStorage.getItem(PR_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredPrs(prs: Record<string, number>) {
  try {
    localStorage.setItem(PR_STORAGE_KEY, JSON.stringify(prs));
  } catch {
    // ignore storage quota errors
  }
}

function triggerHaptic(pattern: number | number[]) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore unsupported browsers
  }
}

interface Props {
  userId: string;
  program: any;
  profile?: Partial<AthleteProfile> | null;
  offlineMode: boolean;
  onToggleOffline: () => void;
  onSyncComplete: () => void;
  autoStartShortened?: boolean;
}

const INJURY_OPTIONS: Array<{ id: string; label: string }> = [
  { id: 'lower_back_pain', label: 'Lower Back' },
  { id: 'knee_pain', label: 'Knees' },
  { id: 'shoulder_impingement', label: 'Shoulders' },
  { id: 'wrist_pain', label: 'Wrists' },
  { id: 'elbow_pain', label: 'Elbows' },
];

type SessionPhase = 'warmup' | 'lifts' | 'mobility' | 'cardio' | 'cooldown';

export const TrainScreen: React.FC<Props> = ({
  userId,
  program,
  profile,
  offlineMode,
  onToggleOffline,
  onSyncComplete,
  autoStartShortened,
}) => {
  const [subTab, setSubTab] = useState<'program' | 'library' | 'exercises'>('program');
  const [activeDay, setActiveDay] = useState<ProgramDay | null>(null);
  const [phase, setPhase] = useState<SessionPhase>('warmup');
  const [includeMobility, setIncludeMobility] = useState<boolean>(true);
  const [checkedDrills, setCheckedDrills] = useState<Record<string, boolean>>({});
  const [selectedCardioId, setSelectedCardioId] = useState<string>('cardio-z2');
  const [cardioTimerSec, setCardioTimerSec] = useState<number>(0);
  const [cardioDone, setCardioDone] = useState<boolean>(false);

  const [loggedSets, setLoggedSets] = useState<WorkoutSet[]>([]);
  const [restSeconds, setRestSeconds] = useState<number>(0);
  const [restTotalSeconds, setRestTotalSeconds] = useState<number>(0);
  const [timerSoundOn, setTimerSoundOn] = useState<boolean>(true);
  const [voiceCuesOn, setVoiceCuesOn] = useState<boolean>(() => getVoiceCoachEnabled());
  const [liveEdits, setLiveEdits] = useState<Record<string, { weightKg: number; reps: number }>>({});
  const [plateModal, setPlateModal] = useState<{ exerciseId: string; name: string; weightKg: number } | null>(null);
  const [prRecords, setPrRecords] = useState<Record<string, number>>(() => loadStoredPrs());
  const [sessionPrIds, setSessionPrIds] = useState<Record<string, number>>({});
  const [summary, setSummary] = useState<WorkoutSession | null>(null);
  const [pendingQueue, setPendingQueue] = useState<WorkoutSession[]>(() => getOfflineQueue());
  const [toast, setToast] = useState<string>('');
  const [prBanner, setPrBanner] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [switchingId, setSwitchingId] = useState<string>('');

  // 1RM & Athlete Calibration modal state
  const [calibratingTpl, setCalibratingTpl] = useState<ProgramTemplate | null>(null);
  const [calSquat, setCalSquat] = useState<string>('');
  const [calBench, setCalBench] = useState<string>('');
  const [calDeadlift, setCalDeadlift] = useState<string>('');
  const [calOhp, setCalOhp] = useState<string>('');
  const [calBodyWeight, setCalBodyWeight] = useState<string>('80');
  const [calGoal, setCalGoal] = useState<PrimaryGoal>('powerbuilding');
  const [calLevel, setCalLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [calDays, setCalDays] = useState<number>(4);
  const [calInjuries, setCalInjuries] = useState<string[]>([]);
  const [calcTarget, setCalcTarget] = useState<'squat' | 'bench' | 'deadlift' | 'ohp' | null>(null);
  const [calcWeight, setCalcWeight] = useState<string>('80');
  const [calcReps, setCalcReps] = useState<string>('5');

  const recommendations = useMemo<ProgramRecommendation[]>(
    () => recommendProgramsForAthlete(profile),
    [profile],
  );
  const topRecommended = recommendations.filter((r) => !r.cautionEn).slice(0, 2);

  const openCalibrationFor = (tpl: ProgramTemplate) => {
    const bw = profile?.currentWeightKg && profile.currentWeightKg > 35 ? profile.currentWeightKg : 80;
    const lvl = profile?.experienceLevel ?? 'intermediate';
    setCalBodyWeight(String(bw));
    setCalGoal(profile?.primaryGoal ?? 'powerbuilding');
    setCalLevel(lvl);
    setCalDays(profile?.trainingDaysPerWeek ?? tpl.daysPerWeek);
    setCalInjuries(Array.isArray(profile?.injuries) ? [...profile.injuries] : []);
    setCalSquat(String(profile?.knownLiftsKg?.squat ?? Math.round(bw * (lvl === 'beginner' ? 0.75 : lvl === 'advanced' ? 1.65 : 1.3))));
    setCalBench(String(profile?.knownLiftsKg?.bench ?? Math.round(bw * (lvl === 'beginner' ? 0.55 : lvl === 'advanced' ? 1.25 : 0.95))));
    setCalDeadlift(String(profile?.knownLiftsKg?.deadlift ?? Math.round(bw * (lvl === 'beginner' ? 0.95 : lvl === 'advanced' ? 2.0 : 1.6))));
    setCalOhp(
      String(
        profile?.knownLiftsKg?.overheadPress ??
          Math.round((profile?.knownLiftsKg?.bench ?? bw * 0.95) * 0.62),
      ),
    );
    setCalcTarget(null);
    setCalibratingTpl(tpl);
  };

  const azPlan = useMemo(() => (activeDay ? buildWorkoutAZPlan(activeDay) : null), [activeDay]);

  useEffect(() => {
    if (autoStartShortened && program?.days?.[0] && !activeDay) {
      setActiveDay(shortenWorkout(program.days[0], 30, SEED_EXERCISES));
      setPhase('warmup');
    }
  }, [autoStartShortened, program]);

  useEffect(() => {
    if (restSeconds <= 0) return;
    const id = setInterval(() => {
      setRestSeconds((s) => {
        const next = Math.max(0, s - 1);
        if (next === 10 && voiceCuesOn) {
          speakCoachCue('10 seconds left. Get back to the bar.');
        } else if (next === 3 || next === 2 || next === 1) {
          if (timerSoundOn || voiceCuesOn) playAudioCue('tick');
          triggerHaptic(35);
        } else if (next === 0) {
          if (timerSoundOn || voiceCuesOn) playAudioCue('go');
          triggerHaptic([120, 60, 180]);
          if (voiceCuesOn) speakCoachCue("Rest is up! Lock in and crush your next set.");
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [restSeconds, voiceCuesOn, timerSoundOn]);

  useEffect(() => {
    return () => stopCoachSpeech();
  }, []);

  useEffect(() => {
    if (cardioTimerSec <= 0) return;
    const id = setInterval(() => {
      setCardioTimerSec((s) => {
        if (s <= 1) {
          setCardioDone(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [cardioTimerSec]);

  const startSession = (day: ProgramDay, shorten30 = false) => {
    setSummary(null);
    setLoggedSets([]);
    setPrBanner('');
    setSessionPrIds({});
    setLiveEdits({});
    setRestSeconds(0);
    setRestTotalSeconds(0);
    setCheckedDrills({});
    setCardioTimerSec(0);
    setCardioDone(false);
    setPhase('warmup');
    const chosen = shorten30 ? shortenWorkout(day, 30, SEED_EXERCISES) : day;
    setActiveDay(chosen);
    if (voiceCuesOn) {
      speakCoachCue(`Starting ${chosen.titleEn}. Let's knock out your dynamic warm-up first and then attack your main lifts.`);
    }
  };

  const toggleDrill = (id: string) => {
    setCheckedDrills((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const logSetInstant = (exerciseId: string, weightKg: number, reps: number, restSec: number) => {
    const setNum = loggedSets.filter((s) => s.exerciseId === exerciseId).length + 1;
    const e1rm = calculateEstimated1Rm(weightKg, reps);
    const prevBest = prRecords[exerciseId] ?? 0;
    const isPr = weightKg > 0 && reps > 0 && e1rm > prevBest;
    const deltaKg = prevBest > 0 ? Number((e1rm - prevBest).toFixed(1)) : 0;
    const exName = SEED_EXERCISES.find((e) => e.id === exerciseId)?.nameEn ?? 'Lift';

    if (isPr) {
      const nextRecords = { ...prRecords, [exerciseId]: e1rm };
      setPrRecords(nextRecords);
      saveStoredPrs(nextRecords);
      setSessionPrIds((prev) => ({ ...prev, [exerciseId]: e1rm }));
      setPrBanner(
        prevBest > 0
          ? `NEW PR! ${exName} · e1RM ${e1rm} kg (+${deltaKg} kg)`
          : `BENCHMARK PR! ${exName} · e1RM ${e1rm} kg`,
      );
      if (timerSoundOn || voiceCuesOn) playAudioCue('pr');
      triggerHaptic([90, 45, 130, 45, 220]);
      if (voiceCuesOn) {
        speakCoachCue(`New personal record on ${exName}! ${weightKg} kilos for ${reps} reps. Estimated one rep max ${e1rm} kilos. Take ${restSec} seconds to recover.`);
      }
    } else {
      triggerHaptic(30);
      if (voiceCuesOn) {
        speakCoachCue(`Set ${setNum} logged on ${exName}. ${restSec} seconds rest.`);
      }
    }

    const newSet: WorkoutSet = {
      id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sessionId: 'active',
      exerciseId,
      setOrder: setNum,
      setType: 'working',
      weightKg,
      reps,
      rir: 2,
      rpe: 8,
      estimated1RmKg: e1rm,
      isPr,
      prType: isPr ? 'estimated_1rm' : null,
      completedAt: new Date().toISOString(),
    };
    setLoggedSets((prev) => [...prev, newSet]);
    setRestTotalSeconds(restSec);
    setRestSeconds(restSec);
  };

  const swapExerciseInSession = (oldExerciseId: string) => {
    if (!activeDay) return;
    const sub = findBiomechanicalSubstitute(oldExerciseId, ['barbell', 'dumbbells', 'machines', 'cables', 'bodyweight'], []);
    if (!sub) return;
    setActiveDay({
      ...activeDay,
      exercises: activeDay.exercises.map((ex) => (ex.exerciseId === oldExerciseId ? { ...ex, exerciseId: sub.id } : ex)),
    });
    setToast(`Swapped to ${sub.nameEn} (biomechanically matched)`);
  };

  const confirmCalibratedProgram = async () => {
    if (!calibratingTpl) return;
    const tpl = calibratingTpl;
    const squat = Math.max(20, Number(calSquat) || 100);
    const bench = Math.max(20, Number(calBench) || 75);
    const deadlift = Math.max(20, Number(calDeadlift) || 125);
    const overheadPress = Math.max(15, Number(calOhp) || 50);
    const currentWeightKg = Math.max(35, Number(calBodyWeight) || 80);

    setSwitchingId(tpl.id);
    try {
      await apiRequest('/v1/programs/select', {
        method: 'POST',
        body: JSON.stringify({
          templateId: tpl.id,
          knownLiftsKg: { squat, bench, deadlift, overheadPress },
          currentWeightKg,
          primaryGoal: calGoal,
          experienceLevel: calLevel,
          trainingDaysPerWeek: calDays,
          injuries: calInjuries,
        }),
      });
      setCalibratingTpl(null);
      setToast(`Calibrated "${tpl.nameEn}" to your exact 1RMs (S:${squat} · B:${bench} · D:${deadlift} · OHP:${overheadPress} kg).`);
      setSubTab('program');
      onSyncComplete();
    } finally {
      setSwitchingId('');
    }
  };

  const finishWorkout = async () => {
    if (!activeDay) return;
    if (voiceCuesOn) {
      const prs = loggedSets.filter((s) => s.isPr).length;
      speakCoachCue(
        `Session complete! You logged ${loggedSets.length} working sets${prs > 0 ? ` and smashed ${prs} personal record${prs === 1 ? '' : 's'}` : ''}. Great work — hit your protein target today.`,
      );
    }
    const sessionId = `offline-${crypto.randomUUID()}`;
    const totalVolumeKg = loggedSets.reduce((acc, s) => acc + s.weightKg * s.reps, 0);
    const session: WorkoutSession = {
      id: sessionId,
      userId,
      programDayId: activeDay.id,
      title: activeDay.titleEn,
      startedAt: new Date(Date.now() - 2700_000).toISOString(),
      completedAt: new Date().toISOString(),
      durationSec: 2700,
      totalVolumeKg,
      sets: loggedSets.map((s) => ({ ...s, sessionId })),
      syncStatus: offlineMode ? 'pending' : 'synced',
      clientUpdatedAt: new Date().toISOString(),
    };

    const q = enqueueOfflineWorkout(session);
    setPendingQueue(q);
    setActiveDay(null);
    setSummary(session);

    if (!offlineMode) {
      const res = await flushOfflineWorkoutQueue();
      setPendingQueue(res.remaining);
      setToast(`Full A-to-Z session saved & synced! (+180 Hustle XP)`);
      onSyncComplete();
    } else {
      setToast('Saved locally in Airplane Mode — queued for zero-duplicate sync on reconnect.');
    }
  };

  const syncPendingNow = async () => {
    if (offlineMode) return;
    const res = await flushOfflineWorkoutQueue();
    setPendingQueue(res.remaining);
    setToast(`Synced ${res.syncedCount} queued offline workout(s).`);
    onSyncComplete();
  };

  const filteredLibrary = SEED_EXERCISES.filter(
    (e) =>
      !searchQuery ||
      e.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.primaryMuscle.includes(searchQuery.toLowerCase()) ||
      e.equipment.includes(searchQuery.toLowerCase()),
  ).slice(0, 12);

  const visiblePhases: Array<{ id: SessionPhase; label: string }> = [
    { id: 'warmup', label: '1. Warm-Up' },
    { id: 'lifts', label: '2. Lifts' },
    ...(includeMobility ? [{ id: 'mobility' as SessionPhase, label: '3. Mobility' }] : []),
    { id: 'cardio', label: includeMobility ? '4. Cardio' : '3. Cardio' },
    { id: 'cooldown', label: includeMobility ? '5. Stretch' : '4. Stretch' },
  ];

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 16 }}>
      {/* Offline Mode Bar */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          {offlineMode ? <WifiOff size={16} color="#F59E0B" /> : <Wifi size={16} color="#10B981" />}
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>Offline Gym Mode</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              {offlineMode ? 'Airplane Mode active — logging locally' : 'Online — real-time cloud sync'}
            </div>
          </div>
        </div>
        <button className={offlineMode ? 'btn btn-coral' : 'btn btn-ghost'} style={{ padding: '7px 11px', fontSize: 11 }} onClick={onToggleOffline}>
          {offlineMode ? 'OFFLINE' : 'ONLINE'}
        </button>
      </div>

      {pendingQueue.length > 0 && (
        <div className="card" style={{ borderColor: 'var(--amber)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--amber)', fontWeight: 700 }}>
            {pendingQueue.length} workout(s) waiting to sync
          </span>
          <button className="btn btn-lime" style={{ padding: '7px 12px', fontSize: 12 }} disabled={offlineMode} onClick={syncPendingNow}>
            <CloudUpload size={14} /> Sync Now
          </button>
        </div>
      )}

      {toast && (
        <div className="pop-burst" style={{ fontSize: 12, fontWeight: 700, color: 'var(--lime-ink)', background: 'var(--lime)', padding: '10px 12px', borderRadius: 12 }}>
          {toast}
        </div>
      )}

      {activeDay && azPlan ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Active A-to-Z Session Header */}
          <div className="card card-hero">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontSize: 10, color: 'var(--lime)', fontWeight: 800, letterSpacing: '0.07em' }}>
                  FULL A-TO-Z PRO SESSION
                </div>
                <h2 style={{ margin: '4px 0 0', fontSize: 19 }}>{activeDay.titleEn}</h2>
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <button
                  className={`chip ${voiceCuesOn ? 'active' : ''}`}
                  style={{ padding: '5px 8px', fontSize: 10 }}
                  onClick={() => {
                    const next = !voiceCuesOn;
                    setVoiceCuesOn(next);
                    setVoiceCoachEnabled(next);
                    if (!next) {
                      stopCoachSpeech();
                    } else {
                      speakCoachCue('In-workout voice cues active. I will call your rest countdowns and PRs.');
                    }
                  }}
                  title="Toggle Hands-Free Rest & PR Voice Cues"
                >
                  {voiceCuesOn ? <Volume2 size={11} /> : <VolumeX size={11} />} {voiceCuesOn ? 'Voice ON' : 'Voice'}
                </button>
                <button
                  className={`chip ${includeMobility ? 'active' : ''}`}
                  style={{ padding: '5px 8px', fontSize: 10 }}
                  onClick={() => {
                    const next = !includeMobility;
                    setIncludeMobility(next);
                    if (!next && phase === 'mobility') setPhase('cardio');
                  }}
                >
                  Mobility: {includeMobility ? 'ON' : 'OFF'}
                </button>
                <button
                  className="btn btn-ghost"
                  style={{ padding: '5px 8px', fontSize: 10 }}
                  onClick={() => setActiveDay(shortenWorkout(activeDay, 30, SEED_EXERCISES))}
                >
                  <Timer size={12} /> 30m
                </button>
              </div>
            </div>

            {/* 5-Phase Interactive Stepper */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {visiblePhases.map((p) => (
                <button
                  key={p.id}
                  className={`chip ${phase === p.id ? 'active' : ''}`}
                  style={{ padding: '6px 10px', fontSize: 11 }}
                  onClick={() => setPhase(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {prBanner && (
              <div
                className="pop-burst"
                style={{
                  marginTop: 10,
                  padding: '9px 12px',
                  borderRadius: 12,
                  background: 'var(--reward-bg)',
                  border: '1px solid var(--lime)',
                  color: 'var(--lime)',
                  fontWeight: 800,
                  fontSize: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Trophy size={15} /> {prBanner}
              </div>
            )}

            {restSeconds > 0 && (
              <div
                style={{
                  marginTop: 10,
                  padding: '10px 12px',
                  borderRadius: 14,
                  background: restSeconds <= 5 ? 'rgba(245, 158, 11, 0.16)' : 'rgba(37, 99, 235, 0.16)',
                  border: `1px solid ${restSeconds <= 5 ? '#F59E0B' : 'var(--blue)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Timer size={15} color={restSeconds <= 5 ? '#F59E0B' : 'var(--blue)'} />
                    <div
                      className="display-font tabular"
                      style={{ fontWeight: 900, color: restSeconds <= 5 ? '#F59E0B' : 'var(--blue)', fontSize: 17 }}
                    >
                      REST {Math.floor(restSeconds / 60)}:{String(restSeconds % 60).padStart(2, '0')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: '5px 7px', fontSize: 11 }}
                      onClick={() => setTimerSoundOn((v) => !v)}
                      title={timerSoundOn ? 'Mute timer alerts' : 'Unmute timer alerts'}
                    >
                      {timerSoundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: '5px 8px', fontSize: 11 }}
                      onClick={() => setRestSeconds((s) => Math.max(0, s - 15))}
                    >
                      -15s
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: '5px 8px', fontSize: 11 }}
                      onClick={() => {
                        setRestSeconds((s) => s + 30);
                        setRestTotalSeconds((t) => Math.max(t, restSeconds + 30));
                      }}
                    >
                      +30s
                    </button>
                    <button type="button" className="btn btn-blue" style={{ padding: '5px 10px', fontSize: 11 }} onClick={() => setRestSeconds(0)}>
                      Skip
                    </button>
                  </div>
                </div>
                <div style={{ height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.min(100, Math.round((restSeconds / Math.max(1, restTotalSeconds || restSeconds)) * 100))}%`,
                      background: restSeconds <= 5 ? '#F59E0B' : 'var(--blue)',
                      transition: 'width 0.9s linear',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* PHASE 1: DYNAMIC WARM-UP */}
          {phase === 'warmup' && (
            <div className="card animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 800, color: '#F59E0B', letterSpacing: '0.07em' }}>
                    PHASE 1 · DYNAMIC WARM-UP ({azPlan.warmupMin} MIN)
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>Prime Joints &amp; Nervous System</div>
                </div>
                <Flame size={18} color="#F59E0B" />
              </div>
              {azPlan.warmupDrills.map((d) => {
                const done = Boolean(checkedDrills[d.id]);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDrill(d.id)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: done ? 'rgba(16,185,129,0.14)' : 'var(--bg-elevated)',
                      border: `1px solid ${done ? '#10B981' : 'var(--border-subtle)'}`,
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 13, textDecoration: done ? 'line-through' : 'none' }}>{d.name}</strong>
                      <span className="tabular" style={{ fontSize: 11, fontWeight: 800, color: done ? '#10B981' : '#F59E0B' }}>
                        {done ? 'DONE ✓' : d.prescription}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>{d.cue}</div>
                  </button>
                );
              })}
              <button className="btn btn-lime" style={{ width: '100%', padding: 13 }} onClick={() => setPhase('lifts')}>
                Start Main Lifts <ArrowRight size={15} />
              </button>
            </div>
          )}

          {/* PHASE 2: MAIN STRENGTH & HYPERTROPHY LIFTS */}
          {phase === 'lifts' && (
            <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activeDay.exercises.map((prescribed, idx) => {
                const ex = SEED_EXERCISES.find((e) => e.id === prescribed.exerciseId);
                const doneCount = loggedSets.filter((s) => s.exerciseId === prescribed.exerciseId).length;
                const complete = doneCount >= prescribed.workingSets;
                const edit = liveEdits[prescribed.exerciseId] ?? {
                  weightKg: Number(prescribed.suggestedWeightKg ?? 0) || 0,
                  reps: Number(prescribed.repMax ?? 8) || 8,
                };
                const isBarbellLift =
                  String(ex?.equipment ?? '').toLowerCase().includes('barbell') ||
                  /squat|bench|deadlift|press|row|good morning|shrug|rdl/i.test(ex?.nameEn ?? '');
                const hitPr = sessionPrIds[prescribed.exerciseId];
                const currentBestPr = prRecords[prescribed.exerciseId];

                const updateEdit = (patch: Partial<{ weightKg: number; reps: number }>) => {
                  setLiveEdits((prev) => ({
                    ...prev,
                    [prescribed.exerciseId]: { ...edit, ...patch },
                  }));
                };

                return (
                  <div
                    key={`${prescribed.exerciseId}-${idx}`}
                    className="card"
                    style={{
                      borderColor: hitPr
                        ? 'rgba(245, 158, 11, 0.65)'
                        : complete
                          ? 'rgba(16,185,129,0.5)'
                          : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 800, fontSize: 15 }}>{ex?.nameEn ?? prescribed.exerciseId}</span>
                          {hitPr && (
                            <span
                              className="tabular"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                                fontSize: 10,
                                fontWeight: 900,
                                color: '#0A0C10',
                                background: 'linear-gradient(135deg, #FBBF24, #F59E0B)',
                                padding: '2px 7px',
                                borderRadius: 999,
                              }}
                            >
                              <Trophy size={10} /> PR {hitPr}kg
                            </span>
                          )}
                        </div>
                        <div className="tabular" style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                          {prescribed.workingSets} sets × {prescribed.repMin}–{prescribed.repMax} reps · RIR {prescribed.targetRir}
                          {currentBestPr ? ` · Best e1RM ${currentBestPr}kg` : ''}
                        </div>
                        {isBarbellLift && edit.weightKg >= 20 && (
                          <div className="tabular" style={{ fontSize: 11, color: '#60A5FA', fontWeight: 700, marginTop: 3 }}>
                            Plates: {formatPlatesShort(edit.weightKg)}
                          </div>
                        )}
                        {ex?.cuesEn?.[0] && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>Cue: {ex.cuesEn[0]}</div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                        {isBarbellLift && (
                          <button
                            type="button"
                            className="btn btn-ghost"
                            style={{ padding: '6px 8px', fontSize: 11 }}
                            onClick={() =>
                              setPlateModal({
                                exerciseId: prescribed.exerciseId,
                                name: ex?.nameEn ?? prescribed.exerciseId,
                                weightKg: edit.weightKg,
                              })
                            }
                            title="Open Barbell Plate Calculator"
                          >
                            <Disc3 size={12} color="#60A5FA" /> Plates
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '6px 8px', fontSize: 11 }}
                          onClick={() => swapExerciseInSession(prescribed.exerciseId)}
                        >
                          <RefreshCw size={12} /> Swap
                        </button>
                      </div>
                    </div>

                    {/* Live Editable Weight & Reps Steppers */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 8,
                        marginTop: 10,
                        padding: '8px 10px',
                        borderRadius: 12,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '4px 7px' }}
                          onClick={() => updateEdit({ weightKg: Math.max(0, Number((edit.weightKg - 2.5).toFixed(1))) })}
                          aria-label="Decrease weight"
                        >
                          <Minus size={12} />
                        </button>
                        <div style={{ textAlign: 'center' }}>
                          <div className="tabular" style={{ fontSize: 14, fontWeight: 900, color: 'var(--lime)' }}>
                            {edit.weightKg} kg
                          </div>
                          <div style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700 }}>WEIGHT</div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '4px 7px' }}
                          onClick={() => updateEdit({ weightKg: Number((edit.weightKg + 2.5).toFixed(1)) })}
                          aria-label="Increase weight"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '4px 7px' }}
                          onClick={() => updateEdit({ reps: Math.max(1, edit.reps - 1) })}
                          aria-label="Decrease reps"
                        >
                          <Minus size={12} />
                        </button>
                        <div style={{ textAlign: 'center' }}>
                          <div className="tabular" style={{ fontSize: 14, fontWeight: 900 }}>
                            {edit.reps} reps
                          </div>
                          <div style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 700 }}>REPS</div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '4px 7px' }}
                          onClick={() => updateEdit({ reps: edit.reps + 1 })}
                          aria-label="Increase reps"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                      <span className="tabular" style={{ fontSize: 12, fontWeight: 700, color: complete ? 'var(--emerald)' : 'var(--text-secondary)' }}>
                        {doneCount} / {prescribed.workingSets} sets logged
                      </span>
                      <button
                        type="button"
                        className={complete ? 'btn btn-ghost' : 'btn btn-lime'}
                        onClick={() => logSetInstant(prescribed.exerciseId, edit.weightKg, edit.reps, prescribed.restSec)}
                      >
                        <Check size={14} /> Log Set ({edit.weightKg}kg × {edit.reps})
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                className="btn btn-lime"
                style={{ width: '100%', padding: 13 }}
                onClick={() => setPhase(includeMobility ? 'mobility' : 'cardio')}
              >
                Next: {includeMobility ? 'Mobility Flow' : 'Cardio Finisher'} <ArrowRight size={15} />
              </button>
            </div>
          )}

          {plateModal && (
            <PlateCalculatorModal
              exerciseName={plateModal.name}
              initialWeightKg={plateModal.weightKg}
              onApplyWeight={(newKg) =>
                setLiveEdits((prev) => ({
                  ...prev,
                  [plateModal.exerciseId]: {
                    weightKg: newKg,
                    reps: prev[plateModal.exerciseId]?.reps ?? 8,
                  },
                }))
              }
              onClose={() => setPlateModal(null)}
            />
          )}

          {/* PHASE 3: OPTIONAL MOBILITY FLOW */}
          {phase === 'mobility' && includeMobility && (
            <div className="card card-blue animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)', letterSpacing: '0.07em' }}>
                    PHASE 3 · OPTIONAL MOBILITY ({azPlan.mobilityMin} MIN)
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>Joint Health &amp; Range of Motion</div>
                </div>
                <Activity size={18} color="var(--blue)" />
              </div>
              {azPlan.mobilityDrills.map((d) => {
                const done = Boolean(checkedDrills[d.id]);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDrill(d.id)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: done ? 'rgba(16,185,129,0.14)' : 'var(--bg-elevated)',
                      border: `1px solid ${done ? '#10B981' : 'var(--border-subtle)'}`,
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 13, textDecoration: done ? 'line-through' : 'none' }}>{d.name}</strong>
                      <span className="tabular" style={{ fontSize: 11, fontWeight: 800, color: done ? '#10B981' : 'var(--blue)' }}>
                        {done ? 'DONE ✓' : d.prescription}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>{d.cue}</div>
                  </button>
                );
              })}
              <button className="btn btn-lime" style={{ width: '100%', padding: 13 }} onClick={() => setPhase('cardio')}>
                Next: Post-Workout Cardio <ArrowRight size={15} />
              </button>
            </div>
          )}

          {/* PHASE 4: POST-WORKOUT CARDIO FINISHER */}
          {phase === 'cardio' && (
            <div className="card animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 800, color: '#FF4D6D', letterSpacing: '0.07em' }}>
                    POST-WORKOUT CARDIO FINISHER
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>Choose Your Conditioning Protocol</div>
                </div>
                <Heart size={18} color="#FF4D6D" />
              </div>

              {azPlan.cardioOptions.map((opt) => {
                const selected = selectedCardioId === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setSelectedCardioId(opt.id)}
                    style={{
                      padding: '11px 12px',
                      borderRadius: 13,
                      cursor: 'pointer',
                      background: selected ? 'rgba(255,77,109,0.14)' : 'var(--bg-elevated)',
                      border: `1px solid ${selected ? '#FF4D6D' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 13 }}>{opt.name}</strong>
                      <span className="tabular" style={{ fontSize: 11, fontWeight: 800, color: 'var(--lime)' }}>
                        {opt.durationMin}m · ~{opt.estKcal} kcal
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#38BDF8', fontWeight: 700, marginTop: 3 }}>
                      {opt.intensity} · {opt.settings}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>{opt.benefit}</div>
                  </div>
                );
              })}

              {/* Live Cardio Countdown Timer */}
              {cardioTimerSec > 0 ? (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 13,
                    background: 'rgba(255,77,109,0.16)',
                    border: '1px solid #FF4D6D',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div className="display-font tabular" style={{ fontSize: 20, fontWeight: 900, color: '#FF758F' }}>
                    {Math.floor(cardioTimerSec / 60)}:{String(cardioTimerSec % 60).padStart(2, '0')}
                  </div>
                  <button
                    className="btn btn-lime"
                    style={{ padding: '7px 12px', fontSize: 12 }}
                    onClick={() => {
                      setCardioTimerSec(0);
                      setCardioDone(true);
                    }}
                  >
                    Complete Cardio ✓
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className={cardioDone ? 'btn btn-ghost' : 'btn btn-blue'}
                    style={{ flex: 1, padding: 12 }}
                    onClick={() => {
                      const opt = azPlan.cardioOptions.find((o) => o.id === selectedCardioId) ?? azPlan.cardioOptions[0];
                      setCardioDone(false);
                      setCardioTimerSec(opt.durationMin * 60);
                    }}
                  >
                    <Play size={14} /> {cardioDone ? 'Cardio Completed ✓' : 'Start Cardio Timer'}
                  </button>
                  <button className="btn btn-lime" style={{ flex: 1, padding: 12 }} onClick={() => setPhase('cooldown')}>
                    Cool-Down <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PHASE 5: STATIC COOL-DOWN & STRETCHING */}
          {phase === 'cooldown' && (
            <div className="card animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderColor: 'rgba(16,185,129,0.45)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 800, color: '#10B981', letterSpacing: '0.07em' }}>
                    FINAL PHASE · COOL-DOWN &amp; STRETCHES ({azPlan.cooldownMin} MIN)
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>Lock In Recovery &amp; Flexibility</div>
                </div>
                <Wind size={18} color="#10B981" />
              </div>

              {azPlan.cooldownStretches.map((s) => {
                const done = Boolean(checkedDrills[s.id]);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleDrill(s.id)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: done ? 'rgba(16,185,129,0.16)' : 'var(--bg-elevated)',
                      border: `1px solid ${done ? '#10B981' : 'var(--border-subtle)'}`,
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 13, textDecoration: done ? 'line-through' : 'none' }}>{s.name}</strong>
                      <span className="tabular" style={{ fontSize: 11, fontWeight: 800, color: '#10B981' }}>
                        {done ? 'DONE ✓' : s.prescription}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>{s.cue}</div>
                  </button>
                );
              })}

              <button className="btn btn-lime" style={{ padding: 15, fontSize: 15, width: '100%' }} onClick={finishWorkout}>
                <Trophy size={16} /> Finish Full A-to-Z Session ({loggedSets.length} sets)
              </button>
            </div>
          )}

          {/* Always-available Quick Save Footer */}
          {phase !== 'cooldown' && (
            <button className="btn btn-ghost" style={{ padding: 11, fontSize: 12 }} onClick={finishWorkout}>
              Finish &amp; Save Early ({loggedSets.length} sets logged)
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Segmented Nav */}
          <div className="segmented" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <button className={subTab === 'program' ? 'active' : ''} onClick={() => setSubTab('program')}>
              My Program
            </button>
            <button className={subTab === 'library' ? 'active' : ''} onClick={() => setSubTab('library')}>
              Trusted Splits ({PROGRAM_LIBRARY.length})
            </button>
            <button className={subTab === 'exercises' ? 'active' : ''} onClick={() => setSubTab('exercises')}>
              Exercises
            </button>
          </div>

          {summary && (
            <div className="card card-hero pop-burst">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--lime)', fontWeight: 800, fontSize: 12 }}>
                <Trophy size={15} /> FULL A-TO-Z SESSION COMPLETE
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>{summary.title}</div>
              <div className="tabular" style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                {summary.sets.length} working sets · {summary.totalVolumeKg.toLocaleString()} kg lifted ·{' '}
                {summary.sets.filter((s) => s.isPr).length} PR(s)
              </div>
            </div>
          )}

          {subTab === 'program' && (
            <div className="card stagger-1" style={{ overflow: 'hidden' }}>
              <div className="photo-cover-wrap" style={{ height: 152 }}>
                <img
                  src={getProgramPhoto(undefined, program?.nameEn)}
                  alt={program?.nameEn ?? 'Active Program'}
                  className="photo-cover-img"
                />
                <div className="photo-cover-scrim" />
                <div
                  style={{
                    position: 'absolute',
                    inset: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    zIndex: 2,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: 'rgba(37,99,235,0.9)',
                        color: '#FFFFFF',
                        letterSpacing: '0.04em',
                      }}
                    >
                      ACTIVE PROGRAM
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="chip"
                        style={{
                          padding: '5px 10px',
                          fontSize: 11,
                          background: 'rgba(9,11,16,0.7)',
                          color: '#FFFFFF',
                          borderColor: 'rgba(255,255,255,0.2)',
                          backdropFilter: 'blur(8px)',
                        }}
                        onClick={() => {
                          const activeTpl = PROGRAM_LIBRARY.find((t) => t.nameEn === program?.nameEn) ?? PROGRAM_LIBRARY[0];
                          openCalibrationFor(activeTpl);
                        }}
                      >
                        <SlidersHorizontal size={11} /> 1RM
                      </button>
                      <button
                        className="chip"
                        style={{
                          padding: '5px 10px',
                          fontSize: 11,
                          background: 'rgba(9,11,16,0.7)',
                          color: '#FFFFFF',
                          borderColor: 'rgba(255,255,255,0.2)',
                          backdropFilter: 'blur(8px)',
                        }}
                        onClick={() => setSubTab('library')}
                      >
                        <Library size={11} /> Switch
                      </button>
                    </div>
                  </div>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.15 }}>
                      {program?.nameEn}
                    </h2>
                  </div>
                </div>
              </div>
              <p style={{ margin: '0 0 14px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {program?.rationaleEn}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {(program?.days ?? []).map((day: ProgramDay) => (
                  <div
                    key={day.id}
                    style={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                      padding: 13,
                      borderRadius: 15,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 14 }}>{day.titleEn}</div>
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                        {day.muscleFocus.slice(0, 3).map((m) => (
                          <MuscleTag key={m} muscle={m} />
                        ))}
                      </div>
                      <div style={{ fontSize: 10, color: '#38BDF8', fontWeight: 700, marginTop: 6 }}>
                        Warm-Up → {day.exercises.length} Lifts → Mobility → Cardio → Stretch
                      </div>
                    </div>
                    <button className="btn btn-lime" style={{ padding: '9px 13px' }} onClick={() => startSession(day)}>
                      <Play size={13} /> Start
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'library' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {/* AI Coach Smart Recommendation Card */}
              <div
                className="card"
                style={{
                  background: 'linear-gradient(135deg, rgba(29,78,216,0.16), rgba(16,185,129,0.08))',
                  borderColor: 'rgba(59,130,246,0.4)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, color: '#60A5FA', letterSpacing: '0.05em' }}>
                  <ShieldCheck size={14} /> AI COACH RECOMMENDED FOR YOU
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4, lineHeight: 1.45 }}>
                  Based on your{' '}
                  <strong>{(profile?.primaryGoal ?? 'powerbuilding').replace('_', ' ')}</strong> goal,{' '}
                  <strong>{profile?.experienceLevel ?? 'intermediate'}</strong> level,{' '}
                  <strong>{profile?.currentWeightKg ?? 80} kg</strong> bodyweight, and{' '}
                  <strong>{profile?.trainingDaysPerWeek ?? 4} days/wk</strong> schedule, we recommend:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                  {topRecommended.map((rec, i) => (
                    <div
                      key={rec.template.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 10px',
                        borderRadius: 11,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 800 }}>
                          #{i + 1} {rec.template.nameEn}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                          {rec.matchScore}% match · {rec.reasons[0]}
                        </div>
                      </div>
                      <button
                        className="btn btn-lime"
                        style={{ padding: '6px 10px', fontSize: 11, whiteSpace: 'nowrap' }}
                        onClick={() => openCalibrationFor(rec.template)}
                      >
                        Enter 1RMs
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {recommendations.map((rec) => {
                const tpl = rec.template;
                const isActive = program?.nameEn === tpl.nameEn;
                return (
                  <div
                    key={tpl.id}
                    className={isActive ? 'card card-hero' : 'card card-interactive'}
                    style={rec.cautionEn ? { borderColor: 'rgba(245,158,11,0.45)', overflow: 'hidden' } : { overflow: 'hidden' }}
                  >
                    <div className="photo-cover-wrap">
                      <img src={getProgramPhoto(tpl.id, tpl.nameEn)} alt={tpl.nameEn} className="photo-cover-img" />
                      <div className="photo-cover-scrim" />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 12,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          zIndex: 2,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <span
                            className="tabular"
                            style={{
                              fontSize: 10.5,
                              fontWeight: 800,
                              color: '#FFFFFF',
                              background: 'rgba(9,11,16,0.72)',
                              backdropFilter: 'blur(8px)',
                              padding: '3px 9px',
                              borderRadius: 99,
                              border: '1px solid rgba(255,255,255,0.16)',
                            }}
                          >
                            {tpl.daysPerWeek}d/wk · {rec.matchScore}% Match
                          </span>
                          <div style={{ display: 'flex', gap: 5 }}>
                            {rec.badge === 'BEST MATCH' && (
                              <span style={{ fontSize: 10, fontWeight: 800, color: '#FFFFFF', background: '#1D4ED8', padding: '3px 9px', borderRadius: 99 }}>
                                BEST MATCH
                              </span>
                            )}
                            {rec.badge === 'RUNNER-UP' && (
                              <span style={{ fontSize: 10, fontWeight: 800, color: '#FFFFFF', background: '#059669', padding: '3px 9px', borderRadius: 99 }}>
                                RUNNER-UP
                              </span>
                            )}
                            {rec.badge === 'CAUTION' && (
                              <span style={{ fontSize: 10, fontWeight: 800, color: '#0B0E14', background: '#F59E0B', padding: '3px 9px', borderRadius: 99 }}>
                                CAUTION
                              </span>
                            )}
                            {isActive && (
                              <span style={{ fontSize: 10, fontWeight: 800, color: '#FFFFFF', background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(8px)', padding: '3px 9px', borderRadius: 99 }}>
                                ACTIVE
                              </span>
                            )}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 10.5, fontWeight: 700, color: 'rgba(255,255,255,0.78)', textTransform: 'uppercase' }}>
                            {tpl.level}
                          </div>
                          <h3 style={{ margin: '2px 0 0', fontSize: 17, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.15 }}>
                            {tpl.nameEn}
                          </h3>
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>{tpl.descriptionEn}</div>

                    {/* Why it matches this user */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 8 }}>
                      {rec.reasons.slice(0, 2).map((reason) => (
                        <div key={reason} style={{ fontSize: 11, color: '#10B981', display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Check size={12} /> {reason}
                        </div>
                      ))}
                    </div>

                    {/* Injury / volume safety warning */}
                    {rec.cautionEn && (
                      <div
                        style={{
                          marginTop: 8,
                          padding: '8px 10px',
                          borderRadius: 10,
                          background: 'rgba(245,158,11,0.12)',
                          border: '1px solid rgba(245,158,11,0.4)',
                          fontSize: 11,
                          color: '#FBBF24',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 6,
                          lineHeight: 1.4,
                        }}
                      >
                        <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                        <span>{rec.cautionEn}</span>
                      </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {tpl.highlights.map((h) => (
                        <span key={h} className="chip" style={{ padding: '4px 8px', fontSize: 10, cursor: 'default' }}>
                          {h}
                        </span>
                      ))}
                    </div>
                    <button
                      className={isActive ? 'btn btn-ghost' : 'btn btn-lime'}
                      style={{ width: '100%', marginTop: 12 }}
                      disabled={switchingId === tpl.id}
                      onClick={() => openCalibrationFor(tpl)}
                    >
                      <Dumbbell size={14} />{' '}
                      {switchingId === tpl.id
                        ? 'Calibrating...'
                        : isActive
                        ? 'Recalibrate 1RMs & Profile'
                        : 'Enter 1RMs & Activate Program'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {subTab === 'exercises' && (
            <div className="card">
              <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 8 }}>Exercise Library ({SEED_EXERCISES.length})</div>
              <input
                className="input"
                placeholder="Search by exercise, muscle, or equipment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                {filteredLibrary.map((ex) => (
                  <div key={ex.id} style={{ background: 'var(--bg-elevated)', padding: '10px 12px', borderRadius: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 13 }}>{ex.nameEn}</strong>
                      <MuscleTag muscle={ex.primaryMuscle} />
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>{ex.cuesEn[0]}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      {/* 1RM & Athlete Calibration Modal */}
      {calibratingTpl && (
        <div
          onClick={() => setCalibratingTpl(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.68)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            zIndex: 60,
          }}
        >
          <div
            className="card pop-burst"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 440,
              maxHeight: '88vh',
              overflowY: 'auto',
              margin: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)', letterSpacing: '0.06em' }}>
                  PERSONALIZE YOUR WORKING WEIGHTS
                </div>
                <strong style={{ fontSize: 16 }}>{calibratingTpl.nameEn}</strong>
              </div>
              <button className="btn btn-ghost" style={{ padding: 6 }} onClick={() => setCalibratingTpl(null)}>
                <X size={15} />
              </button>
            </div>

            {(() => {
              const liveRec = recommendProgramsForAthlete({
                primaryGoal: calGoal,
                experienceLevel: calLevel,
                trainingDaysPerWeek: calDays,
                currentWeightKg: Number(calBodyWeight) || 80,
                injuries: calInjuries,
                knownLiftsKg: {
                  squat: Number(calSquat) || undefined,
                  bench: Number(calBench) || undefined,
                  deadlift: Number(calDeadlift) || undefined,
                  overheadPress: Number(calOhp) || undefined,
                },
              }).find((r) => r.template.id === calibratingTpl.id);
              return liveRec?.cautionEn ? (
                <div
                  style={{
                    padding: '9px 11px',
                    borderRadius: 11,
                    background: 'rgba(245,158,11,0.14)',
                    border: '1px solid rgba(245,158,11,0.45)',
                    fontSize: 11,
                    color: '#FBBF24',
                    display: 'flex',
                    gap: 6,
                    lineHeight: 1.4,
                  }}
                >
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{liveRec.cautionEn}</span>
                </div>
              ) : null;
            })()}

            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              Enter your true <strong>1-Rep Max (1RM)</strong> in kg so Spottr calculates exact %1RM loads for every session. Don't know your 1RM? Tap <strong>Calc</strong> to estimate it from any working set.
            </div>

            {/* 4 Big Lift 1RM Inputs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(
                [
                  ['squat', 'Back Squat 1RM (kg)', calSquat, setCalSquat],
                  ['bench', 'Bench Press 1RM (kg)', calBench, setCalBench],
                  ['deadlift', 'Deadlift 1RM (kg)', calDeadlift, setCalDeadlift],
                  ['ohp', 'Overhead Press 1RM (kg)', calOhp, setCalOhp],
                ] as const
              ).map(([key, label, val, setter]) => (
                <div key={key} style={{ background: 'var(--bg-elevated)', padding: 9, borderRadius: 11, border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)' }}>{label}</span>
                    <button
                      type="button"
                      className="chip"
                      style={{ padding: '2px 6px', fontSize: 9 }}
                      onClick={() => setCalcTarget(calcTarget === key ? null : key)}
                    >
                      <Calculator size={9} /> Calc
                    </button>
                  </div>
                  <input
                    className="input tabular"
                    type="number"
                    min={15}
                    max={400}
                    step={2.5}
                    value={val}
                    onChange={(e) => setter(e.target.value)}
                    style={{ padding: '7px 9px', fontSize: 14, fontWeight: 800 }}
                  />
                </div>
              ))}
            </div>

            {/* Inline 1RM Calculator from Working Set */}
            {calcTarget && (
              <div
                style={{
                  padding: 10,
                  borderRadius: 12,
                  background: 'rgba(29,78,216,0.12)',
                  border: '1px solid rgba(59,130,246,0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 800, color: '#60A5FA' }}>
                  Estimate {calcTarget.toUpperCase()} 1RM from a recent working set:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6, alignItems: 'center' }}>
                  <input
                    className="input tabular"
                    type="number"
                    placeholder="Weight (kg)"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(e.target.value)}
                    style={{ padding: '7px 8px', fontSize: 13 }}
                  />
                  <input
                    className="input tabular"
                    type="number"
                    placeholder="Reps"
                    min={1}
                    max={20}
                    value={calcReps}
                    onChange={(e) => setCalcReps(e.target.value)}
                    style={{ padding: '7px 8px', fontSize: 13 }}
                  />
                  <button
                    type="button"
                    className="btn btn-blue"
                    style={{ padding: '8px 10px', fontSize: 11 }}
                    onClick={() => {
                      const est = Math.round(calculateEstimated1Rm(Number(calcWeight) || 0, Number(calcReps) || 1));
                      if (est > 0) {
                        if (calcTarget === 'squat') setCalSquat(String(est));
                        if (calcTarget === 'bench') setCalBench(String(est));
                        if (calcTarget === 'deadlift') setCalDeadlift(String(est));
                        if (calcTarget === 'ohp') setCalOhp(String(est));
                      }
                      setCalcTarget(null);
                    }}
                  >
                    Use {Math.round(calculateEstimated1Rm(Number(calcWeight) || 0, Number(calcReps) || 1))} kg
                  </button>
                </div>
              </div>
            )}

            {/* Athlete Details: Body Weight, Level, Days/Wk, Goal */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>Body Weight (kg)</div>
                <input
                  className="input tabular"
                  type="number"
                  min={35}
                  max={220}
                  value={calBodyWeight}
                  onChange={(e) => setCalBodyWeight(e.target.value)}
                  style={{ padding: '7px 9px', fontSize: 13 }}
                />
              </div>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>Experience Level</div>
                <select
                  className="input"
                  value={calLevel}
                  onChange={(e) => setCalLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')}
                  style={{ padding: '7px 9px', fontSize: 13 }}
                >
                  <option value="beginner">Beginner (&lt;1 yr)</option>
                  <option value="intermediate">Intermediate (1–3 yrs)</option>
                  <option value="advanced">Advanced (3+ yrs)</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>Primary Goal</div>
                <select
                  className="input"
                  value={calGoal}
                  onChange={(e) => setCalGoal(e.target.value as PrimaryGoal)}
                  style={{ padding: '7px 9px', fontSize: 13 }}
                >
                  <option value="powerbuilding">Powerbuilding</option>
                  <option value="bodybuilding">Bodybuilding</option>
                  <option value="powerlifting">Powerlifting</option>
                  <option value="recomposition">Recomposition</option>
                  <option value="fat_loss">Fat Loss</option>
                  <option value="general_fitness">General Fitness / Hybrid</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>Days / Week</div>
                <select
                  className="input"
                  value={calDays}
                  onChange={(e) => setCalDays(Number(e.target.value))}
                  style={{ padding: '7px 9px', fontSize: 13 }}
                >
                  {[3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>{d} days / week</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active Injuries for automatic safe exercise swaps */}
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 5 }}>
                Active Injuries / Joint Pain (auto-protects your joints)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {INJURY_OPTIONS.map((inj) => {
                  const active = calInjuries.includes(inj.id);
                  return (
                    <button
                      key={inj.id}
                      type="button"
                      className={`chip ${active ? 'active' : ''}`}
                      style={{ padding: '5px 9px', fontSize: 11 }}
                      onClick={() =>
                        setCalInjuries((prev) =>
                          prev.includes(inj.id) ? prev.filter((x) => x !== inj.id) : [...prev, inj.id],
                        )
                      }
                    >
                      {inj.label} {active ? '✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live %1RM Preview */}
            <div
              className="tabular"
              style={{
                padding: '8px 10px',
                borderRadius: 10,
                background: 'var(--bg-elevated)',
                fontSize: 11,
                color: 'var(--text-secondary)',
              }}
            >
              <strong>Live Working Load Preview:</strong>{' '}
              Squat 75% ≈ <strong>{Math.round(((Number(calSquat) || 100) * 0.75) / 2.5) * 2.5} kg</strong> · Bench 80% ≈{' '}
              <strong>{Math.round(((Number(calBench) || 75) * 0.8) / 2.5) * 2.5} kg</strong> · Deadlift 80% ≈{' '}
              <strong>{Math.round(((Number(calDeadlift) || 125) * 0.8) / 2.5) * 2.5} kg</strong>
            </div>

            <button
              className="btn btn-lime"
              style={{ width: '100%', padding: 13, fontSize: 14 }}
              disabled={Boolean(switchingId)}
              onClick={confirmCalibratedProgram}
            >
              <Check size={15} /> {switchingId ? 'Calibrating Program...' : 'Save 1RMs & Activate Program'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
