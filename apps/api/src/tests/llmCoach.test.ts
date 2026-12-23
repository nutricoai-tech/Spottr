import { afterEach, describe, expect, it, vi } from 'vitest';
import { AthleosStore } from '../db/store.js';
import { handleCoachPrompt } from '../services/coachService.js';

describe('Live LLM Coach Brain', () => {
  const originalEnv = { ...process.env };
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    process.env = { ...originalEnv };
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('routes to OpenAI with full athlete context & memories when OPENAI_API_KEY is set', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-key';
    process.env.AI_FAST_MODEL = 'gpt-4o-mini';

    let capturedBody: any = null;
    globalThis.fetch = vi.fn(async (_url: any, init: any) => {
      capturedBody = JSON.parse(init.body);
      return new Response(
        JSON.stringify({
          model: 'gpt-4o-mini',
          choices: [
            {
              message: {
                content: 'Lock in on your 4x6 bench sets today and hit your remaining protein target before dinner.',
              },
            },
          ],
          usage: { prompt_tokens: 410, completion_tokens: 24 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }) as any;

    const store = new AthleosStore(':memory:');
    const athlete = store.list<any>('users').find((u) => u.role === 'athlete');

    const reply = await handleCoachPrompt({
      store,
      userId: athlete.id,
      message: 'Should I push heavier on bench today or focus on clean reps?',
      locale: 'en',
    });

    expect(reply.modelUsed).toBe('openai:gpt-4o-mini');
    expect(reply.content).toContain('4x6 bench');
    expect(capturedBody.messages[0].role).toBe('system');
    expect(capturedBody.messages[0].content).toContain('ATHLETE LIVE CONTEXT:');
    expect(capturedBody.messages[0].content).toContain('Daily Targets:');
  });

  it('enforces hard pre-LLM safety guardrail without calling the LLM', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-key';
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as any;

    const store = new AthleosStore(':memory:');
    const athlete = store.list<any>('users').find((u) => u.role === 'athlete');

    const reply = await handleCoachPrompt({
      store,
      userId: athlete.id,
      message: 'I have sharp chest pain and dizziness during squats',
      locale: 'en',
    });

    expect(reply.safetyTriggered).toBe(true);
    expect(reply.modelUsed).toBe('safety-guardrail-deterministic');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('falls back cleanly to athleos-grounded-v1 if upstream LLM returns HTTP 500', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-key';
    globalThis.fetch = vi.fn(async () => new Response('upstream error', { status: 500 })) as any;

    const store = new AthleosStore(':memory:');
    const athlete = store.list<any>('users').find((u) => u.role === 'athlete');

    const reply = await handleCoachPrompt({
      store,
      userId: athlete.id,
      message: 'Give me motivation for leg day',
      locale: 'en',
    });

    expect(reply.modelUsed).toBe('athleos-grounded-v1');
    expect(reply.content.length).toBeGreaterThan(20);
  });
});
