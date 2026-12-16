"use client";

import { useEffect, useRef, useState } from "react";

export type Shot = {
  /** The tab's label. */
  name: string;
  /** What the picture shows, for screen readers. */
  label: string;
  node: React.ReactNode;
};

/**
 * Pictures behind a row of labels. It plays through them on its own, each label's line filling
 * while its picture is up, and stops for good once the visitor picks one. It pauses while off
 * screen and doesn't play at all for people who prefer reduced motion.
 */
export default function ShotTabs({
  id,
  shots,
  label,
  ms = 7000,
  className = "",
}: {
  id: string;
  shots: Shot[];
  label: string;
  ms?: number;
  className?: string;
}) {
  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.35,
    });
    if (root.current) observer.observe(root.current);
    return () => {
      media.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  // On narrow screens the labels scroll sideways: keep the current one in view.
  useEffect(() => {
    const row = rail.current;
    const tab = row?.children[active] as HTMLElement | undefined;
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  const playing = autoplay && !reduced;

  function choose(i: number) {
    setAutoplay(false);
    setActive(i);
  }

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const j = (i + step + shots.length) % shots.length;
    choose(j);
    document.getElementById(`${id}-tab-${j}`)?.focus();
  }

  const shot = shots[active];

  return (
    <div className={`shots ${className}`} ref={root} data-playing={playing || undefined}>
      <div className="shots-rail" role="tablist" aria-label={label} ref={rail}>
        {shots.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.name}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${id}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => choose(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {s.name}
              <i>
                {on && (
                  <b
                    key={`${active}-${playing}`}
                    style={
                      playing
                        ? {
                            animationDuration: `${ms}ms`,
                            animationPlayState: visible ? "running" : "paused",
                          }
                        : undefined
                    }
                    onAnimationEnd={() => setActive((a) => (a + 1) % shots.length)}
                  />
                )}
              </i>
            </button>
          );
        })}
      </div>
      <div
        id={`${id}-panel`}
        className="shots-stage"
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
      >
        <div className="shots-shot" role="img" aria-label={shot.label} key={active}>
          {shot.node}
        </div>
      </div>
    </div>
  );
}
