import type { CoachPersonality } from '@athleos/shared';

const VOICE_ENABLED_KEY = 'athleos_voice_coach_enabled_v1';

export function getVoiceCoachEnabled(): boolean {
  try {
    return localStorage.getItem(VOICE_ENABLED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setVoiceCoachEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(VOICE_ENABLED_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSttSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

const PERSONALITY_VOICE_TUNING: Record<CoachPersonality, { rate: number; pitch: number }> = {
  drill_sergeant: { rate: 1.08, pitch: 0.9 },
  high_energy: { rate: 1.12, pitch: 1.08 },
  supportive: { rate: 1.0, pitch: 1.02 },
  strict: { rate: 1.04, pitch: 0.94 },
  technical: { rate: 1.0, pitch: 0.98 },
  calm: { rate: 0.93, pitch: 0.96 },
};

export function stopCoachSpeech(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakCoachCue(
  text: string,
  options: {
    personality?: CoachPersonality;
    lang?: string;
    interrupt?: boolean;
    onStart?: () => void;
    onEnd?: () => void;
  } = {},
): boolean {
  if (!isTtsSupported() || !text.trim()) return false;
  const { personality = 'supportive', lang = 'en-US', interrupt = true, onStart, onEnd } = options;

  try {
    if (interrupt) {
      window.speechSynthesis.cancel();
    }
    const cleanText = text
      .replace(/[*_`#]/g, '')
      .replace(/->/g, 'to')
      .replace(/\s+/g, ' ')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const tuning = PERSONALITY_VOICE_TUNING[personality] ?? { rate: 1.0, pitch: 1.0 };
    utterance.lang = lang;
    utterance.rate = tuning.rate;
    utterance.pitch = tuning.pitch;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()) && /natural|google|samantha|daniel|alex/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function playAudioCue(type: 'tick' | 'go' | 'pr'): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const beep = (freq: number, startOffset: number, duration: number, gainPeak = 0.09) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'pr' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (type === 'tick') {
      beep(660, 0, 0.09, 0.07);
    } else if (type === 'go') {
      beep(880, 0, 0.14, 0.1);
      beep(1174, 0.15, 0.22, 0.11);
    } else {
      // PR fanfare triad
      beep(523.25, 0, 0.12, 0.1);
      beep(659.25, 0.11, 0.12, 0.1);
      beep(783.99, 0.22, 0.24, 0.12);
    }

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 800);
  } catch {
    // ignore audio context errors (e.g. autoplay policy)
  }
}

export interface VoiceRecognitionHandle {
  stop: () => void;
}

export function startVoiceRecognition(callbacks: {
  lang?: string;
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onError?: (reason: string) => void;
  onEnd?: () => void;
}): VoiceRecognitionHandle | null {
  if (!isSttSupported()) {
    callbacks.onError?.('Voice microphone is not supported in this browser. Try Chrome, Edge, or Safari.');
    return null;
  }

  const w = window as any;
  const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
  const rec = new Recognition();
  rec.lang = callbacks.lang || 'en-US';
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let deliveredFinal = false;

  rec.onresult = (event: any) => {
    let interim = '';
    let finalText = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0]?.transcript ?? '';
      if (event.results[i].isFinal) {
        finalText += transcript;
      } else {
        interim += transcript;
      }
    }
    if (interim.trim()) callbacks.onInterim?.(interim.trim());
    if (finalText.trim()) {
      deliveredFinal = true;
      callbacks.onFinal(finalText.trim());
    }
  };

  rec.onerror = (event: any) => {
    const code = event?.error || 'unknown';
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      callbacks.onError?.('Microphone permission denied. Allow mic access in your browser to use Voice Coach.');
    } else if (code === 'no-speech') {
      callbacks.onError?.('No speech detected — tap the mic and speak clearly.');
    } else if (code !== 'aborted') {
      callbacks.onError?.(`Voice input error: ${code}`);
    }
  };

  rec.onend = () => {
    if (!deliveredFinal) {
      callbacks.onEnd?.();
    } else {
      callbacks.onEnd?.();
    }
  };

  try {
    rec.start();
    return {
      stop: () => {
        try {
          rec.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    callbacks.onError?.('Could not start microphone listening.');
    return null;
  }
}
