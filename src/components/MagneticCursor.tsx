import { useEffect, useRef } from 'react';

interface MagneticCursorProps {
  calmMode: boolean;
}

export default function MagneticCursor({ calmMode }: MagneticCursorProps) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (calmMode) return;
    if (typeof window === 'undefined') return;

    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (coarseQuery.matches || motionQuery.matches) return;

    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!ring || !labelEl) return;

    let mouseX = -120;
    let mouseY = -120;
    let curX = -120;
    let curY = -120;
    let curScale = 1;
    let targetScale = 1;
    let activeTarget: HTMLElement | null = null;
    let isVisible = false;
    let rafId = 0;

    const setLabel = (text: string) => {
      if (labelEl.textContent !== text) {
        labelEl.textContent = text;
      }
      labelEl.style.opacity = text ? '1' : '0';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isVisible = true;
      mouseX = e.clientX;
      mouseY = e.clientY;

      const el = (e.target as HTMLElement | null)?.closest('[data-magnetic]') as HTMLElement | null;
      if (el !== activeTarget) {
        activeTarget = el;
        if (el) {
          targetScale = el.dataset.magneticScale ? Number(el.dataset.magneticScale) : 2.15;
          setLabel(el.dataset.magneticLabel || '');
        } else {
          targetScale = 1;
          setLabel('');
        }
      }
    };

    const onPointerLeave = () => {
      isVisible = false;
      activeTarget = null;
      targetScale = 1;
      setLabel('');
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    const tick = () => {
      let destX = mouseX;
      let destY = mouseY;

      if (activeTarget) {
        const rect = activeTarget.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        // Subtle magnetic pull toward element center without stealing precision
        destX = mouseX + (cx - mouseX) * 0.22;
        destY = mouseY + (cy - mouseY) * 0.22;
      }

      curX += (destX - curX) * 0.22;
      curY += (destY - curY) * 0.22;
      curScale += (targetScale - curScale) * 0.2;

      ring.style.opacity = isVisible ? '1' : '0';
      ring.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate3d(-50%, -50%, 0) scale(${curScale})`;

      if (activeTarget) {
        ring.style.borderColor = '#E63B1F';
      } else {
        ring.style.borderColor = 'rgba(230, 59, 31, 0.75)';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [calmMode]);

  if (calmMode) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 hidden md:flex items-center justify-center w-8 h-8 rounded-full border border-[#E63B1F]/75 opacity-0 transition-colors duration-150"
      style={{ willChange: 'transform, opacity' }}
    >
      <span
        ref={labelRef}
        className="font-mono text-[7px] font-medium tracking-tight text-[#F7F6F2] bg-[#0B0B0C] px-1 py-0.5 leading-none opacity-0 transition-opacity duration-150"
      />
    </div>
  );
}
