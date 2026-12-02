import type { Credential } from '../../data/credentials';
import { dispatchOpenCertificatePdf } from './CertificatePdfViewerModal';
import { Award, Layers, Medal, Sparkles, BookCheck, Code2, Eye, ExternalLink } from 'lucide-react';

interface CarouselItemProps {
  credential: Credential;
  index: number;
  total: number;
  radiusPx: number;
  cardWidthPx: number;
  isActive: boolean;
  relativeDeg: number;
  onSelectIndex: (index: number) => void;
}

const CATEGORY_META: Record<
  Credential['category'],
  { label: string; accentClass: string; badgeClass: string }
> = {
  award: {
    label: 'Verified Recognition',
    accentClass: 'border-t-[3px] border-t-[var(--copper-accent)]',
    badgeClass: 'border-[var(--copper-accent)]/45 bg-[var(--copper-soft)] text-[var(--copper-ink)]',
  },
  'aws-badges': {
    label: 'Digital Badge Collection',
    accentClass: 'border-t-[3px] border-t-[var(--blue-accent)]',
    badgeClass: 'border-[var(--ice-border)] bg-[var(--ice-surface)] text-[var(--status-simulated-ink)]',
  },
  participation: {
    label: 'Competition Participation',
    accentClass: 'border-t-[3px] border-t-[var(--border-strong)]',
    badgeClass: 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]',
  },
  technical: {
    label: 'Technical Credential',
    accentClass: 'border-t-[3px] border-t-[var(--navy-surface)]',
    badgeClass: 'border-[var(--ice-border)] bg-[var(--ice-surface)] text-[var(--navy-surface)]',
  },
  aws: {
    label: 'AWS Global',
    accentClass: 'border-t-[3px] border-t-[var(--blue-accent)]',
    badgeClass: 'border-[var(--ice-border)] bg-[var(--ice-surface)] text-[var(--status-simulated-ink)]',
  },
  nptel: {
    label: 'NPTEL Course',
    accentClass: 'border-t-[3px] border-t-[var(--blue-accent)]',
    badgeClass: 'border-[var(--ice-border)] bg-[var(--ice-surface)] text-[var(--status-simulated-ink)]',
  },
  internship: {
    label: 'Internship',
    accentClass: 'border-t-[3px] border-t-[var(--navy-surface)]',
    badgeClass: 'border-[var(--ice-border)] bg-[var(--ice-surface)] text-[var(--navy-surface)]',
  },
};

function renderIcon(id: string) {
  switch (id) {
    case 'bis-world-standards-day':
      return <Medal className="h-4 w-4 text-[var(--copper-ink)]" aria-hidden="true" />;
    case 'ai-jailbreak-winner':
      return <Award className="h-4 w-4 text-[var(--copper-ink)]" aria-hidden="true" />;
    case 'aws-badge-collection':
      return <Layers className="h-4 w-4 text-[var(--blue-accent)]" aria-hidden="true" />;
    case 'aakruti-2026':
      return <Sparkles className="h-4 w-4 text-[var(--ink-secondary)]" aria-hidden="true" />;
    case 'pearson-mepro-10':
      return <BookCheck className="h-4 w-4 text-[var(--navy-surface)]" aria-hidden="true" />;
    default:
      return <Code2 className="h-4 w-4 text-[var(--navy-surface)]" aria-hidden="true" />;
  }
}

export function CarouselItem({
  credential,
  index,
  total,
  radiusPx,
  cardWidthPx,
  isActive,
  relativeDeg,
  onSelectIndex,
}: CarouselItemProps) {
  const meta = CATEGORY_META[credential.category];
  const itemAngle = index * (360 / total);
  const absAngle = Math.abs(relativeDeg);
  const isFrontFacing = absAngle < 85;
  const opacity = isFrontFacing ? 1 : 0.22;

  return (
    <article
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${credential.title}`}
      aria-hidden={!isFrontFacing}
      inert={!isFrontFacing}
      onClick={() => {
        if (!isActive && isFrontFacing) {
          onSelectIndex(index);
        }
      }}
      style={{
        width: `${cardWidthPx}px`,
        marginLeft: `-${cardWidthPx / 2}px`,
        transform: `rotateY(${itemAngle}deg) translateZ(${radiusPx}px) scale(${isActive ? 1 : 0.92})`,
        opacity,
        backfaceVisibility: 'hidden',
        pointerEvents: isFrontFacing ? 'auto' : 'none',
      }}
      className={`absolute left-1/2 top-0 flex h-[470px] select-none flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border bg-[var(--bg-surface-elevated)] p-4 shadow-[var(--shadow-sm)] transition-[opacity,transform] duration-300 sm:h-[372px] sm:p-5 ${meta.accentClass} ${
        isActive
          ? 'border-[var(--navy-surface)] ring-1 ring-[var(--navy-surface)]/20 shadow-[var(--shadow-md)]'
          : 'cursor-pointer border-[var(--border-subtle)] hover:border-[var(--blue-accent)]/60'
      }`}
    >
      <div className="grid h-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center sm:gap-5">
        {/* Authentic Certificate Artwork Frame */}
        <div className="flex min-w-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1.5 sm:col-span-5 sm:h-full">
          {credential.previewImageUrl ? (
            <img
              src={credential.previewImageUrl}
              alt={`${credential.title} certificate preview`}
              loading="eager"
              decoding="async"
              className="max-h-[150px] w-full object-contain sm:max-h-[296px]"
            />
          ) : (
            <span className="font-mono text-xs text-[var(--ink-muted)]">PDF Certificate</span>
          )}
        </div>

        {/* Readable Details & Direct Actions */}
        <div className="flex h-full min-w-0 flex-col justify-between sm:col-span-7">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-xs)] border px-2 py-0.5 font-mono text-xs font-semibold ${meta.badgeClass}`}>
                {renderIcon(credential.id)}
                <span>{meta.label}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap font-mono text-xs font-semibold text-[var(--ink-muted)]">
                0{index + 1} / 0{total}
              </span>
            </div>

            <div>
              <h3 className="line-clamp-2 text-base font-bold leading-snug text-[var(--ink-primary)] sm:text-lg">
                {credential.title}
              </h3>
              {credential.distinction && (
                <p className="mt-0.5 font-mono text-xs font-semibold text-[var(--copper-ink)]">
                  {credential.distinction}
                </p>
              )}
            </div>

            <p className="line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)] sm:line-clamp-3">
              {credential.note}
            </p>
          </div>

          <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
            <div className="space-y-0.5 text-xs">
              <p className="truncate font-medium text-[var(--ink-primary)]">{credential.issuer}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[var(--ink-muted)]">
                <span>{credential.date}</span>
                {credential.credentialId && (
                  <span className="font-semibold text-[var(--copper-ink)]">{credential.credentialId}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                tabIndex={isActive ? 0 : -1}
                data-cursor-label="PDF"
                onClick={(e) => {
                  e.stopPropagation();
                  dispatchOpenCertificatePdf({
                    title: credential.title,
                    issuer: credential.issuer,
                    pdfUrl: credential.pdfUrl,
                    verificationUrl: credential.verificationUrl,
                    secondaryVerificationUrl: credential.secondaryVerificationUrl,
                    secondaryVerificationLabel: credential.secondaryVerificationLabel,
                    triggerEl: e.currentTarget,
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--navy-surface)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--ink-on-navy)] transition-colors hover:bg-[var(--blue-accent)]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Certificate</span>
              </button>

              {credential.verificationUrl && (
                <a
                  href={credential.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={isActive ? 0 : -1}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-xs font-semibold text-[var(--blue-accent)] hover:border-[var(--blue-accent)]"
                >
                  <span>Verify</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
