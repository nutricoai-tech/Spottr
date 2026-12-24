import React, { useState } from 'react';
import { CheckCircle2, Download, LogOut, Moon, Scale, Sparkles, Trophy } from 'lucide-react';
import { apiRequest } from '../services/api';
import { WeightChart } from '../components/Visuals';

interface Props {
  ramadanEnabled: boolean;
  progressData: any;
  onToggleRamadan: () => void;
  onOpenCoachSettings: () => void;
  onRerunOnboarding: () => void;
  onSignOut: () => void;
  onRefresh: () => void;
}

export const ProgressScreen: React.FC<Props> = ({
  ramadanEnabled,
  progressData,
  onToggleRamadan,
  onOpenCoachSettings,
  onRerunOnboarding,
  onSignOut,
  onRefresh,
}) => {
  const [weightInput, setWeightInput] = useState('82.1');
  const [checkinResult, setCheckinResult] = useState<any>(null);
  const [runningCheckIn, setRunningCheckIn] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const logWeight = async () => {
    try {
      await apiRequest('/v1/measurements', {
        method: 'POST',
        body: JSON.stringify({ weightKg: Number(weightInput) }),
      });
      setStatusMsg(`Logged ${weightInput} kg — 7-day trend updated.`);
      onRefresh();
    } catch (err: any) {
      setStatusMsg(err?.message || 'Could not log weight right now.');
    }
  };

  const runWeeklyCheckIn = async () => {
    if (runningCheckIn) return;
    setRunningCheckIn(true);
    setStatusMsg('');
    try {
      const res = await apiRequest('/v1/checkins/weekly', {
        method: 'POST',
        body: JSON.stringify({
          energyRating: 4,
          sleepRating: 4,
          sorenessRating: 2,
          mealManageabilityRating: 4,
          nutritionAdherencePct: 88,
        }),
      });
      const checkIn = res?.checkIn ?? res?.checkin ?? res;
      setCheckinResult(checkIn);
      setStatusMsg('Weekly Check-In calculated — review and approve your macro update below.');
      onRefresh();
    } catch (err: any) {
      setStatusMsg(err?.message || 'Weekly Check-In failed — please try again.');
    } finally {
      setRunningCheckIn(false);
    }
  };

  const approveCheckIn = async () => {
    if (!checkinResult) return;
    try {
      await apiRequest(`/v1/checkins/${checkinResult.id}/approve`, { method: 'POST' });
      setStatusMsg('Approved! Weekly calorie & macro targets updated.');
      setCheckinResult({ ...checkinResult, status: 'approved' });
      onRefresh();
    } catch (err: any) {
      setStatusMsg(err?.message || 'Could not approve check-in right now.');
    }
  };

  const exportData = async () => {
    const data = await apiRequest('/v1/users/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spottr-user-export.json';
    a.click();
    setStatusMsg('Exported your full PDPL / GDPR data archive.');
  };

  const weights = progressData?.weights ?? [];
  const prs = progressData?.prs ?? [];

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 16 }}>
      {statusMsg && (
        <div style={{ fontSize: 12, color: 'var(--emerald)', background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.35)', padding: '10px 12px', borderRadius: 12 }}>
          {statusMsg}
        </div>
      )}

      {/* Consistency & Weight Trend SVG Chart */}
      <div className="card card-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 800, letterSpacing: '0.07em' }}>
              ROLLING CONSISTENCY
            </div>
            <div className="display-font tabular" style={{ fontSize: 32, fontWeight: 800, color: 'var(--lime)', lineHeight: 1.1 }}>
              {progressData?.consistencyScore ?? 86}%
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 800, letterSpacing: '0.07em' }}>
              LATEST WEIGHT
            </div>
            <div className="display-font tabular" style={{ fontSize: 24, fontWeight: 800 }}>
              {weights[weights.length - 1]?.weightKg ?? 82.0} kg
            </div>
          </div>
        </div>
        <WeightChart points={weights} />
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
          Note: BMI misclassifies muscular athletes; Spottr tracks 7-day trend weight, strength e1RM, and waist ratios.
        </div>
      </div>

      {/* Log Weight */}
      <div className="card">
        <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Scale size={14} color="var(--lime)" /> Log Morning Weight
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input" type="number" step="0.1" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} />
          <button className="btn btn-lime" onClick={logWeight}>Save</button>
        </div>
      </div>

      {/* 60-Second Weekly Check-In */}
      <div className="card card-blue">
        <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 5 }}>60-Second Weekly Check-In</div>
        <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Deterministic engine evaluates your 7-day trend weight and adherence (≥80% gate) to propose safe calorie adjustments.
        </p>
        <button type="button" className="btn btn-blue" style={{ width: '100%' }} onClick={runWeeklyCheckIn} disabled={runningCheckIn}>
          {runningCheckIn ? 'Calculating Check-In...' : 'Run Weekly Check-In'}
        </button>

        {checkinResult && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
            <div className="tabular" style={{ fontWeight: 800, fontSize: 14, color: 'var(--lime)' }}>
              Proposed Delta: {checkinResult.recommendedCalorieDelta >= 0 ? '+' : ''}
              {checkinResult.recommendedCalorieDelta} kcal/day ({checkinResult.status})
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{checkinResult.rationaleEn}</div>
            {checkinResult.status === 'pending_approval' && (
              <button className="btn btn-lime" style={{ marginTop: 10, width: '100%' }} onClick={approveCheckIn}>
                <CheckCircle2 size={14} /> Approve &amp; Update Targets
              </button>
            )}
          </div>
        )}
      </div>

      {/* Strength PRs */}
      <div className="card">
        <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Trophy size={15} color="var(--lime)" /> Personal Records (Epley e1RM)
        </div>
        {prs.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Complete a workout to unlock your PR trophy wall.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {prs.slice(0, 5).map((pr: any) => (
              <div
                key={pr.id}
                style={{
                  background: 'var(--bg-elevated)',
                  padding: '9px 12px',
                  borderRadius: 11,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                }}
              >
                <span style={{ fontWeight: 700, textTransform: 'capitalize' }}>
                  {pr.exerciseId.replace('ex-', '').replace(/-/g, ' ')}
                </span>
                <span className="tabular" style={{ color: 'var(--lime)', fontWeight: 800 }}>
                  {pr.estimated1RmKg} kg
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Account, Mode & Privacy Controls */}
      <div className="card">
        <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 10 }}>Account, Mode &amp; Privacy</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button className="btn btn-ghost" style={{ justifyContent: 'space-between' }} onClick={onOpenCoachSettings}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Sparkles size={14} color="var(--lime)" /> AI Coach Settings</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Name · Photo · Mood</span>
          </button>
          <button className="btn btn-ghost" style={{ justifyContent: 'space-between' }} onClick={onToggleRamadan}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Moon size={14} color="#F59E0B" /> Ramadan &amp; Fasting Mode</span>
            <strong style={{ color: ramadanEnabled ? 'var(--amber)' : 'var(--text-muted)' }}>
              {ramadanEnabled ? 'ON' : 'OFF'}
            </strong>
          </button>
          <button className="btn btn-ghost" style={{ justifyContent: 'space-between' }} onClick={onRerunOnboarding}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Sparkles size={14} color="var(--lime)" /> Re-run Athlete Onboarding</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Plan Reveal</span>
          </button>
          <button className="btn btn-ghost" style={{ justifyContent: 'space-between' }} onClick={exportData}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Download size={14} color="var(--blue)" /> Export My Data (JSON)</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>PDPL / GDPR</span>
          </button>
          <button className="btn btn-coral" style={{ justifyContent: 'center', marginTop: 4 }} onClick={onSignOut}>
            <LogOut size={14} /> Sign Out (Test Login / Sign Up Flow)
          </button>
        </div>
      </div>
    </div>
  );
};
