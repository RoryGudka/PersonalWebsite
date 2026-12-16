import type { Metadata } from "next";
import Link from "next/link";

import PrintButton from "@/components/PrintButton";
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
        <PrintButton />
      </header>
      <main className="cv">
        <header className="cv-head">
          <h1>{person.name}</h1>
          <p>
            <a href={`mailto:${person.email}`}>{person.email}</a>
            <a href={`https://www.${person.site}`}>{person.site}</a>
            <a href={person.github}>github.com/RoryGudka</a>
            <a href={person.linkedin}>LinkedIn</a>
          </p>
        </header>

        <section>
          <h2>Experience</h2>
          <h3>Daommo, Inc.</h3>
          <Role job={kaiwa} />
          <Role job={surfboard} />
          <h3>Gudka Ventures LLC</h3>
          <Role job={nimbledesk} />
          <h3>Independent</h3>
          <Role job={freelance} />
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
