import type { Metadata } from "next";
import Link from "next/link";

import {
  education,
  freelance,
  type Job,
  kaiwa,
  nimbledesk,
  person,
  skills,
  surfboard,
} from "@/content/resume";

export const metadata: Metadata = {
  title: "Résumé",
  description: "Work history, education and skills for Rory Gudka, software engineer.",
};

function Role({ job }: { job: Job }) {
  return (
    <div className="cv-role">
      <div className="cv-row">
        <h4>
          {job.title} <a href={job.url}>{job.label}</a>
        </h4>
        <span>{job.dates}</span>
      </div>
      <ul>
        {job.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </div>
  );
}

export default function Resume() {
  return (
    <>
      <header className="site-header wrap cv-bar">
        <Link href="/" className="wordmark">
          {person.name}
        </Link>
        {/* A saved copy, so everyone gets the same one-page layout whatever their browser.
            Run `npm run resume:pdf` after changing the résumé to refresh it. */}
        <a className="button" href="/Rory-Gudka-Resume.pdf" download>
          Download PDF
        </a>
      </header>
      <main className="cv">
        <header className="cv-head">
          <h1>{person.name}</h1>
          <p>
            <a href={`mailto:${person.email}`}>{person.email}</a>
            <a href={`https://www.${person.site}`}>{person.site}</a>
            {/* Printed copies can't be clicked, so they show the address instead of the label. */}
            <a href={person.github}>
              <span className="cv-screen">GitHub</span>
              <span className="cv-print">{person.github.replace("https://", "")}</span>
            </a>
            <a href={person.linkedin}>
              <span className="cv-screen">LinkedIn</span>
              <span className="cv-print">{person.linkedin.replace("https://www.", "")}</span>
            </a>
          </p>
        </header>

        <section>
          <h2>Experience</h2>
          <h3>Daommo, Inc.</h3>
          <Role job={kaiwa} />
          <Role job={surfboard} />
          <h3>Independent</h3>
          <Role job={freelance} />
        </section>

        <section>
          <h2>Projects</h2>
          <Role job={nimbledesk} />
        </section>

        <section>
          <h2>Education</h2>
          {education.map((e) => (
            <div className="cv-row" key={e.school}>
              <p>
                <strong>{e.school}</strong>, {e.detail}
              </p>
              <span>{e.dates}</span>
            </div>
          ))}
        </section>

        <section>
          <h2>Skills</h2>
          <dl>
            {skills.map((s) => (
              <div key={s.name}>
                <dt>{s.name}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </>
  );
}
