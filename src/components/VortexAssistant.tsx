import { useEffect, useRef, useState } from 'react';
import { Globe, Send, Sparkles, Square, Trash2, X } from 'lucide-react';
import {
  normalizeVortexBaseUrl,
  streamPortfolioVortexChat,
  type VortexChatMessage,
} from '../lib/vortexClient';

interface UiMessage extends VortexChatMessage {
  id: string;
  provider?: string;
  status?: 'streaming' | 'complete' | 'interrupted' | 'cancelled';
}

interface VortexAssistantProps {
  vortexUrl?: string;
  turnstileSiteKey?: string;
}

const STARTER_PROMPTS = [
  "Summarize Ronald's Embedded Systems & IoT projects",
  'Explain the maturity status of LumaGuard and MINE GUARD',
  'List Ronald’s 4 AWS certifications & NPTEL coursework',
  'Tell me about the TANCAM SOLIDWORKS internship',
];

const LANGUAGES = [
  { code: '', label: 'Auto-detect' },
  { code: 'English', label: 'English' },
  { code: 'Tamil', label: 'Tamil' },
  { code: 'Telugu', label: 'Telugu' },
  { code: 'Japanese', label: 'Japanese' },
  { code: 'French', label: 'French' },
];

export function VortexAssistant({
  vortexUrl = '',
  turnstileSiteKey = '',
}: VortexAssistantProps) {
  const endpointBase = normalizeVortexBaseUrl(vortexUrl);
  const isConfigured = Boolean(endpointBase);

  const [open, setOpen] = useState(false);
  const [sessionId] = useState(() =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `pf-${crypto.randomUUID()}`
      : `pf-${Date.now()}`,
  );
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const abortRef = useRef<AbortController | null>(null);
  const sendingRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest('[data-open-vortex]')) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('rr:open-vortex', onOpen);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('rr:open-vortex', onOpen);
      document.removeEventListener('click', onClick);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Render Cloudflare Turnstile inside drawer when configured & open (retrying briefly if script loads late)
  useEffect(() => {
    if (!open || !isConfigured || !turnstileSiteKey || !turnstileRef.current) return;
    if (widgetIdRef.current) return;

    const tryRender = () => {
      if (widgetIdRef.current || !turnstileRef.current || !window.turnstile) return false;
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        theme: 'auto',
        size: 'compact',
        appearance: 'interaction-only',
        callback: (token: string) => {
          setTurnstileToken(token);
          setError(null);
        },
        'expired-callback': () => setTurnstileToken(''),
      });
      return true;
    };

    if (tryRender()) return;

    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (tryRender() || attempts >= 60) {
        window.clearInterval(timer);
      }
    }, 150);

    return () => window.clearInterval(timer);
  }, [open, isConfigured, turnstileSiteKey]);

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isStreaming || sendingRef.current || !isConfigured) return;
    if (turnstileSiteKey && !turnstileToken) {
      setError('Human verification is still loading. Please wait a moment and try again.');
      setAnnouncement('Human verification is still loading.');
      return;
    }
    sendingRef.current = true;

    setError(null);
    if (!overrideText) setInput('');
    setIsStreaming(true);
    setAnnouncement('VORTEX is generating a response.');

    const userMsg: UiMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      status: 'complete',
    };
    const assistantId = crypto.randomUUID();
    const placeholder: UiMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      status: 'streaming',
    };

    const historyForApi: VortexChatMessage[] = [...messages, userMsg]
      .filter((m) => m.content.trim().length > 0)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg, placeholder]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamPortfolioVortexChat({
        baseUrl: endpointBase,
        sessionId,
        turnstileToken,
        preferredLanguage: language || undefined,
        messages: historyForApi,
        signal: controller.signal,
        callbacks: {
          onDelta: (delta) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + delta } : m)),
            );
          },
          onComplete: ({ provider }) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, status: 'complete', provider } : m,
              ),
            );
            setAnnouncement('VORTEX response complete.');
          },
          onError: ({ message }) => {
            setError(message);
            setAnnouncement('VORTEX response interrupted.');
            setMessages((prev) =>
              prev
                .map((m) => (m.id === assistantId ? { ...m, status: 'interrupted' as const } : m))
                .filter((m) => !(m.id === assistantId && m.content.trim().length === 0)),
            );
          },
          onCancel: () => {
            setAnnouncement('VORTEX response cancelled.');
            setMessages((prev) =>
              prev
                .map((m) => (m.id === assistantId ? { ...m, status: 'cancelled' as const } : m))
                .filter((m) => !(m.id === assistantId && m.content.trim().length === 0)),
            );
          },
        },
      });
    } finally {
      sendingRef.current = false;
      abortRef.current = null;
      setIsStreaming(false);
      setTurnstileToken('');
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    }
  };

  return (
    <>
      {/* Floating VORTEX Launcher */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Open VORTEX AI portfolio assistant"
        className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full border border-[var(--gold)] bg-[var(--navy-surface)] px-4 py-3 text-xs font-semibold text-white shadow-[var(--shadow-lg)] transition hover:bg-[var(--blue-accent-hover)] sm:right-6 sm:bottom-6"
      >
        <Sparkles className="h-4 w-4 text-[var(--gold)]" aria-hidden="true" />
        <span>Ask VORTEX</span>
      </button>

      {/* Accessible Responsive Chat Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end bg-black/45 p-0 sm:p-5"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setOpen(false);
              launcherRef.current?.focus();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="vortex-drawer-title"
            className="flex h-[88vh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--gold)] bg-[var(--bg-surface-elevated)] shadow-[var(--shadow-lg)] sm:h-[640px] sm:max-h-[88vh] sm:max-w-md sm:rounded-2xl"
          >
            {/* Header */}
            <header className="flex items-center justify-between gap-2 border-b border-[var(--silver)] bg-[var(--navy-surface)] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                  <Sparkles className="h-4 w-4 text-[var(--gold)]" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="vortex-drawer-title" className="font-editorial text-lg font-bold leading-tight text-white">
                    VORTEX AI
                  </h2>
                  <p className="text-[11px] text-white/80">
                    Portfolio Assistant for Ronald Rex C H
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    disabled={isStreaming}
                    onClick={() => {
                      setMessages([]);
                      setError(null);
                      setAnnouncement('Chat cleared.');
                    }}
                    aria-label="Clear chat messages"
                    className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    launcherRef.current?.focus();
                  }}
                  aria-label="Close VORTEX AI assistant"
                  className="rounded-lg p-2 text-white/85 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className="sr-only" aria-live="polite">
              {announcement}
            </div>

            {/* Body */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--bg-surface)] p-4">
              {!isConfigured ? (
                <div className="rounded-xl border border-[var(--gold)] bg-[var(--bg-surface-elevated)] p-4 text-xs leading-relaxed text-[var(--ink-secondary)] shadow-[var(--shadow-xs)]">
                  <p className="font-semibold text-[var(--ink-primary)]">
                    VORTEX AI Service Not Connected Yet
                  </p>
                  <p className="mt-1.5">
                    The standalone VORTEX endpoint (<code>PUBLIC_VORTEX_URL</code>) is not configured
                    on this portfolio deployment yet. Once deployed, VORTEX Public Mode will answer
                    questions about Ronald&rsquo;s projects, AWS certifications, education, and
                    Embedded/Cloud/Edge AI work here.
                  </p>
                  <a
                    href="#contact"
                    onClick={() => setOpen(false)}
                    className="mt-3 inline-block font-semibold text-[var(--blue-accent)] underline"
                  >
                    Use the Contact Form instead
                  </a>
                </div>
              ) : messages.length === 0 ? (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                    Ask me about Ronald&rsquo;s verified projects, 4 AWS certifications, S.A.
                    Engineering College coursework, or TANCAM internship.
                  </p>
                  <div className="grid gap-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={isStreaming}
                        onClick={() => void sendMessage(prompt)}
                        className="rounded-xl border border-[var(--silver)] bg-[var(--bg-surface-elevated)] p-3 text-left text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--blue-accent)]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-[var(--navy-surface)] text-white'
                          : 'border border-[var(--silver)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)]'
                      }`}
                    >
                      {m.content || (m.status === 'streaming' ? 'Thinking...' : '')}
                      {(m.provider || m.status === 'interrupted' || m.status === 'cancelled') && (
                        <div className="mt-1.5 flex flex-wrap gap-2 text-[10px] text-[var(--ink-muted)]">
                          {m.provider && <span>via {m.provider}</span>}
                          {m.status === 'interrupted' && (
                            <span className="font-semibold text-[var(--status-error-ink)]">
                              Interrupted
                            </span>
                          )}
                          {m.status === 'cancelled' && <span>Cancelled</span>}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Composer */}
            <footer className="border-t border-[var(--silver)] bg-[var(--bg-surface-elevated)] p-3">
              {error && (
                <div
                  role="alert"
                  className="mb-2 rounded-lg bg-[var(--status-error-bg)] px-3 py-2 text-xs text-[var(--status-error-ink)]"
                >
                  {error}
                </div>
              )}

              {isConfigured && turnstileSiteKey && (
                <div ref={turnstileRef} className="mb-2 min-h-[65px]" aria-label="VORTEX verification" />
              )}

              <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                <div className="flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[var(--blue-accent)]" aria-hidden="true" />
                  <label htmlFor="vortex-drawer-lang" className="sr-only">
                    Response language
                  </label>
                  <select
                    id="vortex-drawer-lang"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    disabled={!isConfigured}
                    className="rounded border border-[var(--silver)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--ink-primary)]"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.label} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
                <span>Public Portfolio Mode</span>
              </div>

              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  id="vortex-drawer-input"
                  name="vortexMessage"
                  rows={2}
                  disabled={!isConfigured}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void sendMessage();
                    }
                  }}
                  placeholder={
                    isConfigured
                      ? 'Ask VORTEX about Ronald...'
                      : 'Configure PUBLIC_VORTEX_URL to enable chat'
                  }
                  aria-label="Message VORTEX AI"
                  className="flex-1 resize-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--ink-primary)] disabled:opacity-60"
                />
                {isStreaming ? (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    aria-label="Stop generating"
                    className="inline-flex h-10 items-center gap-1 rounded-xl bg-[var(--status-error-bg)] px-3 text-xs font-semibold text-[var(--status-error-ink)]"
                  >
                    <Square className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!isConfigured || !input.trim()}
                    onClick={() => void sendMessage()}
                    aria-label="Send message to VORTEX"
                    className="inline-flex h-10 items-center gap-1 rounded-xl bg-[var(--navy-surface)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--blue-accent-hover)] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send</span>
                  </button>
                )}
              </div>
            </footer>
          </div>
        </div>
      )}
    </>
  );
}
