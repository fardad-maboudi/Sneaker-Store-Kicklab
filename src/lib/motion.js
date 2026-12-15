import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
export const DESKTOP_QUERY = '(min-width: 1024px)';

export const KICKLAB_EASE = {
  out: 'power3.out',
  expo: 'expo.out',
  inOut: 'power2.inOut',
  snap: 'back.out(1.4)',
  subtle: 'power1.out',
};

export function isReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Deterministic mono telemetry decode for dir="ltr" technical tags only.
 * Never run on Persian/Arabic text so glyph ligatures stay intact.
 */
export function scrambleMonoElement(el, finalText, { duration = 0.55, delay = 0 } = {}) {
  if (!el) return () => {};
  const target = finalText ?? el.textContent ?? '';
  if (isReducedMotion()) {
    el.textContent = target;
    return () => {};
  }

  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789//--';
  const proxy = { progress: 0 };
  const tween = gsap.to(proxy, {
    progress: 1,
    duration,
    delay,
    ease: 'power2.out',
    onUpdate: () => {
      const revealed = Math.floor(proxy.progress * target.length);
      let out = '';
      for (let i = 0; i < target.length; i += 1) {
        const ch = target[i];
        if (i < revealed || ch === ' ' || ch === '/' || ch === ':' || ch === '•' || ch === '—') {
          out += ch;
        } else {
          out += glyphs[(i * 7 + Math.floor(proxy.progress * 23)) % glyphs.length];
        }
      }
      el.textContent = out;
    },
    onComplete: () => {
      el.textContent = target;
    },
  });

  return () => {
    tween.kill();
    el.textContent = target;
  };
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

function toPersianDigits(numStr) {
  return numStr.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/**
 * Counts up a numeric badge/KPI cleanly while preserving prefix/suffix and numeral script.
 */
export function animateNumericCounter(
  el,
  {
    end,
    prefix = '',
    suffix = '',
    persian = false,
    useGrouping = true,
    duration = 1.05,
    delay = 0,
    scrollTrigger = null,
  },
) {
  if (!el) return null;
  const format = (val) => {
    const rounded = Math.round(val);
    const formatted = useGrouping
      ? new Intl.NumberFormat(persian ? 'fa-IR' : 'en-US').format(rounded)
      : persian
        ? toPersianDigits(String(rounded))
        : String(rounded);
    return `${prefix}${formatted}${suffix}`;
  };

  if (isReducedMotion()) {
    el.textContent = format(end);
    return null;
  }

  const state = { value: 0 };
  return gsap.to(state, {
    value: end,
    duration,
    delay,
    ease: 'power2.out',
    scrollTrigger,
    onUpdate: () => {
      el.textContent = format(state.value);
    },
    onComplete: () => {
      el.textContent = format(end);
    },
  });
}

/**
 * Attaches GPU-accelerated pointer tilt/parallax inside an overflow-hidden frame.
 * Only activates on fine pointer devices without reduced motion.
 */
export function bindStudioStagePointer(stageEl, targetEl, { shift = 14, scale = 1.045, rotate = 1.6 } = {}) {
  if (!stageEl || !targetEl || typeof window === 'undefined') return () => {};
  if (isReducedMotion() || !window.matchMedia(FINE_POINTER_QUERY).matches) return () => {};

  const xTo = gsap.quickTo(targetEl, 'x', { duration: 0.45, ease: 'power3.out' });
  const yTo = gsap.quickTo(targetEl, 'y', { duration: 0.45, ease: 'power3.out' });
  const rYTo = gsap.quickTo(targetEl, 'rotationY', { duration: 0.45, ease: 'power3.out' });
  const rXTo = gsap.quickTo(targetEl, 'rotationX', { duration: 0.45, ease: 'power3.out' });
  const scaleTo = gsap.quickTo(targetEl, 'scale', { duration: 0.4, ease: 'power2.out' });

  gsap.set(stageEl, { perspective: 900 });

  const onMove = (e) => {
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    xTo(nx * shift);
    yTo(ny * shift);
    rYTo(nx * rotate * 2);
    rXTo(-ny * rotate * 2);
  };

  const onEnter = () => {
    scaleTo(scale);
  };

  const onLeave = () => {
    xTo(0);
    yTo(0);
    rYTo(0);
    rXTo(0);
    scaleTo(1);
  };

  stageEl.addEventListener('pointermove', onMove);
  stageEl.addEventListener('pointerenter', onEnter);
  stageEl.addEventListener('pointerleave', onLeave);

  return () => {
    stageEl.removeEventListener('pointermove', onMove);
    stageEl.removeEventListener('pointerenter', onEnter);
    stageEl.removeEventListener('pointerleave', onLeave);
    gsap.killTweensOf(targetEl);
  };
}

export { gsap, ScrollTrigger };
