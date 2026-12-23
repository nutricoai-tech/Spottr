import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Check,
  CloudUpload,
  Dumbbell,
  Flame,
  Heart,
  Library,
  Play,
  RefreshCw,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Wind,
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
  shortenWorkout,
  type ProgramDay,
  type ProgramTemplate,
  type WorkoutSession,
  type WorkoutSet,
} from '@athleos/shared';
import { apiRequest, enqueueOfflineWorkout, flushOfflineWorkoutQueue, getOfflineQueue } from '../services/api';
import { MuscleTag } from '../components/Visuals';
import { buildWorkoutAZPlan } from '../data/workoutPhases';

interface Props {
  userId: string;
  program: any;
  offlineMode: boolean;
  onToggleOffline: () => void;
  onSyncComplete: () => void;
  autoStartShortened?: boolean;
}

type SessionPhase = 'warmup' | 'lifts' | 'mobility' | 'cardio' | 'cooldown';

export const TrainScreen: React.FC<Props> = ({
  userId,
  program,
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
  const [voiceCuesOn, setVoiceCuesOn] = useState<boolean>(() => getVoiceCoachEnabled());
  const [summary, setSummary] = useState<WorkoutSession | null>(null);
  const [pendingQueue, setPendingQueue] = useState<WorkoutSession[]>(() => getOfflineQueue());
  const [toast, setToast] = useState<string>('');
  const [prBanner, setPrBanner] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [switchingId, setSwitchingId] = useState<string>('');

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
        if (voiceCuesOn) {
          if (next === 10) {
            speakCoachCue('10 seconds left. Get back to the bar.');
          } else if (next === 3 || next === 2 || next === 1) {
            playAudioCue('tick');
          } else if (next === 0) {
            playAudioCue('go');
            speakCoachCue("Rest is up! Lock in and crush your next set.");
          }
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [restSeconds, voiceCuesOn]);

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
    const isPr = setNum === 1 && weightKg >= 60;
    const exName = SEED_EXERCISES.find((e) => e.id === exerciseId)?.nameEn ?? 'Lift';
    if (isPr) {
      setPrBanner(`NEW PR! ${exName} · e1RM ${e1rm} kg`);
      if (voiceCuesOn) {
        playAudioCue('pr');
        speakCoachCue(`New personal record on ${exName}! ${weightKg} kilos for ${reps} reps. Estimated one rep max ${e1rm} kilos. Take ${restSec} seconds to recover.`);
      }
    } else if (voiceCuesOn) {
      speakCoachCue(`Set ${setNum} logged on ${exName}. ${restSec} seconds rest.`);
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

  const selectTrustedProgram = async (tpl: ProgramTemplate) => {
    setSwitchingId(tpl.id);
    try {
      await apiRequest('/v1/programs/select', {
        method: 'POST',
        body: JSON.stringify({ templateId: tpl.id }),
      });
      setToast(`Activated "${tpl.nameEn}" with your calibrated working weights.`);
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
                  borderRadius: 12,
                  background: 'rgba(0, 212, 255, 0.14)',
                  border: '1px solid var(--blue)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div className="display-font tabular" style={{ fontWeight: 800, color: 'var(--blue)', fontSize: 16 }}>
                  REST {Math.floor(restSeconds / 60)}:{String(restSeconds % 60).padStart(2, '0')}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost" style={{ padding: '5px 9px', fontSize: 11 }} onClick={() => setRestSeconds((s) => s + 30)}>
                    +30s
                  </button>
                  <button className="btn btn-blue" style={{ padding: '5px 10px', fontSize: 11 }} onClick={() => setRestSeconds(0)}>
                    Skip
                  </button>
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
                return (
                  <div
                    key={`${prescribed.exerciseId}-${idx}`}
                    className="card"
                    style={{ borderColor: complete ? 'rgba(16,185,129,0.5)' : undefined }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 15 }}>{ex?.nameEn ?? prescribed.exerciseId}</div>
                        <div className="tabular" style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                          {prescribed.workingSets} sets × {prescribed.repMin}–{prescribed.repMax} reps · RIR {prescribed.targetRir} ·{' '}
                          <strong style={{ color: 'var(--lime)' }}>{prescribed.suggestedWeightKg} kg</strong>
                        </div>
                        {ex?.cuesEn?.[0] && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Cue: {ex.cuesEn[0]}</div>
                        )}
                      </div>
                      <button className="btn btn-ghost" style={{ padding: '6px 9px', fontSize: 11 }} onClick={() => swapExerciseInSession(prescribed.exerciseId)}>
                        <RefreshCw size={12} /> Swap
                      </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                      <span className="tabular" style={{ fontSize: 12, fontWeight: 700, color: complete ? 'var(--emerald)' : 'var(--text-secondary)' }}>
                        {doneCount} / {prescribed.workingSets} sets logged
                      </span>
                      <button
                        className={complete ? 'btn btn-ghost' : 'btn btn-lime'}
                        onClick={() => logSetInstant(prescribed.exerciseId, prescribed.suggestedWeightKg, prescribed.repMax, prescribed.restSec)}
                      >
                        <Check size={14} /> Log Set ({prescribed.suggestedWeightKg}kg × {prescribed.repMax})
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
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--lime)', fontWeight: 800, letterSpacing: '0.06em' }}>
                  ACTIVE TRUSTED PROGRAM · A-TO-Z FLOW
                </span>
                <button className="chip" style={{ padding: '4px 9px', fontSize: 11 }} onClick={() => setSubTab('library')}>
                  <Library size={11} /> Switch Split
                </button>
              </div>
              <h2 style={{ margin: '6px 0 4px', fontSize: 19 }}>{program?.nameEn}</h2>
              <p style={{ margin: '0 0 14px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {program?.rationaleEn} Every session includes Dynamic Warm-Up, Main Lifts, Optional Mobility, Cardio Finisher &amp; Cool-Down Stretches.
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
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Proven, evidence-based strength &amp; hypertrophy splits — every day auto-includes Warm-Up, Mobility, Cardio &amp; Stretching.
              </div>
              {PROGRAM_LIBRARY.map((tpl) => {
                const isActive = program?.nameEn === tpl.nameEn;
                return (
                  <div key={tpl.id} className={isActive ? 'card card-hero' : 'card card-interactive'}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)', textTransform: 'uppercase' }}>
                        {tpl.level} · {tpl.daysPerWeek} days/wk
                      </span>
                      {isActive && (
                        <span style={{ fontSize: 10, fontWeight: 800, color: '#070A0F', background: 'var(--lime)', padding: '2px 8px', borderRadius: 99 }}>
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <h3 style={{ margin: '6px 0 3px', fontSize: 16 }}>{tpl.nameEn}</h3>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>{tpl.descriptionEn}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                      <Sparkles size={11} style={{ marginRight: 4 }} />
                      {tpl.lineageEn}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {tpl.highlights.map((h) => (
                        <span key={h} className="chip" style={{ padding: '4px 8px', fontSize: 10, cursor: 'default' }}>
                          {h}
                        </span>
                      ))}
                    </div>
                    {!isActive && (
                      <button
                        className="btn btn-lime"
                        style={{ width: '100%', marginTop: 12 }}
                        disabled={switchingId === tpl.id}
                        onClick={() => selectTrustedProgram(tpl)}
                      >
                        <Dumbbell size={14} /> {switchingId === tpl.id ? 'Activating...' : 'Activate This Program'}
                      </button>
                    )}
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
    </div>
  );
};
