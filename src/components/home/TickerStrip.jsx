import { useEffect, useRef, useState } from 'react';
import { isReducedMotion } from '@/lib/motion';

function TickerItems({ isClone = false }) {
  return (
    <div
      aria-hidden={isClone || undefined}
      className={`${isClone ? 'kl-marquee-clone ' : ''}flex items-center gap-gutter-xl shrink-0 px-gutter-md lg:px-gutter-lg`}
    >
      <span className="font-mono text-mono-sm whitespace-nowrap">100% AUTHENTICATED SNEAKERS</span>
      <span className="text-light-primary font-mono text-mono-sm" aria-hidden="true">
        //
      </span>
      <span dir="rtl" className="font-label text-label-md whitespace-nowrap">
        ضمانت اصالت بی‌قیدوشرط
      </span>
      <span className="text-light-primary font-mono text-mono-sm" aria-hidden="true">
        //
      </span>
      <span className="font-mono text-mono-sm whitespace-nowrap">
        NIKE • JORDAN • ADIDAS • NEW BALANCE • ASICS
      </span>
      <span className="text-light-primary font-mono text-mono-sm" aria-hidden="true">
        //
      </span>
      <span dir="rtl" className="font-label text-label-md whitespace-nowrap">
        ۷۲ ساعت مهلت تعویض سایز
      </span>
      <span className="text-light-primary font-mono text-mono-sm" aria-hidden="true">
        //
      </span>
      <span className="font-mono text-mono-sm whitespace-nowrap">EU 36 — 47</span>
      <span className="text-light-primary font-mono text-mono-sm" aria-hidden="true">
        //
      </span>
    </div>
  );
}

export default function TickerStrip() {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return undefined;

    let onscreen = true;
    const syncPlayState = () => {
      setPaused(document.hidden || !onscreen || isReducedMotion());
    };

    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      syncPlayState();
    });
    observer.observe(viewport);

    let lastY = window.scrollY;
    let rafReset = 0;
    const onScroll = () => {
      if (isReducedMotion() || !onscreen || document.hidden) return;
      const delta = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      const anim = track.getAnimations?.()[0];
      if (!anim) return;
      const boost = Math.min(2.4, 1 + delta * 0.03);
      anim.playbackRate = boost;
      window.clearTimeout(rafReset);
      rafReset = window.setTimeout(() => {
        if (anim.playbackRate !== 1) anim.playbackRate = 1;
      }, 140);
    };

    document.addEventListener('visibilitychange', syncPlayState);
    window.addEventListener('scroll', onScroll, { passive: true });
    syncPlayState();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayState);
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(rafReset);
    };
  }, []);

  return (
    <div
      ref={viewportRef}
      data-paused={paused ? 'true' : 'false'}
      className="kl-marquee-viewport bg-light-inverse-surface text-light-inverse-on-surface border-b border-dark-outline-variant py-2.5 lg:py-3"
    >
      <div ref={trackRef} className="kl-marquee-track items-center">
        <TickerItems />
        <TickerItems isClone />
      </div>
    </div>
  );
}
