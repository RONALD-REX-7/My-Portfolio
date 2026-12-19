export interface VortexChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface VortexStreamCallbacks {
  onDelta: (text: string) => void;
  onComplete: (meta: { provider: string; model: string }) => void;
  onError: (err: { message: string; code: string; partial: boolean }) => void;
  onCancel?: () => void;
}

export function normalizeVortexBaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function parseSseBlock(block: string): { event: string; data: string } | null {
  const lines = block.split(/\r?\n/);
  let eventName = 'message';
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.length === 0 || line.startsWith(':')) continue;
    const colonIdx = line.indexOf(':');
    const field = colonIdx === -1 ? line : line.slice(0, colonIdx);
    const rawVal = colonIdx === -1 ? '' : line.slice(colonIdx + 1);
    const value = rawVal.startsWith(' ') ? rawVal.slice(1) : rawVal;

    if (field === 'event') eventName = value.trim();
    else if (field === 'data') dataLines.push(value);
  }

  if (dataLines.length === 0) return null;
  return { event: eventName, data: dataLines.join('\n') };
}

export async function consumeVortexSse(
  body: ReadableStream<Uint8Array>,
  callbacks: VortexStreamCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let settled = false;
  let receivedComplete = false;
  let receivedDelta = false;

  const fail = (message: string, code: string, partial: boolean) => {
    if (settled) return;
    settled = true;
    callbacks.onError({ message, code, partial });
  };

  const handleBlock = (block: string) => {
    if (settled) return;
    const parsed = parseSseBlock(block);
    if (!parsed) return;

    let payload: Record<string, unknown>;
    try {
      const json = JSON.parse(parsed.data) as unknown;
      if (!json || typeof json !== 'object') throw new Error('non-object');
      payload = json as Record<string, unknown>;
    } catch {
      fail('Malformed response event from VORTEX.', 'malformed-event', receivedDelta);
      return;
    }

    switch (parsed.event) {
      case 'delta':
        if (typeof payload.text === 'string' && payload.text.length > 0) {
          receivedDelta = true;
          callbacks.onDelta(payload.text);
        }
        break;
      case 'complete':
        if (!settled) {
          receivedComplete = true;
          settled = true;
          callbacks.onComplete({
            provider: typeof payload.provider === 'string' ? payload.provider : 'unknown',
            model: typeof payload.model === 'string' ? payload.model : 'unknown',
          });
        }
        break;
      case 'error':
        fail(
          typeof payload.message === 'string' ? payload.message : 'Stream interrupted.',
          typeof payload.code === 'string' ? payload.code : 'stream-error',
          payload.partial === true || receivedDelta,
        );
        break;
      case 'done':
        if (!settled && !receivedComplete) {
          fail('Stream ended before completion.', 'premature-done', receivedDelta);
        }
        break;
    }
  };

  try {
    while (!settled) {
      if (signal?.aborted) {
        settled = true;
        await reader.cancel('client-cancelled').catch(() => undefined);
        callbacks.onCancel?.();
        return;
      }
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? '';
      for (const b of blocks) {
        if (b.trim().length > 0) handleBlock(b);
        if (settled) break;
      }
    }

    buffer += decoder.decode();
    if (!settled && buffer.trim().length > 0) {
      handleBlock(buffer);
    }

    if (!settled && !receivedComplete) {
      fail('Connection closed unexpectedly before response completed.', 'premature-eof', receivedDelta);
    }
  } catch (err) {
    if (signal?.aborted || (err instanceof Error && err.name === 'AbortError')) {
      if (!settled) {
        settled = true;
        callbacks.onCancel?.();
      }
      return;
    }
    fail(
      err instanceof Error ? err.message : 'Network error while reading VORTEX stream.',
      'network-error',
      receivedDelta,
    );
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // Ignore
    }
  }
}

export async function streamPortfolioVortexChat(params: {
  baseUrl: string;
  sessionId: string;
  turnstileToken: string;
  preferredLanguage?: string;
  messages: VortexChatMessage[];
  callbacks: VortexStreamCallbacks;
  signal?: AbortSignal;
}): Promise<void> {
  const endpointBase = normalizeVortexBaseUrl(params.baseUrl);
  if (!endpointBase) {
    params.callbacks.onError({
      message: 'VORTEX AI endpoint is not configured on this deployment.',
      code: 'not-configured',
      partial: false,
    });
    return;
  }

  let res: Response;
  try {
    res = await fetch(`${endpointBase}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: params.sessionId,
        turnstileToken: params.turnstileToken,
        preferredLanguage: params.preferredLanguage || undefined,
        messages: params.messages,
      }),
      signal: params.signal,
    });
  } catch (err) {
    if (params.signal?.aborted || (err instanceof Error && err.name === 'AbortError')) {
      params.callbacks.onCancel?.();
      return;
    }
    params.callbacks.onError({
      message: 'Unable to reach VORTEX AI right now. Please try again or use the Contact Form.',
      code: 'fetch-error',
      partial: false,
    });
    return;
  }

  if (!res.ok) {
    let msg = `VORTEX request failed (${res.status})`;
    try {
      const json = (await res.json()) as { error?: unknown };
      if (typeof json.error === 'string') msg = json.error;
    } catch {
      // Ignore parse errors
    }
    params.callbacks.onError({ message: msg, code: `http-${res.status}`, partial: false });
    return;
  }

  const ct = res.headers.get('content-type') ?? '';
  if (!ct.includes('text/event-stream') || !res.body) {
    params.callbacks.onError({
      message: 'Unexpected response format from VORTEX API.',
      code: 'invalid-content-type',
      partial: false,
    });
    return;
  }

  await consumeVortexSse(res.body, params.callbacks, params.signal);
}
