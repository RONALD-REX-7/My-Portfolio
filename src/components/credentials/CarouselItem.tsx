import type { Credential } from '../../data/credentials';
import { dispatchOpenCertificatePdf } from './CertificatePdfViewerModal';
import { Award, Layers, Medal, Sparkles, BookCheck, Code2 } from 'lucide-react';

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

const GOLD_FRAME_IDS = new Set(['bis-world-standards-day', 'ai-jailbreak-winner']);

const CATEGORY_META: Record<
  Credential['category'],
  { label: string; badgeClass: string }
> = {
  award: {
    label: 'Verified Recognition',
    badgeClass: 'border-[var(--gold)] bg-[var(--highlight-ivory)] text-[var(--ink-on-ivory)]',
  },
  'aws-badges': {
    label: 'Digital Badge Collection',
    badgeClass: 'border-[var(--silver)] bg-[var(--highlight-ivory)] text-[var(--ink-on-ivory)]',
  },
  participation: {
    label: 'Competition Participation',
    badgeClass: 'border-[var(--silver)] bg-[var(--highlight-ivory)] text-[var(--ink-on-ivory)]',
  },
  technical: {
    label: 'Technical Credential',
    badgeClass: 'border-[var(--silver)] bg-[var(--highlight-ivory)] text-[var(--ink-on-ivory)]',
  },
  aws: {
    label: 'AWS Global',
    badgeClass: 'border-[var(--silver)] bg-[var(--highlight-ivory)] text-[var(--ink-on-ivory)]',
  },
  nptel: {
    label: 'NPTEL Course',
    badgeClass: 'border-[var(--silver)] bg-[var(--highlight-ivory)] text-[var(--ink-on-ivory)]',
  },
  internship: {
    label: 'Internship',
    badgeClass: 'border-[var(--silver)] bg-[var(--highlight-ivory)] text-[var(--ink-on-ivory)]',
  },
};

function renderIcon(id: string) {
  switch (id) {
    case 'bis-world-standards-day':
      return <Medal className="h-4 w-4 text-[var(--blue-accent)]" aria-hidden="true" />;
    case 'ai-jailbreak-winner':
      return <Award className="h-4 w-4 text-[var(--blue-accent)]" aria-hidden="true" />;
    case 'aws-badge-collection':
      return <Layers className="h-4 w-4 text-[var(--blue-accent)]" aria-hidden="true" />;
    case 'aakruti-2026':
      return <Sparkles className="h-4 w-4 text-[var(--blue-accent)]" aria-hidden="true" />;
    case 'pearson-mepro-10':
      return <BookCheck className="h-4 w-4 text-[var(--blue-accent)]" aria-hidden="true" />;
    default:
      return <Code2 className="h-4 w-4 text-[var(--blue-accent)]" aria-hidden="true" />;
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
  const isGoldFrame = GOLD_FRAME_IDS.has(credential.id);
  const itemAngle = index * (360 / total);
  const absAngle = Math.abs(relativeDeg);
  const isFrontFacing = absAngle < 85;
  const opacity = isFrontFacing ? 1 : 0.2;

  const frameClass = isGoldFrame
    ? `border-2 border-[var(--gold)] border-t-[3px] border-t-[var(--gold)] shadow-[var(--glow-gold),var(--shadow-md)] ${
        isActive ? 'ring-1 ring-[var(--gold)]/45' : 'cursor-pointer hover:border-[var(--blue-accent)]'
      }`
    : `border-2 border-[var(--silver)] border-t-[3px] border-t-[var(--silver)] shadow-[var(--glow-silver),var(--shadow-sm)] ${
        isActive ? 'ring-1 ring-[var(--blue-accent)]/35' : 'cursor-pointer hover:border-[var(--blue-accent)]'
      }`;

  const isBisCard = credential.id === 'bis-world-standards-day';

  return (
    <article
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${credential.title}`}
      aria-hidden={!isFrontFacing}
      inert={!isFrontFacing}
      data-card-frame={isGoldFrame ? 'gold' : 'silver'}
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
      className={`absolute left-1/2 top-[14px] flex h-[386px] select-none flex-col justify-between overflow-hidden rounded-[var(--radius-md)] bg-[var(--bg-surface-elevated)] p-3.5 transition-[opacity,transform] duration-500 sm:h-[360px] sm:p-4 ${frameClass}`}
    >
      {/* BIS card keeps side-by-side landscape; all other cards use crisp 50/50 upper image / lower text split */}
      <div className={isBisCard ? 'flex h-full min-w-0 flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-4' : 'grid h-full min-w-0 grid-rows-[48%_52%] gap-2'}>
        <button
          type="button"
          data-tilt-card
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
          className={
            isBisCard
              ? 'animate-btn-shimmer group flex h-[150px] w-full shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-half-white)] p-1.5 text-left transition hover:border-[var(--blue-accent)] sm:h-full sm:w-[46%]'
              : 'animate-btn-shimmer group flex h-full w-full items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-half-white)] p-1.5 text-left transition hover:border-[var(--blue-accent)]'
          }
        >
          {credential.previewImageUrl ? (
            <img
              src={credential.previewImageUrl}
              alt={`${credential.title} certificate preview`}
              loading="eager"
              decoding="async"
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="text-xs text-[var(--ink-muted)]">Certificate Image</span>
          )}
        </button>

        {/* Details Pane */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[var(--radius-xs)] border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                {renderIcon(credential.id)}
                <span>{meta.label}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--ink-muted)]">
                {index + 1} / {total}
              </span>
            </div>

            <div>
              <h3 className={`font-editorial font-bold leading-snug text-[var(--ink-primary)] ${isBisCard ? 'line-clamp-2 text-base sm:text-lg' : 'line-clamp-1 text-sm sm:text-base'}`}>
                {credential.title}
              </h3>
              {credential.distinction && (
                <p className="mt-0.5 truncate text-xs font-semibold text-[var(--copper-ink)]">
                  {credential.distinction}
                </p>
              )}
            </div>

            <p className={isBisCard ? 'line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)] sm:line-clamp-3' : 'line-clamp-2 text-[11px] leading-snug text-[var(--ink-secondary)]'}>
              {credential.note}
            </p>
          </div>

          <div className="space-y-2 border-t border-[var(--silver)] pt-2">
            <div className="space-y-0.5 text-xs">
              <p className="truncate font-medium text-[var(--ink-primary)]">{credential.issuer}</p>
              <div className="flex flex-wrap items-center justify-between gap-1 text-[var(--ink-muted)]">
                <span>{credential.date}</span>
                {credential.credentialId && (
                  <span className="truncate font-semibold text-[var(--copper-ink)]">{credential.credentialId}</span>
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
                  className="animate-btn-shimmer inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-half-white)] px-2.5 py-1 text-xs font-semibold text-[var(--blue-accent)] hover:border-[var(--blue-accent)]"
                >
                  <span>Verify</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
