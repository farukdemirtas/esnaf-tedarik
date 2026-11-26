"use client";

import { useEffect, useState } from "react";

export type AdSlide = {
  id: string;
  title: string;
  src: string;
  href: string;
  width: number;
  height: number;
};

export function AdCarousel({ slides }: { slides: AdSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const current = slides[index] ?? slides[0];

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((n) => (n + 1) % count), 5000);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (!current) return null;

  function go(next: number) {
    setIndex((next + count) % count);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Kampanya bannerları"
      className="mb-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
        <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
          {slides.map((slide, i) => (
            <a
              key={slide.id}
              href={slide.href}
              className="block w-full min-w-full shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              style={{ aspectRatio: `${slide.width} / ${slide.height}` }}
              aria-hidden={i !== index}
              tabIndex={i === index ? 0 : -1}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={slide.src} alt={slide.title} width={slide.width} height={slide.height} className="h-full w-full object-cover" />
            </a>
          ))}
        </div>
        <span className="pointer-events-none absolute top-2 right-2 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-white uppercase">
          Reklam
        </span>
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Önceki banner"
              className="absolute top-1/2 left-2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg text-brand-950 shadow hover:bg-white"
              onClick={() => go(index - 1)}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Sonraki banner"
              className="absolute top-1/2 right-2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg text-brand-950 shadow hover:bg-white"
              onClick={() => go(index + 1)}
            >
              ›
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`${i + 1}. banner: ${slide.title}`}
                  aria-current={i === index ? "true" : undefined}
                  className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-white/70"}`}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
