import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ExternalLink, FileWarning, Loader2, X } from 'lucide-react';

export type DocumentViewerKind = 'certificate' | 'resume' | 'cv';

export interface PdfViewerPayload {
  title: string;
  issuer: string;
  pdfUrl: string;
  docType?: DocumentViewerKind;
  verificationUrl?: string;
  secondaryVerificationUrl?: string;
  secondaryVerificationLabel?: string;
  triggerEl?: HTMLElement | null;
}

const DOC_TYPE_META: Record<DocumentViewerKind, { label: string; closeAriaLabel: string }> = {
  certificate: {
    label: 'Certificate Document Viewer',
    closeAriaLabel: 'Close certificate viewer',
  },
  resume: {
    label: 'Resume Document Viewer',
    closeAriaLabel: 'Close resume viewer',
  },
  cv: {
    label: 'Curriculum Vitae Document Viewer',
    closeAriaLabel: 'Close CV viewer',
  },
};

export const OPEN_CERTIFICATE_PDF_EVENT = 'portfolio:open-certificate-pdf';

export function dispatchOpenCertificatePdf(payload: PdfViewerPayload): void {
  window.dispatchEvent(new CustomEvent<PdfViewerPayload>(OPEN_CERTIFICATE_PDF_EVENT, { detail: payload }));
}

export function CertificatePdfViewerModal() {
  const [activeDoc, setActiveDoc] = useState<PdfViewerPayload | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [hydrated, setHydrated] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    setHydrated(true);
  }, []);

  const openDocument = useCallback((payload: PdfViewerPayload) => {
    restoreFocusRef.current =
      payload.triggerEl ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setLoadState('loading');
    setActiveDoc(payload);
  }, []);

  const closeViewer = useCallback(() => {
    const target = restoreFocusRef.current;
    setActiveDoc(null);
    requestAnimationFrame(() => {
      if (target && target.isConnected) {
        target.focus();
      }
    });
  }, []);

  useEffect(() => {
    const onCustomOpen = (event: Event) => {
      const custom = event as CustomEvent<PdfViewerPayload>;
      if (custom.detail?.pdfUrl) {
        openDocument(custom.detail);
      }
    };

    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const trigger = target.closest<HTMLElement>('[data-view-pdf]');
      if (!trigger) return;

      const pdfUrl = trigger.getAttribute('data-pdf-url');
      const title = trigger.getAttribute('data-pdf-title');
      const issuer = trigger.getAttribute('data-pdf-issuer') ?? '';
      const rawDocType = trigger.getAttribute('data-doc-type');
      const docType: DocumentViewerKind =
        rawDocType === 'resume' || rawDocType === 'cv' ? rawDocType : 'certificate';
      if (!pdfUrl || !title) return;

      event.preventDefault();
      openDocument({
        title,
        issuer,
        pdfUrl,
        docType,
        verificationUrl: trigger.getAttribute('data-verify-url') || undefined,
        secondaryVerificationUrl: trigger.getAttribute('data-secondary-url') || undefined,
        secondaryVerificationLabel: trigger.getAttribute('data-secondary-label') || undefined,
        triggerEl: trigger,
      });
    };

    window.addEventListener(OPEN_CERTIFICATE_PDF_EVENT, onCustomOpen);
    document.addEventListener('click', onDocumentClick);
    return () => {
      window.removeEventListener(OPEN_CERTIFICATE_PDF_EVENT, onCustomOpen);
      document.removeEventListener('click', onDocumentClick);
    };
  }, [openDocument]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeDoc) {
      document.body.style.overflow = 'hidden';
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => closeBtnRef.current?.focus());
    } else {
      document.body.style.overflow = '';
      if (dialog.open) {
        dialog.close();
      }
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [activeDoc]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-modal="true"
      data-hydrated={hydrated ? 'true' : undefined}
      onCancel={(event) => {
        event.preventDefault();
        closeViewer();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          closeViewer();
        }
      }}
      className="m-auto h-[90dvh] w-[calc(100%-1rem)] max-w-5xl flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-0 text-[var(--ink-primary)] shadow-[var(--shadow-lg)] backdrop:bg-[#0F1B33]/70 open:flex sm:w-[calc(100%-3rem)]"
    >
      {activeDoc && (
        <>
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:px-6">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--copper-ink)]">
                {DOC_TYPE_META[activeDoc?.docType ?? 'certificate'].label}
              </p>
              <h2 id={titleId} className="truncate text-base font-bold text-[var(--ink-primary)] sm:text-lg">
                {activeDoc.title}
              </h2>
              {activeDoc.issuer && (
                <p className="truncate text-xs text-[var(--ink-secondary)]">{activeDoc.issuer}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeDoc.verificationUrl && (
                <a
                  href={activeDoc.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--blue-accent)] transition-colors hover:border-[var(--blue-accent)]"
                >
                  Verify Externally
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <a
                href={activeDoc.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--navy-surface)] bg-[var(--navy-surface)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--ink-on-navy)] transition-colors hover:bg-[var(--blue-accent)]"
              >
                Open in New Tab
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeViewer}
                aria-label={DOC_TYPE_META[activeDoc?.docType ?? 'certificate'].closeAriaLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-canvas)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="relative flex-1 overflow-hidden bg-[var(--bg-canvas)]">
            {loadState === 'loading' && (
              <div
                aria-live="polite"
                className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--bg-canvas)]/90 text-center"
              >
                <Loader2 className="h-6 w-6 animate-spin text-[var(--blue-accent)]" aria-hidden="true" />
                <p className="font-mono text-xs font-medium text-[var(--ink-secondary)]">
                  Loading original PDF document…
                </p>
              </div>
            )}

            {loadState === 'error' ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
                <FileWarning className="h-8 w-8 text-[var(--copper-ink)]" aria-hidden="true" />
                <div className="max-w-md space-y-1.5">
                  <p className="text-base font-bold text-[var(--ink-primary)]">
                    Inline PDF preview unavailable in this browser
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                    Use the fallback action below to open the original certificate PDF directly in a new browser tab.
                  </p>
                </div>
                <a
                  href={activeDoc.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--navy-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-on-navy)]"
                >
                  Open in New Tab
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : /\.(png|jpe?g|webp)$/i.test(activeDoc.pdfUrl) ? (
              <div className="flex h-full w-full items-center justify-center overflow-auto p-4">
                <img
                  key={activeDoc.pdfUrl}
                  src={activeDoc.pdfUrl}
                  alt={`${activeDoc.title} certificate`}
                  className="max-h-full max-w-full rounded-[var(--radius-sm)] object-contain shadow-[var(--shadow-sm)]"
                  onLoad={() => setLoadState('loaded')}
                  onError={() => setLoadState('error')}
                />
              </div>
            ) : (
              <iframe
                key={activeDoc.pdfUrl}
                src={`${activeDoc.pdfUrl}#navpanes=0&view=FitH`}
                title={`${activeDoc.title} PDF viewer`}
                className="h-full w-full border-0"
                onLoad={() => setLoadState('loaded')}
                onError={() => setLoadState('error')}
              />
            )}
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--ink-secondary)] sm:px-6">
            <span className="font-mono">On mobile browsers without inline PDF plugins, select “Open in New Tab”.</span>
            {activeDoc.secondaryVerificationUrl && (
              <a
                href={activeDoc.secondaryVerificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--blue-accent)] hover:underline"
              >
                {activeDoc.secondaryVerificationLabel ?? 'Verification Portal'}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </footer>
        </>
      )}
    </dialog>
  );
}
