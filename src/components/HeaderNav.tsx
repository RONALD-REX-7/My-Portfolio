import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

export interface NavItem {
  label: string;
  href: string;
  sectionId: string;
}

interface HeaderNavProps {
  items: NavItem[];
  initialActive: string;
}

const SECTION_MAP: Array<{ id: string; nav: string }> = [
  { id: 'home', nav: 'home' },
  { id: 'about', nav: 'about' },
  { id: 'capabilities', nav: 'about' },
  { id: 'projects', nav: 'projects' },
  { id: 'education', nav: 'projects' },
  { id: 'credentials', nav: 'credentials' },
  { id: 'contact', nav: 'contact' },
];

export function HeaderNav({ items, initialActive }: HeaderNavProps) {
  const [activeId, setActiveId] = useState(initialActive || 'home');
  const [dragX, setDragX] = useState<number | null>(null);
  const [dragWidth, setDragWidth] = useState<number>(72);
  const groupRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const isDraggingRef = useRef(false);
  const startPointerXRef = useRef(0);
  const startPillLeftRef = useRef(0);
  const movedRef = useRef(false);

  const [pillRect, setPillRect] = useState<{ left: number; width: number } | null>(null);

  const measureActivePill = (targetId: string) => {
    const group = groupRef.current;
    const el = itemRefs.current[targetId];
    if (!group || !el) return;
    const gRect = group.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    if (eRect.width <= 0) return;
    setPillRect({ left: eRect.left - gRect.left, width: eRect.width });
  };

  useEffect(() => {
    measureActivePill(activeId);
    const onResize = () => measureActivePill(activeId);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [activeId]);

  useEffect(() => {
    const pathname = window.location.pathname || '/';
    const onHomePage = pathname === '/' || pathname === '/index.html';
    if (!onHomePage) return;

    const tracked = SECTION_MAP
      .map((s) => ({ ...s, el: document.getElementById(s.id) }))
      .filter((s): s is { id: string; nav: string; el: HTMLElement } => Boolean(s.el));

    if (tracked.length === 0) return;

    const update = () => {
      if (isDraggingRef.current) return;
      const docEl = document.documentElement;
      if (window.scrollY + window.innerHeight >= docEl.scrollHeight - 40 && document.getElementById('contact')) {
        setActiveId('contact');
        return;
      }
      const probeY = window.scrollY + Math.min(180, window.innerHeight * 0.28);
      let current = 'home';
      for (const s of tracked) {
        const top = s.el.getBoundingClientRect().top + window.scrollY;
        if (top <= probeY) current = s.nav;
      }
      setActiveId(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const handlePillPointerDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!groupRef.current || !pillRect || window.innerWidth < 768) return;
    e.preventDefault();
    e.stopPropagation();
    isDraggingRef.current = true;
    movedRef.current = false;
    startPointerXRef.current = e.clientX;
    startPillLeftRef.current = pillRect.left;
    setDragWidth(pillRect.width);
    setDragX(pillRect.left);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePillPointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!isDraggingRef.current || !groupRef.current) return;
    const dx = e.clientX - startPointerXRef.current;
    if (Math.abs(dx) > 4) movedRef.current = true;
    const maxLeft = Math.max(0, groupRef.current.getBoundingClientRect().width - dragWidth);
    const clamped = Math.max(0, Math.min(maxLeft, startPillLeftRef.current + dx));
    setDragX(clamped);
  };

  const handlePillPointerUp = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!isDraggingRef.current || !groupRef.current) return;
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const gRect = groupRef.current.getBoundingClientRect();
    const center = (dragX ?? startPillLeftRef.current) + dragWidth / 2;
    setDragX(null);

    if (!movedRef.current) return;

    let closest: NavItem = items[0];
    let bestDist = Infinity;
    for (const item of items) {
      const el = itemRefs.current[item.sectionId];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const c = r.left - gRect.left + r.width / 2;
      const d = Math.abs(c - center);
      if (d < bestDist) {
        bestDist = d;
        closest = item;
      }
    }

    setActiveId(closest.sectionId);
    const targetEl = document.getElementById(closest.sectionId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
      try {
        window.history.replaceState({}, '', `/#${closest.sectionId}`);
      } catch {
        // ignore
      }
    } else {
      window.location.href = closest.href;
    }
  };

  const showPill = activeId !== 'contact' && pillRect !== null;

  return (
    <div className="relative flex flex-col gap-1.5 md:flex-row md:items-center md:gap-1">
      <div ref={groupRef} className="relative flex flex-col gap-1.5 md:flex-row md:items-center md:gap-1">
        {showPill && (
          <motion.span
            aria-hidden="true"
            onPointerDown={handlePillPointerDown}
            onPointerMove={handlePillPointerMove}
            onPointerUp={handlePillPointerUp}
            onPointerCancel={() => {
              isDraggingRef.current = false;
              setDragX(null);
            }}
            animate={{
              x: dragX !== null ? dragX : pillRect.left,
              width: dragX !== null ? dragWidth : pillRect.width,
            }}
            transition={
              dragX !== null
                ? { type: 'tween', duration: 0 }
                : { type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }
            }
            className="pointer-events-auto absolute bottom-0 left-0 top-0 z-0 hidden cursor-grab touch-none rounded-[var(--radius-sm)] bg-[var(--navy-surface)] active:cursor-grabbing md:block"
          />
        )}
        {items.map((item) => {
          const active = activeId === item.sectionId;
          return (
            <a
              key={item.sectionId}
              ref={(el) => {
                itemRefs.current[item.sectionId] = el;
              }}
              href={item.href}
              data-nav-section={item.sectionId}
              aria-current={active ? 'location' : undefined}
              onClick={() => setActiveId(item.sectionId)}
              className={`relative z-10 flex items-center justify-between rounded-[var(--radius-sm)] px-3.5 py-2 text-sm font-semibold transition-colors duration-150 ${
                active
                  ? 'bg-[var(--navy-surface)] text-[var(--ink-on-navy)] md:bg-transparent'
                  : 'text-[var(--ink-primary)] hover:text-[var(--blue-accent)]'
              }`}
            >
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
      <a
        href="#contact"
        data-nav-section="contact"
        data-btn-variant="pulse-ring"
        aria-current={activeId === 'contact' ? 'location' : undefined}
        onClick={() => setActiveId('contact')}
        className={`btn-anim-pulse-ring rr-contact-btn relative z-10 mt-1 inline-flex items-center justify-between rounded-[var(--radius-sm)] border px-3.5 py-2 text-sm font-semibold md:ml-2 md:mt-0 ${
          activeId === 'contact'
            ? 'border-[var(--navy-surface)] bg-[var(--navy-surface)] text-[var(--ink-on-navy)]'
            : 'border-[var(--gold)] bg-[var(--bg-half-white)] text-[var(--ink-primary)]'
        }`}
      >
        <span>Contact</span>
      </a>
    </div>
  );
}
