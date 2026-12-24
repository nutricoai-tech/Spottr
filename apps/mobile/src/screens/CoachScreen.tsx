import React, { useEffect, useRef, useState } from 'react';
import { Brain, CheckCircle2, ImagePlus, Mic, MicOff, Send, ShieldAlert, SlidersHorizontal, Square, Trash2, Volume2, VolumeX, X, XCircle } from 'lucide-react';
import type { CoachActionProposal, CoachMemory, CoachMessage, CoachPersonality } from '@athleos/shared';
import { apiRequest } from '../services/api';
import {
  getVoiceCoachEnabled,
  isSttSupported,
  setVoiceCoachEnabled,
  speakCoachCue,
  startVoiceRecognition,
  stopCoachSpeech,
  type VoiceRecognitionHandle,
} from '../services/voiceCoach';
import { COACH_AVATARS, COACH_PERSONALITIES, CoachAvatar } from '../components/CoachAvatar';

interface Persona {
  coachName: string;
  coachAvatar: string;
  coachPersonality: CoachPersonality;
}

interface Props {
  messages: CoachMessage[];
  memories: CoachMemory[];
  proposals: CoachActionProposal[];
  persona: Persona;
  initialOpenStudio?: boolean;
  onStudioOpened?: () => void;
  onRefresh: () => void;
}

export const CoachScreen: React.FC<Props> = ({
  messages,
  memories,
  proposals,
  persona,
  initialOpenStudio,
  onStudioOpened,
  onRefresh,
}) => {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showMemories, setShowMemories] = useState(false);
  const [showStudio, setShowStudio] = useState(Boolean(initialOpenStudio));
  const [voiceOn, setVoiceOn] = useState<boolean>(() => getVoiceCoachEnabled());
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<VoiceRecognitionHandle | null>(null);
  const lastSpokenIdRef = useRef<string | null>(null);

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    setVoiceCoachEnabled(next);
    if (!next) {
      stopCoachSpeech();
      setSpeakingMsgId(null);
    } else {
      speakCoachCue(`Voice coach active. ${persona.coachName} is in your ear.`, {
        personality: persona.coachPersonality,
      });
    }
  };

  // Auto-speak the latest assistant message when Voice Coach is enabled
  useEffect(() => {
    if (!voiceOn || !messages.length) return;
    const latest = messages[messages.length - 1];
    if (latest.role !== 'assistant' || latest.id === lastSpokenIdRef.current) return;
    lastSpokenIdRef.current = latest.id;
    speakCoachCue(latest.content, {
      personality: persona.coachPersonality,
      onStart: () => setSpeakingMsgId(latest.id),
      onEnd: () => setSpeakingMsgId((cur) => (cur === latest.id ? null : cur)),
    });
  }, [messages, voiceOn, persona.coachPersonality]);

  // Cleanup speech & mic on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      stopCoachSpeech();
    };
  }, []);

  const toggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      setListening(false);
      setInterimTranscript('');
      return;
    }
    setVoiceNotice(null);
    stopCoachSpeech();
    setSpeakingMsgId(null);

    const handle = startVoiceRecognition({
      lang: 'en-US',
      onInterim: (text) => setInterimTranscript(text),
      onFinal: (finalText) => {
        setListening(false);
        setInterimTranscript('');
        recognitionRef.current = null;
        if (!voiceOn) {
          setVoiceOn(true);
          setVoiceCoachEnabled(true);
        }
        sendMessage(finalText);
      },
      onError: (reason) => {
        setVoiceNotice(reason);
        setListening(false);
        setInterimTranscript('');
        recognitionRef.current = null;
      },
      onEnd: () => {
        setListening(false);
        setInterimTranscript('');
        recognitionRef.current = null;
      },
    });
    if (handle) {
      recognitionRef.current = handle;
      setListening(true);
    }
  };

  useEffect(() => {
    if (initialOpenStudio) {
      setShowStudio(true);
      onStudioOpened?.();
    }
  }, [initialOpenStudio]);

  // Studio draft state
  const [draftName, setDraftName] = useState(persona.coachName);
  const [draftAvatar, setDraftAvatar] = useState(persona.coachAvatar);
  const [draftPersonality, setDraftPersonality] = useState<CoachPersonality>(persona.coachPersonality);
  const [savingPersona, setSavingPersona] = useState(false);

  useEffect(() => {
    setDraftName(persona.coachName);
    setDraftAvatar(persona.coachAvatar);
    setDraftPersonality(persona.coachPersonality);
  }, [persona.coachName, persona.coachAvatar, persona.coachPersonality]);

  const activePersonalityMeta =
    COACH_PERSONALITIES.find((p) => p.id === persona.coachPersonality) ?? COACH_PERSONALITIES[2];

  const savePersona = async (overrides?: Partial<Persona>) => {
    setSavingPersona(true);
    try {
      await apiRequest('/v1/coach/persona', {
        method: 'PATCH',
        body: JSON.stringify({
          coachName: overrides?.coachName ?? draftName,
          coachAvatar: overrides?.coachAvatar ?? draftAvatar,
          coachPersonality: overrides?.coachPersonality ?? draftPersonality,
        }),
      });
      if (!overrides) setShowStudio(false);
      onRefresh();
    } finally {
      setSavingPersona(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await apiRequest('/v1/coach/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text, locale: 'en' }),
      });
      setInput('');
      onRefresh();
    } finally {
      setSending(false);
    }
  };

  const resolveProposal = async (proposalId: string, decision: 'approved' | 'rejected') => {
    await apiRequest(`/v1/coach/actions/${proposalId}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    });
    onRefresh();
  };

  const deleteMemory = async (id: string) => {
    await apiRequest(`/v1/coach/memories/${id}`, { method: 'DELETE' });
    onRefresh();
  };

  const quickPrompts = [
    "Can I earn a cheat meal this week?",
    "I'm feeling lazy, might skip the gym",
    'Hype me up for a PR today!',
    'I only have 30 minutes today',
    'The bench is taken, swap exercise',
    'I am at a restaurant, help my macros',
    'I have sharp pain in my lower back',
  ];

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
      {/* Live Human Coach Identity Header */}
      <div className="card card-hero" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <CoachAvatar avatar={persona.coachAvatar} size={44} online />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span className="display-font" style={{ fontWeight: 800, fontSize: 16 }}>
                {persona.coachName}
              </span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: 99,
                  background: `${activePersonalityMeta.color}22`,
                  color: activePersonalityMeta.color,
                  border: `1px solid ${activePersonalityMeta.color}55`,
                  whiteSpace: 'nowrap',
                }}
              >
                {activePersonalityMeta.label}
              </span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activePersonalityMeta.statusLine}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6, width: '100%' }}>
          <button
            type="button"
            className={`chip ${voiceOn ? 'active' : ''}`}
            style={{ padding: '7px 6px', fontSize: 11, justifyContent: 'center', minWidth: 0, whiteSpace: 'nowrap' }}
            onClick={toggleVoice}
            title="Toggle Hands-Free Spoken Coach Replies"
          >
            {voiceOn ? <Volume2 size={13} /> : <VolumeX size={13} />} {voiceOn ? 'Voice' : 'Muted'}
          </button>
          <button
            type="button"
            className={`chip ${showStudio ? 'active' : ''}`}
            style={{ padding: '7px 6px', fontSize: 11, justifyContent: 'center', minWidth: 0, whiteSpace: 'nowrap' }}
            onClick={() => setShowStudio((s) => !s)}
            title="Coach Settings: Name, Photo & Personality"
          >
            <SlidersHorizontal size={13} /> Settings
          </button>
          <button
            type="button"
            className={`chip ${showMemories ? 'active' : ''}`}
            style={{ padding: '7px 6px', fontSize: 11, justifyContent: 'center', minWidth: 0, whiteSpace: 'nowrap' }}
            onClick={() => setShowMemories((m) => !m)}
            title="Coach Memory"
          >
            <Brain size={13} /> Memory ({memories.length})
          </button>
        </div>
      </div>

      {/* Coach Identity Studio (Name, Avatar / Photo Upload, 6 Personalities) */}
      {showStudio && (
        <div className="card card-blue animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--blue)', letterSpacing: '0.08em' }}>
                COACH IDENTITY STUDIO
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>Build Your Personal Coach</div>
            </div>
            <button className="btn btn-ghost" style={{ padding: 6 }} onClick={() => setShowStudio(false)}>
              <X size={15} />
            </button>
          </div>

          {/* Custom Name */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 5 }}>
              Coach Name
            </label>
            <input
              className="input"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Name your coach (e.g. Coach Marcus, Tariq, Nadia...)"
            />
          </div>

          {/* Avatar Picker + Custom Photo Upload */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>Choose Portrait or Upload Photo</label>
              <label
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: 'var(--lime)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <ImagePlus size={13} /> Upload Photo
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoUpload} />
              </label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
              {COACH_AVATARS.map((av) => {
                const selected = draftAvatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      setDraftAvatar(av.id);
                      if (!draftName || COACH_AVATARS.some((a) => a.defaultName === draftName)) {
                        setDraftName(av.defaultName);
                      }
                    }}
                    style={{
                      background: 'none',
                      border: selected ? '2px solid var(--lime)' : '2px solid transparent',
                      borderRadius: '50%',
                      padding: 2,
                      cursor: 'pointer',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <CoachAvatar avatar={av.id} size={42} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personality Cards with Sample Voice */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
              Personality &amp; Coaching Style
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {COACH_PERSONALITIES.map((p) => {
                const selected = draftPersonality === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setDraftPersonality(p.id)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 13,
                      cursor: 'pointer',
                      background: selected ? `${p.color}18` : 'var(--bg-elevated)',
                      border: `1px solid ${selected ? p.color : 'var(--border-subtle)'}`,
                      color: 'var(--text-primary)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 13, color: selected ? p.color : 'var(--text-primary)' }}>{p.label}</strong>
                      <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{p.vibe}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4, fontStyle: 'italic' }}>
                      {p.sample}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button className="btn btn-lime" style={{ width: '100%', padding: 13 }} disabled={savingPersona} onClick={() => savePersona()}>
            {savingPersona ? 'Saving...' : `Save ${draftName || 'My Coach'}`}
          </button>
        </div>
      )}

      {/* Editable Coach Memory Drawer */}
      {showMemories && (
        <div className="card card-blue animate-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--blue)' }}>
              What {persona.coachName} Remembers About You
            </span>
            <button className={`chip ${voiceOn ? 'active' : ''}`} onClick={() => setVoiceOn((v) => !v)}>
              <Volume2 size={12} /> {voiceOn ? 'Voice On' : 'Voice Off'}
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {memories.map((mem) => (
              <div
                key={mem.id}
                style={{
                  background: 'var(--bg-elevated)',
                  padding: '8px 10px',
                  borderRadius: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12,
                }}
              >
                <span>
                  <strong style={{ color: 'var(--lime)' }}>[{mem.category}]</strong> {mem.factText || (mem as any).fact}
                </span>
                <button className="btn btn-coral" style={{ padding: '4px 7px' }} onClick={() => deleteMemory(mem.id)}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {messages.map((msg) => {
          const embedded = msg.proposal || (msg as any).actionProposal;
          const proposal = embedded?.id
            ? proposals.find((p) => p.id === embedded.id) || embedded
            : proposals.find((p) => p.id === (msg as any).actionProposalId);
          const isUser = msg.role === 'user';
          const isSafety = Boolean(msg.safetyTriggered || (msg as any).safetyFlagged);
          return (
            <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                {!isUser && <CoachAvatar avatar={persona.coachAvatar} size={30} />}
                <div
                  style={{
                    maxWidth: '82%',
                    background: isUser ? 'var(--lime)' : 'var(--bg-surface)',
                    color: isUser ? 'var(--lime-ink)' : 'var(--text-primary)',
                    border: isSafety ? '1px solid var(--coral)' : '1px solid var(--border-subtle)',
                    borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    padding: '10px 13px',
                    fontSize: 13,
                    lineHeight: 1.55,
                    fontWeight: isUser ? 600 : 400,
                  }}
                >
                  {!isUser && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: activePersonalityMeta.color }}>
                        {persona.coachName}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (speakingMsgId === msg.id) {
                            stopCoachSpeech();
                            setSpeakingMsgId(null);
                          } else {
                            speakCoachCue(msg.content, {
                              personality: persona.coachPersonality,
                              onStart: () => setSpeakingMsgId(msg.id),
                              onEnd: () => setSpeakingMsgId((cur) => (cur === msg.id ? null : cur)),
                            });
                          }
                        }}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: speakingMsgId === msg.id ? 'var(--lime)' : 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: 2,
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                        title={speakingMsgId === msg.id ? 'Stop speaking' : 'Listen to coach reply'}
                        aria-label={speakingMsgId === msg.id ? 'Stop speaking' : 'Listen to coach reply'}
                      >
                        {speakingMsgId === msg.id ? <Square size={11} /> : <Volume2 size={12} />}
                      </button>
                    </div>
                  )}
                  {isSafety && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--coral)', fontWeight: 800, marginBottom: 6 }}>
                      <ShieldAlert size={14} /> SAFETY GUARDRAIL
                    </div>
                  )}
                  {msg.content}
                </div>
              </div>

              {proposal && (
                <div
                  className="card card-hero"
                  style={{ marginLeft: 38, borderColor: proposal.status === 'approved' ? 'var(--emerald)' : 'var(--lime)' }}
                >
                  <div style={{ fontSize: 10, fontWeight: 800, color: proposal.status === 'approved' ? 'var(--emerald)' : 'var(--lime)', letterSpacing: '0.07em' }}>
                    {proposal.status === 'pending' ? `${persona.coachName.toUpperCase()} PROPOSES AN EDIT` : `ACTION ${proposal.status.toUpperCase()}`}
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 14, marginTop: 4 }}>{proposal.titleEn}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {proposal.proposedStateSummary || (proposal as any).summaryEn}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                    {proposal.explanationEn || (proposal as any).rationaleEn}
                  </div>
                  {proposal.status === 'pending' && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <button type="button" className="btn btn-lime" style={{ flex: 1 }} onClick={() => resolveProposal(proposal.id, 'approved')}>
                        <CheckCircle2 size={14} /> Approve &amp; Apply
                      </button>
                      <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => resolveProposal(proposal.id, 'rejected')}>
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {sending && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: activePersonalityMeta.color }}>
            <CoachAvatar avatar={persona.coachAvatar} size={26} />
            <span>{persona.coachName} is typing...</span>
          </div>
        )}
      </div>

      {/* Live Mic Listening / Notice Banner */}
      {(listening || voiceNotice) && (
        <div
          className="card"
          style={{
            padding: '8px 12px',
            borderColor: listening ? 'var(--lime)' : 'var(--coral)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 12,
          }}
        >
          <span style={{ color: listening ? 'var(--lime)' : 'var(--coral)', fontWeight: 700 }}>
            {listening
              ? interimTranscript
                ? `Listening: "${interimTranscript}"`
                : `Listening to you... speak now for ${persona.coachName}`
              : voiceNotice}
          </span>
          {listening && (
            <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11 }} onClick={toggleMic}>
              Stop
            </button>
          )}
        </div>
      )}

      {/* Chat Composer with Hands-Free Mic */}
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <button
          type="button"
          className={`btn ${listening ? 'btn-coral' : 'btn-ghost'}`}
          style={{ padding: '0 12px', flexShrink: 0 }}
          onClick={toggleMic}
          disabled={sending}
          title={isSttSupported() ? 'Hands-free voice mic' : 'Voice mic (Chrome/Safari)'}
          aria-label="Hands-free voice microphone"
        >
          {listening ? <MicOff size={15} /> : <Mic size={15} />}
        </button>
        <input
          className="input"
          placeholder={listening ? 'Listening...' : `Message or talk to ${persona.coachName}...`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
        />
        <button className="btn btn-lime" disabled={sending} onClick={() => sendMessage(input)}>
          <Send size={15} />
        </button>
      </div>
    </div>
  );
};
