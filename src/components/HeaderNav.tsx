import { useEffect, useState } from 'react';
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

  useEffect(() => {
    const pathname = window.location.pathname || '/';
    const onHomePage = pathname === '/' || pathname === '/index.html';
    if (!onHomePage) return;

    const tracked = SECTION_MAP
      .map((s) => ({ ...s, el: document.getElementById(s.id) }))
      .filter((s): s is { id: string; nav: string; el: HTMLElement } => Boolean(s.el));

    if (tracked.length === 0) return;

    const update = () => {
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

  return (
    <div className="relative flex flex-col gap-1.5 md:flex-row md:items-center md:gap-1">
      {items.map((item) => {
        const active = activeId === item.sectionId;
        return (
          <a
            key={item.sectionId}
            href={item.href}
            data-nav-section={item.sectionId}
            aria-current={active ? 'location' : undefined}
            onClick={() => setActiveId(item.sectionId)}
            className={`relative z-10 flex items-center justify-between rounded-[var(--radius-sm)] px-3.5 py-2 text-sm font-semibold transition-colors duration-150 ${
              active
                ? 'text-[var(--ink-on-navy)]'
                : 'text-[var(--ink-primary)] hover:text-[var(--blue-accent)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="rr-header-nav-pill"
                aria-hidden="true"
                transition={{ type: 'spring', stiffness: 460, damping: 36, mass: 0.7 }}
                className="pointer-events-none absolute inset-0 -z-10 rounded-[var(--radius-sm)] bg-[var(--navy-surface)]"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </a>
        );
      })}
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
