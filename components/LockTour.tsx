"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";

import { clamp } from "@/components/lock/math";
import type { Pointed, Scene, Tag } from "@/components/lock/scene";
import {
  ASLEEP,
  intent,
  SECTIONS,
  type Hit,
  type SectionId,
  type Task,
} from "@/components/lock/story";
import poster from "@/public/images/lock-board.webp";

const amount = (amps: number): [string, string] => {
  if (amps < 1e-3) return [(amps * 1e6).toFixed(0), "µA"];
  if (amps < 0.1) return [(amps * 1e3).toFixed(amps < 1e-2 ? 1 : 0), "mA"];
  return [amps.toFixed(1), "A"];
};

/** The tour's four chapters, with how many seconds each one plays for. */
const CHAPTERS = [
  { name: "The board", length: 14 },
  { name: "At work", length: 12.5 },
  { name: "Inside", length: 11 },
  { name: "On the door", length: 12.5 },
];

const INTRO =
  "I drew the control board around an nRF52832, a single chip that runs both the firmware and the radio. It’s 77.5 by 43.5 mm, with every part on one side so it can be soldered by hand.";

/**
 * Labels the scene draws over itself. They live in their own component because they move with
 * the camera, and re-rendering only them keeps the rest of the page still.
 */
function Tags({
  sink,
  onUse,
}: {
  sink: RefObject<(tags: Tag[]) => void>;
  onUse: (hit: Hit) => void;
}) {
  const [tags, setTags] = useState<Tag[]>([]);
  useEffect(() => {
    sink.current = setTags;
    return () => {
      sink.current = () => {};
    };
  }, [sink]);
  if (!tags.length) return null;
  return (
    <div className="lock-tags lock-live">
      <svg aria-hidden="true">
        {tags.map((t) => (
          <g
            key={t.id}
            style={{ opacity: t.fade }}
            data-strong={t.strong || undefined}
            data-muted={t.muted || undefined}
          >
            <line x1={t.x} y1={t.y} x2={t.lx} y2={t.ly} />
            <circle cx={t.x} cy={t.y} r={t.strong ? 4.5 : 3.5} />
          </g>
        ))}
      </svg>
      {tags.map((t) => (
        <button
          key={t.id}
          type="button"
          className="lock-tag"
          data-side={t.side}
          data-strong={t.strong || undefined}
          data-muted={t.muted || undefined}
          style={{
            opacity: t.fade,
            transform: `translate(${t.lx}px, ${t.ly}px)`,
            pointerEvents: t.fade > 0.5 ? undefined : "none",
          }}
          onClick={() => onUse(t.hit)}
        >
          <span>
            <strong>{t.title}</strong>
            {t.detail && <small className="lock-tag-detail">{t.detail}</small>}
            {t.note && <small>{t.note}</small>}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * The smart lock in 3D, in one screen. It plays through four chapters on its own: the circuit
 * board, the board at work, the parts inside, and the lock on a door with its wall unit. Touching
 * anything stops the tour and leaves the lock to the visitor.
 */
export default function LockTour() {
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const unit = useRef<HTMLElement>(null);
  /** The same reading again, inside the animation, for phones where the text is out of sight. */
  const miniNumber = useRef<HTMLSpanElement>(null);
  const miniUnit = useRef<HTMLElement>(null);
  const scene = useRef<Scene | null>(null);

  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [section, setSection] = useState<SectionId | null>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [say, setSay] = useState(ASLEEP.say);
  const [apart, setApart] = useState(1);
  const [pointed, setPointed] = useState<Pointed | null>(null);
  const tagSink = useRef<(tags: Tag[]) => void>(() => {});

  /** Where the tour is: chapter, seconds into it, and the next thing to do. */
  const clock = useRef({ chapter: 0, t: 0, next: 0 });
  /** Whether enough of the lock is on screen for the tour to run. */
  const inView = useRef(false);

  const focus = (id: SectionId | null) => {
    setSection(id);
    scene.current?.setFocus(id);
  };
  const start = (next: Task) => {
    // Once the motor is going, asking again would only reverse it halfway.
    if (task === next && next !== "checkin") return;
    scene.current?.run(next);
  };
  const pull = (v: number) => {
    setApart(v);
    scene.current?.setApart(v);
  };
  const goTo = (i: number) => {
    setChapter(i);
    clock.current = { chapter: i, t: 0, next: 0 };
    bar.current?.style.setProperty("--done", "0");
    scene.current?.setChapter(i);
    focus(null);
    if (i === 2) pull(1);
  };

  /** What the tour does in each chapter, in seconds from its start. */
  const script: [number, () => void][][] = [
    [
      [3, () => focus("brain")],
      [5.6, () => focus("power")],
      [8.2, () => focus("boost")],
      [10.8, () => focus("driver")],
      [13.2, () => focus(null)],
    ],
    [[0.9, () => start("move")]],
    [
      [3, () => pull(0)],
      [4.8, () => start("move")],
    ],
    [[1.4, () => start("door")]],
  ];
  /** Anything the visitor does takes over from the tour. */
  const takeOver = () => setPlaying(false);

  /** Tapping a part or its label: what that does depends on the chapter. */
  const act = (hit: Hit, fromTag = false) => {
    takeOver();
    const i = intent(chapter, hit);
    if (!i) return;
    if ("section" in i)
      focus(fromTag && i.section === section ? null : i.section);
    else if ("toggle" in i) pull(apart > 0.5 ? 0 : 1);
    else start(i.task);
  };

  // The tour's clock and the canvas run outside React, so they reach the newest versions here.
  const latest = useRef({ script, goTo, act });
  useEffect(() => {
    latest.current = { script, goTo, act };
  });
  /** Previous and next keep the tour playing if it was, from the start of the new chapter. */
  const step = (by: number) =>
    goTo((chapter + by + CHAPTERS.length) % CHAPTERS.length);
  const resume = () => {
    goTo(chapter);
    setPlaying(true);
  };

  useEffect(() => {
    if (!playing || state !== "ready") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (inView.current) {
        const c = clock.current;
        const { script, goTo } = latest.current;
        c.t += dt;
        const cues = script[c.chapter];
        while (c.next < cues.length && cues[c.next][0] <= c.t)
          cues[c.next++][1]();
        const { length } = CHAPTERS[c.chapter];
        bar.current?.style.setProperty(
          "--done",
          clamp(c.t / length).toFixed(4),
        );
        if (c.t >= length) goTo((c.chapter + 1) % CHAPTERS.length);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, state]);

  useEffect(() => {
    const stageEl = stage.current;
    const cv = canvas.current;
    if (!stageEl || !cv) return;

    const abort = new AbortController();
    const { signal } = abort;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let live: Scene | null = null;
    /** Goes up each time the graphics are lost, so a load already under way is dropped. */
    let round = 0;
    let giveUp = 0;
    /** How far the board has built itself, from 0 to 1. It happens once, on first sight. */
    let built = still ? 1 : 0;
    let building = 0;

    const build = () => {
      if (built >= 1 || building || !live) return;
      let last = performance.now();
      const tick = (now: number) => {
        built = Math.min(1, built + (now - last) / 1700);
        last = now;
        live?.setArrival(built);
        building = built < 1 ? requestAnimationFrame(tick) : 0;
      };
      building = requestAnimationFrame(tick);
    };

    const resize = () => {
      if (!live) return;
      const box = stageEl.getBoundingClientRect();
      // The chapters, not their wrapper: on phones the wrapper has no box of its own.
      const text = copy.current
        ?.querySelector(".lock-chapters")
        ?.getBoundingClientRect();
      // Wide screens put the text beside the lock, narrow ones below it.
      const beside = !!text && text.top < box.bottom - 40;
      const left = beside
        ? clamp((text.right - box.left + 48) / box.width, 0, 0.6)
        : 0.03;
      stageEl.style.setProperty(
        "--text-edge",
        beside ? `${Math.round(left * box.width)}px` : "0px",
      );
      live.resize(
        box.width,
        box.height,
        Math.min(window.devicePixelRatio || 1, 2),
        // Wide screens leave a margin all round so the lock doesn't overpower the text beside it.
        {
          left: beside ? left + 0.02 : left,
          right: beside ? 0.94 : 0.97,
          // Underneath the text, bands above and below hold the labels, and the controls sit
          // at the very bottom.
          top: beside ? 0.15 : 0.17,
          // Below, the lower labels keep clear of the controls and a two-line status above them.
          bottom: beside ? 0.83 : Math.min(0.68, (box.height - 156) / box.height),
        },
      );
    };

    const load = async () => {
      const mine = round;
      const stale = () => signal.aborted || mine !== round;
      try {
        const { loadScene } = await import("@/components/lock/scene");
        const made = await loadScene(
          cv,
          {
            onPoint: setPointed,
            onTags: (tags) => tagSink.current(tags),
            onSay: setSay,
            onAmps: (amps) => {
              const [n, u] = amount(amps);
              for (const el of [number.current, miniNumber.current])
                if (el) el.textContent = n;
              for (const el of [unit.current, miniUnit.current])
                if (el) el.textContent = ` ${u}`;
            },
            onTask: setTask,
          },
          still,
          signal,
        );
        if (stale()) return made.destroy();
        live = scene.current = made;
        live.setChapter(clock.current.chapter);
        live.setArrival(built);
        live.setVisible(true);
        resize();
        sized.observe(stageEl);
        near.disconnect();
        onScreen.observe(stageEl);
        setState("ready");
        if (!still) setPlaying(true);
      } catch (error) {
        if (stale()) return;
        console.warn(
          "The 3D lock couldn’t start, so a picture is shown.",
          error,
        );
        setState("failed");
      }
    };

    const sized = new ResizeObserver(resize);
    const onScreen = new IntersectionObserver(
      ([entry]) => {
        live?.setVisible(entry.isIntersecting);
        inView.current = entry.intersectionRatio >= 0.5;
        if (inView.current) build();
      },
      { threshold: [0, 0.5] },
    );
    // Fetch the models shortly before they scroll into view, and only then.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        load();
      },
      { rootMargin: "1400px 0px" },
    );
    near.observe(stageEl);

    // Sleep, a graphics driver restart or too many 3D tabs can take the graphics away. Show the
    // picture meanwhile, and build the scene again when the browser gives them back.
    const lost = (e: Event) => {
      e.preventDefault();
      round++;
      onScreen.disconnect();
      sized.disconnect();
      live?.destroy();
      live = scene.current = null;
      setState("waiting");
      setSection(null);
      setTask(null);
      setSay(ASLEEP.say);
      setApart(1);
      setPointed(null);
      tagSink.current([]);
      window.clearTimeout(giveUp);
      giveUp = window.setTimeout(() => setState("failed"), 8000);
    };
    const restored = () => {
      window.clearTimeout(giveUp);
      setState("waiting");
      load();
    };
    cv.addEventListener("webglcontextlost", lost, { signal });
    cv.addEventListener("webglcontextrestored", restored, { signal });

    let held: { x: number; y: number; moved: boolean } | null = null;
    const local = (e: PointerEvent): [number, number] => {
      const box = cv.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top];
    };
    const down = (e: PointerEvent) => {
      if (e.button) return;
      held = { x: e.clientX, y: e.clientY, moved: false };
      cv.setPointerCapture(e.pointerId);
      live?.point(...local(e));
    };
    const move = (e: PointerEvent) => {
      if (!held) {
        cv.style.cursor = live?.point(...local(e)) ? "pointer" : "grab";
        return;
      }
      const dx = e.clientX - held.x;
      const dy = e.clientY - held.y;
      if (!held.moved && Math.hypot(dx, dy) < 6) return;
      held = { x: e.clientX, y: e.clientY, moved: true };
      live?.leave();
      live?.drag(dx, e.pointerType === "touch" ? 0 : dy);
      cv.style.cursor = "grabbing";
    };
    const up = () => {
      if (held && !held.moved) {
        const hit = live?.use();
        if (hit) latest.current.act(hit);
      }
      held = null;
      cv.style.cursor = "grab";
    };
    cv.addEventListener("pointerdown", down, { signal });
    cv.addEventListener("pointermove", move, { signal });
    cv.addEventListener("pointerup", up, { signal });
    cv.addEventListener("pointercancel", () => (held = null), { signal });
    // A finger can't hover, so after a tap the part's name and what the tap did stay up a moment.
    let linger = 0;
    cv.addEventListener("pointerdown", () => window.clearTimeout(linger), {
      signal,
    });
    cv.addEventListener(
      "pointerleave",
      (e) => {
        window.clearTimeout(linger);
        if (e.pointerType === "touch")
          linger = window.setTimeout(() => live?.leave(), 1800);
        else live?.leave();
      },
      { signal },
    );
    signal.addEventListener("abort", () => window.clearTimeout(linger));

    return () => {
      abort.abort();
      window.clearTimeout(giveUp);
      cancelAnimationFrame(building);
      near.disconnect();
      onScreen.disconnect();
      sized.disconnect();
      live?.destroy();
      scene.current = null;
    };
  }, []);

  const chosen = SECTIONS.find((s) => s.id === section);

  const chapters = [
    {
      title: "The board that runs my smart lock",
      // While the tour plays, parts light up too quickly to read about each one.
      body: (playing ? null : chosen?.body) ?? INTRO,
      after: (
        <p className="lock-hint lock-live">
          Drag to turn it, and tap any label or part to see what it is.
        </p>
      ),
    },
    {
      title: "It sleeps until there’s work",
      body: "Tap a labelled part to give the board something to do, and follow it along the real copper. Orange is power and white is signal.",
      after: (
        <div className="lock-live">
          <p className="lock-amps">
            <span ref={number}>15</span>
            <small ref={unit}> µA</small>
          </p>
          <p className="lock-say">{say}</p>
        </div>
      ),
    },
    {
      title: "Then it has to move a deadbolt",
      body: "A stepper motor turns the knob through a 40 to 95 tooth gear pair. The third gear drives an encoder, so the lock knows when you’ve turned it yourself.",
      after: (
        <p className="lock-hint lock-live">
          Point at any piece to see what it is. Tap the case to pull it apart
          or put it back together, and tap the motor or the handle to turn it.
        </p>
      ),
    },
    {
      title: "It fits over the deadbolt you have",
      body: "The lock mounts over the thumb-turn on the inside of the door, so there’s nothing to drill and the key still works outside. The wall unit hangs nearby on USB power. It hears your phone over Wi‑Fi, or over Bluetooth while you set it up, and passes encrypted commands to the lock over a low-power radio.",
      after: (
        <>
          <p className="lock-hint lock-live">
            Tap the wall unit to send a command, or tap the lock’s handle to
            turn it by hand and watch the lock report back.
          </p>
          <p className="lock-say lock-live">
            {task === "door" || task === "manual" ? say : "\u00a0"}
          </p>
        </>
      ),
    },
  ];

  return (
    <div
      className="lock"
      data-state={state}
      data-playing={playing || undefined}
    >
      <div className="lock-stage" ref={stage}>
        <Image
          className="lock-poster"
          src={poster}
          alt="3D view of the lock’s black circuit board, with a radio module on the left and the motor electronics on the right"
          sizes="(max-width: 900px) 94vw, 760px"
        />
        <canvas ref={canvas} aria-hidden="true" onPointerDown={takeOver} />
        <Tags sink={tagSink} onUse={(hit) => latest.current.act(hit, true)} />
        {pointed && (
          <p
            className="lock-label"
            aria-hidden="true"
            style={{ transform: `translate(${pointed.x}px, ${pointed.y}px)` }}
          >
            <span>
              <strong>{pointed.title}</strong>
              {pointed.detail}
            </span>
          </p>
        )}
        <p
          className="lock-status lock-live"
          aria-hidden="true"
          data-on={
            chapter === 1 ||
            (chapter === 3 && (task === "door" || task === "manual")) ||
            undefined
          }
        >
          <b hidden={chapter !== 1}>
            <span ref={miniNumber}>15</span>
            <small ref={miniUnit}> µA</small>
          </b>
          <span>{say}</span>
        </p>
        <div className="lock-transport">
          <button
            type="button"
            className="lock-step"
            aria-label="Previous chapter"
            onClick={() => step(-1)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          <button
            type="button"
            className="lock-play lock-live"
            onClick={playing ? takeOver : resume}
            aria-label={playing ? "Pause the tour" : "Play the tour"}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              {playing ? (
                <path d="M4 3h3v10H4zM9 3h3v10H9z" />
              ) : (
                <path d="M5 2.5v11l9-5.5z" />
              )}
            </svg>
            {playing ? "Pause" : "Play tour"}
          </button>
          <button
            type="button"
            className="lock-step"
            aria-label="Next chapter"
            onClick={() => step(1)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>

      <div className="lock-copy wrap">
        <div ref={copy}>
          <nav className="lock-rail" aria-label="Chapters">
            {CHAPTERS.map((c, i) => (
              <button
                key={c.name}
                type="button"
                aria-current={i === chapter ? "step" : undefined}
                onClick={() => {
                  takeOver();
                  goTo(i);
                }}
              >
                {c.name}
                <i ref={i === chapter ? bar : undefined} />
              </button>
            ))}
          </nav>
          <div className="lock-chapters">
            {chapters.map((c, i) => (
              <section
                key={c.title}
                className="lock-chapter"
                data-on={i === chapter || undefined}
                inert={i !== chapter}
              >
                <h3>{c.title}</h3>
                <p>{c.body}</p>
                {c.after}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
