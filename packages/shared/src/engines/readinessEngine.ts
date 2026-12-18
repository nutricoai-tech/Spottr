import type { ReadinessBand, RecoveryDailyMetric } from '../types/index.js';

export interface ReadinessInput {
  userId: string;
  metricDate: string;
  source: 'apple_health' | 'health_connect' | 'manual';
  sleepMinutes: number;
  sleepQualityPct?: number;
  restingHr: number;
  hrvMs: number;
  steps: number;
  subjectiveEnergy: number; // 1..5
  subjectiveSoreness: number; // 1..5 (5 = very sore)
  baselineHrvMs?: number;
  baselineRestingHr?: number;
}

export function computeReadiness(input: ReadinessInput): RecoveryDailyMetric {
  const baselineHrv = input.baselineHrvMs ?? 60;
  const baselineRhr = input.baselineRestingHr ?? 58;

  // Sleep score (0..35)
  const sleepHours = input.sleepMinutes / 60;
  const sleepScore = Math.max(0, Math.min(35, ((sleepHours - 3.5) / 4.5) * 35));

  // HRV score (0..25)
  const hrvRatio = input.hrvMs / Math.max(20, baselineHrv);
  const hrvScore = Math.max(0, Math.min(25, hrvRatio * 20));

  // Resting HR score (0..15) — lower than baseline is better
  const rhrDelta = baselineRhr - input.restingHr;
  const rhrScore = Math.max(0, Math.min(15, 10 + rhrDelta * 1.2));

  // Subjective energy (0..15) & soreness inverse (0..10)
  const energyScore = ((Math.max(1, Math.min(5, input.subjectiveEnergy)) - 1) / 4) * 15;
  const sorenessScore = ((5 - Math.max(1, Math.min(5, input.subjectiveSoreness))) / 4) * 10;

  const rawScore = Math.round(sleepScore + hrvScore + rhrScore + energyScore + sorenessScore);
  const readinessScore = Math.max(0, Math.min(100, rawScore));

  let readinessBand: ReadinessBand;
  let recommendedVolumeScale: number;
  let actionPromptEn: string;
  let actionPromptAr: string;

  if (readinessScore >= 70) {
    readinessBand = 'green';
    recommendedVolumeScale = 1.0;
    actionPromptEn = 'Green readiness — push full prescribed sets and target progression.';
    actionPromptAr = 'جاهزية ممتازة — نفّذ جميع الجولات المقررة واستهدف التدرج في الأوزان.';
  } else if (readinessScore >= 45) {
    readinessBand = 'amber';
    recommendedVolumeScale = 0.8;
    actionPromptEn = 'Moderate recovery — keep working weights, trim working volume by 20%.';
    actionPromptAr = 'استشفاء متوسط — حافظ على الأوزان وخفّض حجم الجولات بنسبة ٢٠٪.';
  } else {
    readinessBand = 'red';
    recommendedVolumeScale = 0.65;
    actionPromptEn = 'Low recovery detected — switch to 20-min mobility or cap volume at -35%.';
    actionPromptAr = 'استشفاء منخفض — يفضّل جلسة إطالة وحركة لمدة ٢٠ دقيقة أو تقليص الحجم بنسبة ٣٥٪.';
  }

  return {
    id: `rec-${input.userId}-${input.metricDate}`,
    userId: input.userId,
    metricDate: input.metricDate,
    source: input.source,
    sleepMinutes: input.sleepMinutes,
    sleepQualityPct: input.sleepQualityPct ?? Math.min(98, Math.round((sleepHours / 8) * 90)),
    restingHr: input.restingHr,
    hrvMs: input.hrvMs,
    steps: input.steps,
    subjectiveEnergy: input.subjectiveEnergy,
    subjectiveSoreness: input.subjectiveSoreness,
    readinessScore,
    readinessBand,
    recommendedVolumeScale,
    actionPromptEn,
    actionPromptAr,
  };
}
