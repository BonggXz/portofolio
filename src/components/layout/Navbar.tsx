import { useState, useEffect, useRef, useLayoutEffect, useCallback } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocation } from 'react-router-dom';

const navLinks = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#stack', label: 'Tech Stack' },
  { href: '#projects', label: 'Projects' },
  { href: '#awards', label: 'Awards' },
  { href: '#blog', label: 'Blog' },
  { href: '#comment', label: 'Comment' },
  { href: '#contact', label: 'Contact' },
];

const SECTION_IDS = navLinks.map((l) => l.href.substring(1));

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const location = useLocation();

  // Desktop nav refs
  const navRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  // Mobile nav refs
  const mobileListRef = useRef<HTMLDivElement>(null);
  const mobileLinkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const [mobileIndicator, setMobileIndicator] = useState({ top: 0, height: 0, ready: false });

  // Lock the highlight while a programmatic smooth-scroll is running.
  // Released when the scroll truly settles (or by a generous safety timeout).
  const lockedTarget = useRef<string | null>(null);
  const lockSafetyTimeout = useRef<number | null>(null);

  const releaseLock = useCallback(() => {
    lockedTarget.current = null;
    if (lockSafetyTimeout.current !== null) {
      window.clearTimeout(lockSafetyTimeout.current);
      lockSafetyTimeout.current = null;
    }
  }, []);

  // ----- Scroll spy -----
  useEffect(() => {
    let raf = 0;

    const compute = () => {
      raf = 0;
      setIsScrolled(window.scrollY > 18);

      // While locked to a click target, keep showing it; ignore spy.
      if (lockedTarget.current) return;

      const docH = document.documentElement.scrollHeight;
      if (window.innerHeight + window.scrollY >= docH - 4) {
        const last = SECTION_IDS[SECTION_IDS.length - 1];
        setActiveSection((p) => (p === last ? p : last));
        return;
      }

      const threshold = 130;
      let next = SECTION_IDS[0];
      let bestTop = -Infinity;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top - threshold <= 0 && top > bestTop) {
          bestTop = top;
          next = id;
        }
      }
      setActiveSection((p) => (p === next ? p : next));
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // ----- Desktop indicator measurement -----
  const measureIndicator = useCallback(() => {
    const el = linkRefs.current.get(activeSection);
    const container = navRef.current;
    if (!el || !container) return;
    const elRect = el.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const left = Math.round(elRect.left - containerRect.left);
    const width = Math.round(elRect.width);
    setIndicator((p) => (p.left === left && p.width === width && p.ready ? p : { left, width, ready: true }));
  }, [activeSection]);

  useLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator]);

  useEffect(() => {
    const handle = () => requestAnimationFrame(measureIndicator);
    handle();
    const t1 = window.setTimeout(handle, 80);
    const t2 = window.setTimeout(handle, 240);
    const t3 = window.setTimeout(handle, 600);
    if ((document as any).fonts?.ready) {
      (document as any).fonts.ready.then(handle).catch(() => {});
    }
    window.addEventListener('resize', handle);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handle);
      linkRefs.current.forEach((el) => ro!.observe(el));
      if (navRef.current) ro.observe(navRef.current);
    }
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('resize', handle);
      ro?.disconnect();
    };
  }, [measureIndicator]);

  // ----- Mobile indicator measurement -----
  const measureMobileIndicator = useCallback(() => {
    const el = mobileLinkRefs.current.get(activeSection);
    const container = mobileListRef.current;
    if (!el || !container) return;
    const elRect = el.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const top = Math.round(elRect.top - containerRect.top + container.scrollTop);
    const height = Math.round(elRect.height);
    setMobileIndicator((p) => (p.top === top && p.height === height && p.ready ? p : { top, height, ready: true }));
  }, [activeSection]);

  useLayoutEffect(() => {
    if (isMenuOpen) measureMobileIndicator();
  }, [measureMobileIndicator, isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handle = () => requestAnimationFrame(measureMobileIndicator);
    const t1 = window.setTimeout(handle, 80);
    const t2 = window.setTimeout(handle, 240);
    const t3 = window.setTimeout(handle, 480);
    handle();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handle);
      mobileLinkRefs.current.forEach((el) => ro!.observe(el));
      if (mobileListRef.current) ro.observe(mobileListRef.current);
    }
    window.addEventListener('resize', handle);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('resize', handle);
      ro?.disconnect();
    };
  }, [measureMobileIndicator, isMenuOpen]);

  const setLinkRef = (id: string) => (el: HTMLAnchorElement | null) => {
    if (el) linkRefs.current.set(id, el);
    else linkRefs.current.delete(id);
  };
  const setMobileLinkRef = (id: string) => (el: HTMLAnchorElement | null) => {
    if (el) mobileLinkRefs.current.set(id, el);
    else mobileLinkRefs.current.delete(id);
  };

  // ----- Mobile menu lock -----
  const closeMenu = () => setIsMenuOpen(false);
  useEffect(() => {
    if (isMenuOpen) document.body.classList.add('modal-lock');
    else document.body.classList.remove('modal-lock');
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) setMobileIndicator((p) => ({ ...p, ready: false }));
  }, [isMenuOpen]);

  // ----- Click handler with adaptive lock -----
  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (location.pathname !== '/') return;
    e.preventDefault();
    closeMenu();

    const id = target.substring(1);
    const targetEl = document.getElementById(id);
    if (!targetEl) return;

    // Optimistic: lock highlight to the target immediately.
    lockedTarget.current = id;
    setActiveSection(id);

    // Cancel any previous lock release.
    if (lockSafetyTimeout.current !== null) {
      window.clearTimeout(lockSafetyTimeout.current);
      lockSafetyTimeout.current = null;
    }

    targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Adaptive release: poll scroll position until it settles for ~3 frames
    // (no movement) AND we are within a tolerance of the target's offset.
    let lastY = window.scrollY;
    let stableFrames = 0;
    let elapsedFrames = 0;
    const MAX_FRAMES = 240; // ~4 seconds safety
    const TARGET_TOLERANCE = 8;

    const tick = () => {
      // Lock might have been preempted by another click.
      if (lockedTarget.current !== id) return;

      const y = window.scrollY;
      const movement = Math.abs(y - lastY);
      lastY = y;
      elapsedFrames++;

      // Compute target absolute Y using current rect (handles layout shifts).
      const rect = targetEl.getBoundingClientRect();
      const targetY = y + rect.top;
      const distance = Math.abs(y - (targetY - 0)); // target top in viewport

      const isStill = movement < 0.5;
      if (isStill) stableFrames++;
      else stableFrames = 0;

      const settled = stableFrames >= 3 && distance < window.innerHeight; // not bouncing
      const closeEnough = isStill && Math.abs(rect.top) < TARGET_TOLERANCE + 140; // near threshold

      if (settled || closeEnough || elapsedFrames > MAX_FRAMES) {
        releaseLock();
        return;
      }
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);

    // Hard safety: always release after 4s no matter what.
    lockSafetyTimeout.current = window.setTimeout(releaseLock, 4000);
  };

  return (
    <>
      <nav
        style={{ zIndex: 100 }}
        className={cn(
          'fixed top-0 left-0 right-0 w-full border-b backdrop-blur-[18px] transition-[background-color,border-color,box-shadow] duration-300 ease-out',
          isScrolled
            ? 'border-white/10 bg-[#050507]/85 shadow-[0_8px_30px_rgba(0,0,0,0.35)]'
            : 'border-white/5 bg-[#050507]/55'
        )}
      >
        <div className="mx-auto flex w-[min(1180px,calc(100%-40px))] max-w-full items-center justify-center min-h-[68px]">
          {/* Desktop nav */}
          <div ref={navRef} className="hidden lg:flex relative items-center">
            <span
              aria-hidden
              className="absolute top-1/2 h-9 rounded-full accent-gradient-bg shadow-[0_4px_18px_rgba(34,211,238,0.32)] pointer-events-none will-change-[left,width,opacity]"
              style={{
                left: indicator.left,
                width: indicator.width,
                transform: 'translateY(-50%)',
                opacity: indicator.ready ? 1 : 0,
                transition: indicator.ready
                  ? 'left 520ms cubic-bezier(0.22, 1, 0.36, 1), width 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease'
                  : 'opacity 0ms',
              }}
            />
            {navLinks.map((link) => {
              const id = link.href.substring(1);
              const isActive = activeSection === id;
              return (
                <a
                  key={link.href}
                  ref={setLinkRef(id)}
                  href={link.href}
                  onClick={(e) => handleScrollTo(e, link.href)}
                  className={cn(
                    'relative z-10 px-4 h-9 inline-flex items-center text-xs font-extrabold font-jakarta tracking-wide rounded-full transition-colors duration-300',
                    isActive ? 'text-[#02130d]' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={cn(
              'flex lg:hidden ml-auto h-[42px] w-[42px] items-center justify-center rounded-2xl border bg-white/5 transition-all duration-300',
              isMenuOpen ? 'border-cyan-400/30 bg-cyan-400/10' : 'border-white/10 hover:border-cyan-400/30 hover:bg-cyan-400/10'
            )}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile overlay */}
      <div
        style={{ zIndex: 110 }}
        className={cn(
          'fixed inset-0 bg-[#050507]/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden',
          isMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        )}
        onClick={closeMenu}
      />

      {/* Mobile sheet */}
      <div
        style={{ zIndex: 115 }}
        className={cn(
          'fixed inset-x-4 max-w-[400px] mx-auto top-20 rounded-[28px] lg:hidden bg-[#0a0a0e]/95 backdrop-blur-xl border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.5)] transition-all duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)] flex flex-col overflow-hidden',
          isMenuOpen ? 'opacity-100 translate-y-0 scale-100 visible' : 'opacity-0 -translate-y-4 scale-95 invisible pointer-events-none'
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <div className="font-heading text-base font-bold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full accent-gradient-bg" /> Menu
          </div>
          <button
            onClick={closeMenu}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={mobileListRef} className="relative flex-1 overflow-y-auto w-full p-3 grid gap-1 content-start">
          <span
            aria-hidden
            className="absolute left-3 right-3 rounded-2xl accent-gradient-bg shadow-[0_8px_24px_rgba(34,211,238,0.28)] pointer-events-none will-change-[top,height,opacity]"
            style={{
              top: mobileIndicator.top,
              height: mobileIndicator.height,
              opacity: mobileIndicator.ready ? 1 : 0,
              transition: mobileIndicator.ready
                ? 'top 480ms cubic-bezier(0.22, 1, 0.36, 1), height 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease'
                : 'opacity 0ms',
            }}
          />

          {navLinks.map((link, idx) => {
            const id = link.href.substring(1);
            const isActive = activeSection === id;
            return (
              <a
                key={link.href}
                ref={setMobileLinkRef(id)}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.href)}
                style={{ transitionDelay: `${isMenuOpen ? idx * 30 : 0}ms` }}
                className={cn(
                  'relative z-10 flex items-center rounded-2xl px-5 py-3.5 text-sm font-extrabold font-jakarta transition-[opacity,transform,color] duration-300',
                  isMenuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3',
                  isActive ? 'text-[#02130d]' : 'text-slate-300 hover:text-white'
                )}
              >
                {link.label}
              </a>
            );
          })}
        </div>
      </div>
    </>
  );
}
