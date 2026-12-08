import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Download, ExternalLink, FileText, FileWarning, Loader2, X } from 'lucide-react';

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
    if (!activeDoc) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';
    const isPdf = !/\.(png|jpe?g|webp)$/i.test(activeDoc.pdfUrl);
    if (isPdf && typeof window !== 'undefined' && window.innerWidth < 640) {
      setLoadState('loaded');
    }

    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeViewer();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeDoc, closeViewer]);

  const isImageAsset = activeDoc ? /\.(png|jpe?g|webp)$/i.test(activeDoc.pdfUrl) : false;
  const allowDownload = activeDoc?.docType === 'resume' || activeDoc?.docType === 'cv';
  const isAwsBadge = activeDoc
    ? activeDoc.title.toLowerCase().includes('aws badge') || activeDoc.pdfUrl.includes('AWS%20-%20Badges')
    : false;
  const isFixedReaderDoc = activeDoc
    ? activeDoc.docType === 'resume' || activeDoc.docType === 'cv' || isAwsBadge
    : false;
  const isDynamicCertificate = Boolean(activeDoc && !isFixedReaderDoc);

  return (
    <div
      role="dialog"
      aria-labelledby={titleId}
      aria-modal="true"
      data-hydrated={hydrated ? 'true' : undefined}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          closeViewer();
        }
      }}
      ref={dialogRef as unknown as React.RefObject<HTMLDivElement>}
      className={
        activeDoc
          ? 'fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-[#1F2430]/55 p-2 backdrop-blur-[2px] sm:p-6'
          : 'hidden'
      }
    >
      {activeDoc && (
        <div
          data-modal-sizing={isDynamicCertificate ? 'dynamic-fit' : 'standard-reader'}
          className={
            isDynamicCertificate
              ? isImageAsset
                ? 'flex h-auto max-h-[94dvh] w-auto max-w-[94vw] flex-col overflow-hidden rounded-[var(--radius-lg)] border-2 border-[var(--gold)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] shadow-[var(--glow-gold),var(--shadow-lg)] sm:max-w-5xl'
                : 'flex h-[94dvh] w-full max-w-[94vw] flex-col overflow-hidden rounded-[var(--radius-lg)] border-2 border-[var(--gold)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] shadow-[var(--glow-gold),var(--shadow-lg)] sm:max-w-6xl'
              : 'flex h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[var(--radius-lg)] border-2 border-[var(--gold)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] shadow-[var(--glow-gold),var(--shadow-lg)]'
          }
        >
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--silver)] bg-[var(--bg-surface)] px-4 py-3 sm:px-6">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--blue-accent)]">
                {DOC_TYPE_META[activeDoc?.docType ?? 'certificate'].label}
              </p>
              <h2 id={titleId} className="font-editorial truncate text-base font-bold text-[var(--ink-primary)] sm:text-lg">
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
                  className="animate-btn-shimmer inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--blue-accent)] transition-colors hover:border-[var(--blue-accent)]"
                >
                  Verify Externally
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {allowDownload && (
                <a
                  href={activeDoc.pdfUrl}
                  download
                  className="animate-btn-shimmer inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-half-white)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--gold)]"
                >
                  Download PDF
                  <Download className="h-3.5 w-3.5 text-[var(--blue-accent)]" aria-hidden="true" />
                </a>
              )}
              <a
                href={activeDoc.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="animate-btn-shimmer inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--blue-accent)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--blue-accent-hover)]"
              >
                Open in New Tab
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <motion.button
                ref={closeBtnRef}
                type="button"
                onClick={closeViewer}
                whileHover={{ scale: 1.06, rotate: 90 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                aria-label={DOC_TYPE_META[activeDoc?.docType ?? 'certificate'].closeAriaLabel}
                className="animate-btn-shimmer inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] transition-colors hover:border-[var(--blue-accent)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>
          </header>

          <div
            className={
              isDynamicCertificate
                ? 'relative flex-1 overflow-hidden bg-[var(--bg-surface)]'
                : 'relative flex-1 overflow-auto bg-[var(--bg-surface)]'
            }
          >
            {loadState === 'loading' && (
              <div
                aria-live="polite"
                className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--bg-surface)]/92 text-center"
              >
                <Loader2 className="h-6 w-6 animate-spin text-[var(--blue-accent)]" aria-hidden="true" />
                <p className="text-xs font-medium text-[var(--ink-secondary)]">
                  Loading document…
                </p>
              </div>
            )}

            {loadState === 'error' ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
                <FileWarning className="h-8 w-8 text-[var(--blue-accent)]" aria-hidden="true" />
                <div className="max-w-md space-y-1.5">
                  <p className="text-base font-bold text-[var(--ink-primary)]">
                    Inline preview unavailable in this browser
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                    Open the document directly in a new tab using the button below.
                  </p>
                </div>
                <a
                  href={activeDoc.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--blue-accent)] px-4 py-2 text-xs font-semibold text-white"
                >
                  Open in New Tab
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : isImageAsset ? (
              <div className="flex min-h-full w-full items-center justify-center p-2.5 sm:p-4">
                <img
                  key={activeDoc.pdfUrl}
                  src={activeDoc.pdfUrl}
                  alt={`${activeDoc.title} certificate`}
                  className={
                    isDynamicCertificate
                      ? 'max-h-[calc(94dvh-8.5rem)] w-auto max-w-full rounded-[var(--radius-sm)] object-contain shadow-[var(--shadow-sm)]'
                      : 'max-h-[75dvh] w-auto max-w-full rounded-[var(--radius-sm)] object-contain shadow-[var(--shadow-sm)] sm:max-h-[78dvh]'
                  }
                  onLoad={() => setLoadState('loaded')}
                  onError={() => setLoadState('error')}
                />
              </div>
            ) : (
              <>
                <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center sm:hidden">
                  <FileText className="h-10 w-10 text-[var(--blue-accent)]" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-editorial text-lg font-bold text-[var(--ink-primary)]">{activeDoc.title}</p>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      Mobile browsers open PDF files natively via a full viewer tab or download.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a
                      href={activeDoc.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--blue-accent)] px-4 py-2.5 text-xs font-semibold text-white"
                    >
                      Open PDF
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    {allowDownload && (
                      <a
                        href={activeDoc.pdfUrl}
                        download
                        className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--gold)] bg-[var(--highlight-ivory)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)]"
                      >
                        Download
                        <Download className="h-3.5 w-3.5 text-[var(--blue-accent)]" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
                <iframe
                  key={activeDoc.pdfUrl}
                  src={
                    isDynamicCertificate
                      ? `${activeDoc.pdfUrl}#navpanes=0&toolbar=0&view=Fit`
                      : `${activeDoc.pdfUrl}#navpanes=0&view=FitH`
                  }
                  title={`${activeDoc.title} PDF viewer`}
                  className="hidden h-full w-full border-0 sm:block"
                  onLoad={() => setLoadState('loaded')}
                  onError={() => setLoadState('error')}
                />
              </>
            )}
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--silver)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--ink-secondary)] sm:px-6">
            <span>{isImageAsset ? 'High-resolution verified credential preview.' : 'Select Open in New Tab if your browser disables inline PDF rendering.'}</span>
            {activeDoc.secondaryVerificationUrl && (
              <a
                href={activeDoc.secondaryVerificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--blue-accent)] hover:underline"
              >
                {activeDoc.secondaryVerificationLabel ?? 'Verification Portal'}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </footer>
        </div>
      )}
    </div>
  );
}
