import Image from "next/image";
import Link from "next/link";

import { Monitor, PhoneLandscape } from "@/components/Devices";
import SurfboardTour from "@/components/SurfboardTour";
import KaiwaShots from "@/components/KaiwaScreens";
import LockTour from "@/components/LockTour";
import { education, kaiwa, nimbledesk, person, skills, surfboard } from "@/content/resume";
import glenfinnan from "@/public/images/glenfinnan-og.jpg";
import holocron from "@/public/images/holocron-og.png";
import lexaro from "@/public/images/lexaro-og.png";
import nimbledeskPc from "@/public/images/nimbledesk-pc.webp";
import nimbledeskPhone from "@/public/images/nimbledesk-phone.webp";
import tcgsanctum from "@/public/images/tcgsanctum-og.jpg";

// Cards are one column up to 640px, then two columns until the 1240px wrap caps them at 604px.
const projectSizes = "(max-width: 640px) 94vw, (max-width: 1300px) 46vw, 604px";

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className="link" href={href}>
      {children}
    </a>
  );
}

const engineering = [
  {
    title: "Its own streaming engine",
    body: "A C++ host captures the desktop, encodes on the GPU and sends H.265 or H.264 over WebRTC. I built the congestion control, pacing and loss recovery, and patched the NVIDIA, AMD and Intel encoder plugins underneath.",
  },
  {
    title: "Benchmarked frame by frame",
    body: "A test bench runs the real host and client through twelve simulated networks and times every frame from capture to screen. It showed my first transport was holding video back, so I replaced it, reaching a 21 ms median on a simulated local network.",
  },
  {
    title: "Control that reaches all of Windows",
    body: "A system service keeps the session running through UAC prompts and the Windows lock screen. It authenticates with a machine key at boot, so a PC is reachable as soon as it’s powered on, even with no monitor, keyboard or signed-in user.",
  },
  {
    title: "Shared sessions",
    body: "Invite a friend or coworker into a session and choose what they can see and whether they can use a controller, keyboard or mouse. A guest’s gamepad appears to Windows as a real controller, so they can play without touching the host’s keyboard.",
  },
];

// A shorter list than the résumé, so the bullets stay level with the tour
// beside them: the editor migration, permissions and the two Lambda changes.
// Picked by position in surfboard.bullets, so recheck if those are reordered.
const surfboardHomeBullets = [2, 3, 4, 5].map((i) => surfboard.bullets[i]);

const timeline = [
  { when: "2020", what: "Started electrical engineering at UVA", href: "#education" },
  { when: "2021", what: "Joined Surfboard as a full stack developer", href: "#experience" },
  { when: "2023", what: "Studied Japanese at Waseda, in Tokyo", href: "#education" },
  { when: "2024", what: "Graduated, after building a smart lock", href: "#hardware" },
  { when: "Jan 2026", what: "Co-founded Kaiwa", href: "#experience", now: true },
  { when: "Jul 2026", what: "Launched NimbleDesk", href: "#nimbledesk", now: true },
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header wrap">
        <Link href="/" className="wordmark">
          {person.name}
        </Link>
        <nav aria-label="Main">
          <a href="#nimbledesk">NimbleDesk</a>
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#hardware" className="nav-wide">Hardware</a>
          <Link href="/resume">Résumé</Link>
        </nav>
      </header>

      <main id="main">
        <section className="hero wrap">
          <div className="hero-copy">
            <h1>I build whole products, from circuit boards to iOS&nbsp;apps.</h1>
            <div>
              <p className="lede">
                I’m Rory, a software engineer. I’ve spent five years building Surfboard, a platform
                for company boards. This year I co-founded Kaiwa, a language app you practice by
                calling, and launched NimbleDesk, a low-latency remote desktop app built for gaming.
              </p>
              <p className="actions">
                <a className="button" href={`mailto:${person.email}`}>
                  Email me
                </a>
                <Link className="link" href="/resume">
                  Read my résumé
                </Link>
              </p>
            </div>
          </div>
          <ol className="timeline" aria-label="Timeline">
            {timeline.map((t) => (
              <li key={t.when} className={t.now ? "now" : undefined}>
                <span className="timeline-when">{t.when}</span>
                {t.href ? (
                  <a className="timeline-what" href={t.href}>
                    {t.what}
                  </a>
                ) : (
                  <span className="timeline-what">{t.what}</span>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section id="nimbledesk" className="wrap section">
          <div className="split">
            <h2>NimbleDesk puts your PC on any screen.</h2>
            <div>
              <p className="lede">
                A peer-to-peer remote desktop app built for gaming, streaming up to 4K at 120 fps
                with hardware encoding. I founded it and I’m its only engineer, from the video
                encoder to the App Store listing.
              </p>
              <p className="platforms">
                Live on Windows, iOS, Android and the web.
                <Out href={nimbledesk.url}>{nimbledesk.label}</Out>
              </p>
            </div>
          </div>
          <div className="shot-dark">
            <div className="nd-scene">
              <div className="nd-monitor">
                <Monitor
                  src={nimbledeskPc}
                  alt="A knight riding a horse toward a castle, in a game running on a Windows PC"
                  sizes="(max-width: 1280px) 70vw, 800px"
                  ratio="1600 / 733"
                />
              </div>
              <div className="nd-phone">
                <PhoneLandscape
                  src={nimbledeskPhone}
                  alt="The same game streamed to a phone, with on-screen controller buttons"
                  sizes="(max-width: 1280px) 50vw, 560px"
                />
              </div>
              <div className="nd-badge nd-badge-connected" aria-hidden="true">
                <span className="nd-dot" />
                <span>
                  <strong>Connected to Studio PC</strong>
                  From Rory’s iPhone · 24 ms
                </span>
              </div>
              <div className="nd-badge nd-badge-quality" aria-hidden="true">
                <span className="nd-tile">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
                  </svg>
                </span>
                <span>
                  <strong>4K · 120 fps</strong>
                  Hardware-accelerated
                </span>
              </div>
            </div>
          </div>
          <div className="notes">
            {engineering.map((e) => (
              <div key={e.title}>
                <h3>{e.title}</h3>
                <p>{e.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="experience" className="band">
          <div className="wrap section">
            <div className="split">
              <h2>Five years and two products at Daommo.</h2>
              <p className="lede">
                I started on Surfboard in June 2021, after my first year at UVA. In January 2026 I
                became a co-founder as we started building for learners.
              </p>
            </div>

            <article className="role">
              <KaiwaShots />
              <div>
                <h3>Kaiwa</h3>
                <p className="meta">
                  Co-founder and engineer, {kaiwa.dates}
                  <Out href={kaiwa.url}>{kaiwa.label}</Out>
                </p>
                <p className="role-lede">
                  Call or text an AI partner who speaks the language you’re learning, and switch to
                  English when you get stuck. I’m the only developer.
                </p>
                <ul>
                  {kaiwa.bullets.slice(1).map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </article>

            <article className="role">
              <div>
                <h3>Surfboard</h3>
                <p className="meta">
                  Full stack developer, {surfboard.dates}
                  <Out href={surfboard.url}>{surfboard.label}</Out>
                </p>
                <p className="role-lede">
                  Where companies run their boards: meetings, resolutions, eSignatures and investor
                  updates. I’m the largest contributor to both the frontend and backend, with 1,462
                  merged pull requests.
                </p>
                <ul>
                  {surfboardHomeBullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
              <SurfboardTour />
            </article>
          </div>
        </section>

        <section id="projects" className="wrap section">
          <h2>Smaller projects</h2>
          <div className="project-grid">
            <article className="project-card">
              <Image src={lexaro} alt="Lexaro, a dictionary that lets you look up anything: a word, a phrase or a whole sentence" sizes={projectSizes} quality={90} />
              <div className="project-card-body">
                <h3>Lexaro</h3>
                <p>
                  A dictionary for what a translation leaves out. Look up a word, phrase or whole
                  sentence and it explains the tone, slang and social context behind it, breaking
                  sentences down piece by piece. Every result has a follow-up chat for anything still
                  unclear.
                </p>
                <Out href="https://lexaro.app">lexaro.app</Out>
              </div>
            </article>
            <article className="project-card">
              <Image src={glenfinnan} alt="Glenfinnan Horses: well-mannered horses, raised on a family farm in Central Virginia" sizes={projectSizes} quality={90} />
              <div className="project-card-body">
                <h3>Glenfinnan Horses</h3>
                <p>
                  Freelance work for a horse farm in Virginia, which has helped them sell four horses
                  so far. The site has an admin portal for publishing listings with photos and videos,
                  and a contact form that sends inquiries straight to their inbox.
                </p>
                <Out href="https://www.glenfinnan-horses.com">glenfinnan-horses.com</Out>
              </div>
            </article>
            <article className="project-card">
              <Image src={tcgsanctum} alt="TCGSanctum logo beside a fan of Venusaur, Charizard and Blastoise cards" sizes={projectSizes} quality={90} />
              <div className="project-card-body">
                <h3>TCGSanctum</h3>
                <p>
                  A home for Pokémon card collections. I fine-tuned a vision model so you can scan
                  entire binder pages into your collection, right in the browser. It tracks daily card
                  prices, suggests decks you’re close to finishing and lets you browse friends’
                  collections.
                </p>
                <Out href="https://www.tcgsanctum.com">tcgsanctum.com</Out>
              </div>
            </article>
            <article className="project-card">
              <Image src={holocron} alt="The Holocron: a Star Wars comic collection" sizes={projectSizes} quality={90} />
              <div className="project-card-body">
                <h3>The Holocron</h3>
                <p>
                  My Star Wars comic collection, checked against every series ever published, spanning
                  over 2,000 issues and 5,500 covers across Canon and Legends. It turns the gaps in
                  series I’ve started into a want list I can check while browsing shops.
                </p>
                <Out href="https://holocron.rorygudka.com">holocron.rorygudka.com</Out>
              </div>
            </article>
          </div>
        </section>

        <section id="hardware" className="hardware">
          <div className="wrap split">
            <h2>My degree is in electrical engineering.</h2>
            <p className="lede">
              For my capstone at the University of Virginia, I built a smart lock that fits over the
              deadbolt you already have. I kept working on it after graduating. Here’s the second
              version, starting with its control board.
            </p>
          </div>
          <LockTour />
          <div className="wrap background">
            <div>
              <h3>Skills</h3>
              <dl className="skills">
                {skills.map((g) => (
                  <div key={g.name}>
                    <dt>{g.name}</dt>
                    <dd>{g.items}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div id="education">
              <h3>Education</h3>
              <ul className="schools">
                {education.map((e) => (
                  <li key={e.school}>
                    <strong>{e.school}</strong>
                    {e.detail}
                    <small>{e.dates}</small>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <h2>Say hello.</h2>
          <a className="footer-email" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <p className="footer-links">
            <a href={person.github}>GitHub</a>
            <a href={person.linkedin}>LinkedIn</a>
            <Link href="/resume">Résumé</Link>
          </p>
        </div>
      </footer>
    </>
  );
}
