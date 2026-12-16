import Image from "next/image";
import Link from "next/link";

import { Monitor, PhoneLandscape } from "@/components/Devices";
import SurfboardTour from "@/components/SurfboardTour";
import KaiwaShots from "@/components/KaiwaScreens";
import LockTour from "@/components/LockTour";
import { education, kaiwa, nimbledesk, person, skills, surfboard } from "@/content/resume";
import glenfinnan from "@/public/images/glenfinnan.webp";
import holocron from "@/public/images/holocron.webp";
import nimbledeskPc from "@/public/images/nimbledesk-pc.webp";
import nimbledeskPhone from "@/public/images/nimbledesk-phone.webp";
import tcgsanctum from "@/public/images/tcgsanctum.webp";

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
    title: "Measured, then changed",
    body: "A test bench runs the real host and client through twelve simulated networks and reads the delay from barcodes stamped into each frame. It showed my first transport was holding video back, so I replaced it.",
  },
  {
    title: "Control that reaches all of Windows",
    body: "A system service keeps the session alive through admin prompts and the sign-in screen. Virtual monitors match the size of your device, and virtual controllers pass a gamepad straight to the game.",
  },
  {
    title: "Sharing with limits",
    body: "Invite a friend or coworker into a session and decide whether they can watch, use a controller, type or move the mouse, and what they’re allowed to see.",
  },
];

const timeline = [
  { when: "2020", what: "Started electrical engineering at UVA" },
  { when: "2021", what: "Joined Surfboard as a full stack developer", href: "#experience" },
  { when: "2023", what: "Studied Japanese at Waseda, in Tokyo" },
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
            <h1>I build whole products, from circuit board to App&nbsp;Store.</h1>
            <div>
              <p className="lede">
                I’m Rory, a software engineer. I’ve spent five years building Surfboard, a platform
                for company boards. This year I also launched a remote desktop with its own streaming
                engine, and a language app you practice by calling.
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
                A peer-to-peer remote desktop that streams up to 4K at 120 fps, quick enough to play
                games on. I founded it and I’m its only engineer, from the video encoder to the App
                Store listing.
              </p>
              <p>
                Live on Windows, iPhone, iPad and the web, with Android on the way.{" "}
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
              <h2>Five years at Daommo, two products.</h2>
              <p className="lede">
                I joined in June 2021, while still at university, to work on Surfboard. In January
                2026 I became a co-founder as we started building for learners.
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
                  Where companies run their boards: meetings, approvals, votes and investor
                  updates. I’m the largest contributor to both the frontend and backend, with about
                  1,460 merged pull requests.
                </p>
                <ul>
                  <li>
                    Built eSignatures end to end, from placing and assigning fields to detecting
                    them on the page automatically.
                  </li>
                  <li>
                    Replaced the document editor across the stack, moving from Quill to Slate and
                    adding tables, slash commands, comments and version history.
                  </li>
                  <li>
                    Built granular permissions and sharing: roles, groups, secure links, and
                    access by board and by document.
                  </li>
                  <li>
                    Built meetings with timed agendas, votes on minutes and calendar invites with
                    RSVPs, alongside Stripe, QuickBooks and Slack integrations.
                  </li>
                  <li>
                    Made the APIs about 8x faster by retuning Lambda memory, and cut CloudFormation
                    resources from 486 to 121 with deploys about 2.5x faster.
                  </li>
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
              <Image src={tcgsanctum} alt="TCGSanctum’s deck page, listing tournament decks with the cost to finish each one" sizes="(max-width: 640px) 94vw, 600px" />
              <div className="project-card-body">
                <h3>TCGSanctum</h3>
                <p>
                  A home for Pokémon card collections. Photograph a binder page and a vision model I
                  fine-tuned identifies the cards, right in the browser. It follows daily prices and
                  tournament results, then suggests decks you’re close to finishing.
                </p>
                <Out href="https://www.tcgsanctum.com">tcgsanctum.com</Out>
              </div>
            </article>
            <article className="project-card">
              <Image src={holocron} alt="The Holocron, a wall of Star Wars comic covers with owned issues in color" sizes="(max-width: 640px) 94vw, 600px" />
              <div className="project-card-body">
                <h3>The Holocron</h3>
                <p>
                  My Star Wars comic collection, set against the full run of every series. The ones I
                  own are in color and the rest wait in gray.
                </p>
                <Out href="https://holocron.rorygudka.com">holocron.rorygudka.com</Out>
              </div>
            </article>
            <article className="project-card">
              <Image src={glenfinnan} alt="Glenfinnan Horses home page, with horses grazing in front of autumn trees" sizes="(max-width: 640px) 94vw, 600px" />
              <div className="project-card-body">
                <h3>Glenfinnan Horses</h3>
                <p>
                  Freelance work for a horse farm in Virginia, with an admin portal for running
                  listings and inquiries.
                </p>
                <Out href="https://www.glenfinnan-horses.com">glenfinnan-horses.com</Out>
              </div>
            </article>
            <article className="project-card">
              <div className="project-card-type" aria-hidden="true">
                <span>dictionary</span>
                <span>辞書</span>
                <span>diccionario</span>
                <span>dictionnaire</span>
              </div>
              <div className="project-card-body">
                <h3>Uni-Dictionary</h3>
                <p>
                  Looks up words, phrases and whole sentences between any two languages, and explains
                  how the options differ. Being rebuilt for release.
                </p>
                <Out href="https://uni-dictionary.com">uni-dictionary.com</Out>
              </div>
            </article>
          </div>
        </section>

        <section id="hardware" className="hardware">
          <div className="wrap split">
            <h2>My degree is in electrical engineering.</h2>
            <p className="lede">
              This is a smart lock that fits over the deadbolt you already have. It began as my
              capstone at the University of Virginia, and I kept going. Here’s the second version,
              starting with its control board.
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
            <div>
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
