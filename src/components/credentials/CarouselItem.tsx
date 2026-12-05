import type { Credential } from '../../data/credentials';
import { dispatchOpenCertificatePdf } from './CertificatePdfViewerModal';
import { Award, Layers, Medal, Sparkles, BookCheck, Code2, ExternalLink } from 'lucide-react';

interface CarouselItemProps {
  credential: Credential;
  index: number;
  total: number;
  radiusPx: number;
  cardWidthPx: number;
  isActive: boolean;
  relativeDeg: number;
  onSelectIndex: (index: number) => void;
  onCardClickPause?: () => void;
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
  onCardClickPause,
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
        transform: `rotateY(${itemAngle}deg) translateZ(${radiusPx}px) scale(${isActive ? 1 : 0.9})`,
        opacity,
        zIndex: isActive ? 30 : isFrontFacing ? Math.max(5, 20 - Math.round(Math.abs(relativeDeg) / 10)) : 1,
        backfaceVisibility: 'hidden',
        pointerEvents: isFrontFacing ? 'auto' : 'none',
      }}
      className={`absolute left-1/2 top-4 flex h-[456px] select-none flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border bg-[var(--bg-surface-elevated)] p-4 shadow-[var(--shadow-sm)] transition-[opacity,transform] duration-500 sm:h-[432px] sm:p-5 ${meta.accentClass} ${
        isActive
          ? 'border-[var(--gold)] ring-1 ring-[var(--gold)]/40 shadow-[var(--glow-gold),var(--shadow-md)]'
          : 'cursor-pointer border-[var(--silver)] hover:border-[var(--blue-accent)]'
      }`}
    >
      <div className="flex h-full min-w-0 flex-col justify-between gap-3">
        {/* Horizontal Split: Certificate Image on Top */}
        <button
          type="button"
          tabIndex={isActive ? 0 : -1}
          aria-label={`Open ${credential.title} certificate preview`}
          onClick={(e) => {
            e.stopPropagation();
            onCardClickPause?.();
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
          className="group flex h-[178px] w-full shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-surface)] p-2 text-left transition hover:border-[var(--blue-accent)] sm:h-[190px]"
        >
          {credential.previewImageUrl ? (
            <img
              src={credential.previewImageUrl}
              alt={`${credential.title} certificate preview`}
              loading="eager"
              decoding="async"
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <span className="text-xs text-[var(--ink-muted)]">Certificate Image</span>
          )}
        </button>

        {/* Readable Bottom Details & Verify Action */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-xs)] border px-2 py-0.5 text-xs font-semibold ${meta.badgeClass}`}>
                {renderIcon(credential.id)}
                <span>{meta.label}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--ink-muted)]">
                {index + 1} / {total}
              </span>
            </div>

            <div>
              <h3 className="font-editorial line-clamp-2 text-base font-bold leading-snug text-[var(--ink-primary)] sm:text-lg">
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

            {credential.verificationUrl && (
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={credential.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={isActive ? 0 : -1}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--blue-accent)] hover:border-[var(--blue-accent)]"
                >
                  <span>Verify</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
