"use client";

import { useEffect, useRef, type ReactNode } from 'react';

interface ParallaxHeroProps {
  background: ReactNode;
  children: ReactNode;
}

// Writes styles straight to the DOM so scrolling never re-renders React.
export function ParallaxHero({ background, children }: ParallaxHeroProps) {
  const backgroundRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const move = (el: HTMLElement | null, factor: number) => {
        if (el) el.style.transform = `translate3d(0, ${y * factor}px, 0)`;
      };
      move(backgroundRef.current, 0.3);
      move(overlayRef.current, 0.55);
      move(contentRef.current, -0.2);
      move(dividerRef.current, 0.1);
      if (contentRef.current) {
        contentRef.current.style.opacity = String(Math.max(0, 1 - y / 900));
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update(); // the browser may restore a scroll position
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Initial transforms match scrollY = 0, keeping the same layer order before hydration */}
      <div
        ref={backgroundRef}
        className="parallax-bg"
        style={{ transform: 'translate3d(0, 0px, 0)' }}
      >
        {background}
        <div
          ref={overlayRef}
          className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/80"
        />
      </div>

      <div ref={contentRef} className="parallax-content text-center px-4 relative z-10">
        {children}
      </div>

      <div ref={dividerRef} className="curved-section-divider">
        <div className="absolute bottom-0 left-0 right-0 bg-black/95 h-[100px]" />
      </div>
    </section>
  );
}
