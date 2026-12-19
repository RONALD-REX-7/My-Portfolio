import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  consumeVortexSse,
  normalizeVortexBaseUrl,
  streamPortfolioVortexChat,
} from '../../src/lib/vortexClient';

function streamFromStrings(chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const c of chunks) controller.enqueue(encoder.encode(c));
      controller.close();
    },
  });
}

describe('Portfolio VORTEX Public Mode client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes valid HTTP/HTTPS URLs and rejects invalid/unsafe schemes', () => {
    expect(normalizeVortexBaseUrl('https://vortex-ai.workers.dev/')).toBe(
      'https://vortex-ai.workers.dev',
    );
    expect(normalizeVortexBaseUrl('javascript:alert(1)')).toBe('');
    expect(normalizeVortexBaseUrl('')).toBe('');
  });

  it('reports not-configured gracefully when PUBLIC_VORTEX_URL is empty', async () => {
    let errCode = '';
    await streamPortfolioVortexChat({
      baseUrl: '',
      sessionId: 'pf-1',
      turnstileToken: '',
      messages: [{ role: 'user', content: 'Hi' }],
      callbacks: {
        onDelta: () => {},
        onComplete: () => {},
        onError: (e) => {
          errCode = e.code;
        },
      },
    });
    expect(errCode).toBe('not-configured');
  });

  it('streams SSE deltas and completion cleanly, and detects premature EOF', async () => {
    const deltas: string[] = [];
    let provider = '';
    await consumeVortexSse(
      streamFromStrings([
        'event: delta\r\ndata: {"text":"Hello "}\r\n\r\n',
        'event: delta\r\ndata: {"text":"Ronald"}\r\n\r\n',
        'event: complete\r\ndata: {"provider":"workers-ai","model":"llama"}\r\n\r\n',
        'event: done\r\ndata: {"status":"completed"}\r\n\r\n',
      ]),
      {
        onDelta: (t) => deltas.push(t),
        onComplete: (m) => {
          provider = m.provider;
        },
        onError: () => {
          throw new Error('Unexpected error');
        },
      },
    );
    expect(deltas.join('')).toBe('Hello Ronald');
    expect(provider).toBe('workers-ai');

    let eofCode = '';
    await consumeVortexSse(
      streamFromStrings(['event: delta\ndata: {"text":"Partial"}\n\n']),
      {
        onDelta: () => {},
        onComplete: () => {},
        onError: (e) => {
          eofCode = e.code;
        },
      },
    );
    expect(eofCode).toBe('premature-eof');
  });
});
