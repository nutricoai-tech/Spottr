export type LlmProviderName = 'openai' | 'anthropic' | 'gemini' | 'openai_compatible';

export interface LlmChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlmResult {
  content: string;
  model: string;
  provider: LlmProviderName;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
}

export interface ActiveLlmConfig {
  provider: LlmProviderName;
  model: string;
  apiKey: string;
  baseUrl?: string;
}

export function getActiveLlmConfig(): ActiveLlmConfig | null {
  const customKey = process.env.LLM_API_KEY?.trim();
  const customUrl = process.env.LLM_BASE_URL?.trim();
  if (customKey && customUrl) {
    return {
      provider: 'openai_compatible',
      apiKey: customKey,
      baseUrl: customUrl.replace(/\/+$/, ''),
      model: process.env.LLM_MODEL?.trim() || 'llama-3.3-70b-versatile',
    };
  }

  // Prioritize Anthropic Claude for 24/7 human-like AI Coach chat when configured
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (anthropicKey) {
    return {
      provider: 'anthropic',
      apiKey: anthropicKey,
      model: process.env.AI_REASONING_MODEL?.trim() || 'claude-sonnet-4-20250514',
    };
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    return {
      provider: 'openai',
      apiKey: openaiKey,
      baseUrl: 'https://api.openai.com/v1',
      model: process.env.AI_FAST_MODEL?.trim() || 'gpt-4o-mini',
    };
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    return {
      provider: 'gemini',
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL?.trim() || 'gemini-flash-latest',
    };
  }

  return null;
}

function estimateCostUsd(provider: LlmProviderName, inputTokens: number, outputTokens: number): number {
  const rates: Record<LlmProviderName, { inPer1M: number; outPer1M: number }> = {
    openai: { inPer1M: 0.15, outPer1M: 0.6 },
    anthropic: { inPer1M: 0.8, outPer1M: 4.0 },
    gemini: { inPer1M: 0.15, outPer1M: 0.6 },
    openai_compatible: { inPer1M: 0.2, outPer1M: 0.6 },
  };
  const r = rates[provider];
  return Number((((inputTokens * r.inPer1M) + (outputTokens * r.outPer1M)) / 1_000_000).toFixed(6));
}

// Remember the last known-good Gemini model across requests so we hit it in 1 fast call
let cachedWorkingGeminiModel: string | null = null;

export async function generateLiveLlmReply(params: {
  systemPrompt: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  userMessage: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<LlmResult | null> {
  const config = getActiveLlmConfig();
  if (!config) return null;

  const { systemPrompt, history, userMessage, temperature = 0.82, maxTokens = 650, timeoutMs = 25000 } = params;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    if (config.provider === 'openai' || config.provider === 'openai_compatible') {
      const messages: LlmChatMessage[] = [
        { role: 'system', content: systemPrompt },
        ...history,
        { role: 'user', content: userMessage },
      ];
      const resp = await fetch(`${config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages,
          temperature,
          max_tokens: maxTokens,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        throw new Error(`${config.provider} HTTP ${resp.status}: ${errText.slice(0, 200)}`);
      }

      const data: any = await resp.json();
      const content = String(data?.choices?.[0]?.message?.content ?? '').trim();
      if (!content) return null;

      const inputTokens = Number(data?.usage?.prompt_tokens ?? 0);
      const outputTokens = Number(data?.usage?.completion_tokens ?? 0);
      return {
        content,
        model: String(data?.model || config.model),
        provider: config.provider,
        inputTokens,
        outputTokens,
        estimatedCostUsd: estimateCostUsd(config.provider, inputTokens, outputTokens),
      };
    }

    if (config.provider === 'anthropic') {
      const messages = [
        ...history.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user' as const, content: userMessage },
      ];
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: config.model,
          max_tokens: maxTokens,
          temperature,
          system: systemPrompt,
          messages,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        throw new Error(`anthropic HTTP ${resp.status}: ${errText.slice(0, 200)}`);
      }

      const data: any = await resp.json();
      const content = Array.isArray(data?.content)
        ? data.content
            .filter((b: any) => b?.type === 'text')
            .map((b: any) => b.text)
            .join('\n')
            .trim()
        : '';
      if (!content) return null;

      const inputTokens = Number(data?.usage?.input_tokens ?? 0);
      const outputTokens = Number(data?.usage?.output_tokens ?? 0);
      return {
        content,
        model: String(data?.model || config.model),
        provider: 'anthropic',
        inputTokens,
        outputTokens,
        estimatedCostUsd: estimateCostUsd('anthropic', inputTokens, outputTokens),
      };
    }

    // Google Gemini — prioritize high-RPM Flash models, allow generous output budget for thinking tokens, and retry once on 429/503
    const contents = [
      ...history.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      { role: 'user', parts: [{ text: userMessage }] },
    ];
    const candidateModels = Array.from(
      new Set(
        [
          cachedWorkingGeminiModel,
          config.model,
          'gemini-flash-latest',
          'gemini-2.5-flash',
          'gemini-2.5-flash-lite',
        ].filter((m): m is string => Boolean(m)),
      ),
    );

    const callGeminiModel = async (modelName: string) => {
      const cleanModel = modelName.replace(/^models\//, '');
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(config.apiKey)}`;
      const buildPayload = (disableThinking: boolean) =>
        JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature,
            maxOutputTokens: Math.max(maxTokens, 800),
            ...(disableThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          },
        });

      const sendReq = (payload: string) =>
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          signal: controller.signal,
        });

      // Disable hidden thinking tokens so Gemini 2.5 Flash replies in ~1-2s instead of spending 20s+ thinking
      let payload = buildPayload(true);
      let resp = await sendReq(payload);

      // If a model does not support thinkingConfig (HTTP 400), retry cleanly without it
      if (resp.status === 400) {
        payload = buildPayload(false);
        resp = await sendReq(payload);
      }

      // Retry once after a brief backoff on transient free-tier rate limits / overload
      if (resp.status === 429 || resp.status === 503) {
        await new Promise((r) => setTimeout(r, 1200));
        resp = await sendReq(payload);
      }

      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        throw new Error(`gemini (${cleanModel}) HTTP ${resp.status}: ${errText.slice(0, 220)}`);
      }

      const data: any = await resp.json();
      const rawContent = String(
        data?.candidates?.[0]?.content?.parts
          ?.filter((p: any) => !p?.thought)
          ?.map((p: any) => p?.text ?? '')
          .join('\n') ?? '',
      ).trim();
      const content = rawContent.replace(/\*\*(.*?)\*\*/g, '$1').trim();
      if (!content) {
        throw new Error(`gemini (${cleanModel}) returned empty content`);
      }

      cachedWorkingGeminiModel = cleanModel;
      const inputTokens = Number(data?.usageMetadata?.promptTokenCount ?? 0);
      const outputTokens = Number(data?.usageMetadata?.candidatesTokenCount ?? 0);
      return {
        content,
        model: cleanModel,
        provider: 'gemini' as const,
        inputTokens,
        outputTokens,
        estimatedCostUsd: estimateCostUsd('gemini', inputTokens, outputTokens),
      };
    };

    let lastGeminiErr: Error | null = null;
    for (const modelName of candidateModels) {
      try {
        return await callGeminiModel(modelName);
      } catch (err) {
        lastGeminiErr = err instanceof Error ? err : new Error(String(err));
      }
    }

    // Last-resort auto-discovery from Google's live models list
    try {
      const listResp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(config.apiKey)}`,
        { signal: controller.signal },
      );
      if (listResp.ok) {
        const listData: any = await listResp.json();
        const available: string[] = (listData?.models || [])
          .filter((m: any) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
          .map((m: any) => String(m.name || '').replace(/^models\//, ''))
          .filter((n: string) => n.includes('gemini') && n.includes('flash'));
        for (const discovered of available.slice(0, 3)) {
          if (candidateModels.includes(discovered)) continue;
          try {
            return await callGeminiModel(discovered);
          } catch (err) {
            lastGeminiErr = err instanceof Error ? err : new Error(String(err));
          }
        }
      }
    } catch {
      // ignore discovery errors and throw lastGeminiErr
    }

    if (lastGeminiErr) throw lastGeminiErr;
    return null;
  } catch (err) {
    console.warn('[AthleOS LLM] Falling back to grounded local coach:', err instanceof Error ? err.message : String(err));
    return null;
  } finally {
    clearTimeout(timer);
  }
}
