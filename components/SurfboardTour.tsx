"use client";

import ShotTabs from "./ShotTabs";

/*
  Pictures of the parts of Surfboard I built, behind a row of labels. Each is a reconstruction of
  the app drawn in HTML, so it stays sharp at any size.
*/

const STEP_MS = 8000;

type Step = {
  name: string;
  url: string;
  label: string;
  Visual: () => React.ReactNode;
};

const steps: Step[] = [
  {
    name: "eSignatures",
    url: "surfboard.team/acme/approvals/option-grants",
    label:
      "A PDF with signature and date fields placed for two signers, one of whom has signed",
    Visual: ESignatures,
  },
  {
    name: "Document editor",
    url: "surfboard.team/acme/updates/q3-board-update",
    label: "A board update with a table, a slash command menu and a comment",
    Visual: Editor,
  },
  {
    name: "Permissions",
    url: "surfboard.team/acme/data-room/board-deck",
    label:
      "A share dialog giving people and groups edit, comment or view access",
    Visual: Permissions,
  },
  {
    name: "Meetings",
    url: "surfboard.team/acme/meetings/q3-board-meeting",
    label:
      "A board meeting with RSVPs, a timed agenda and a vote on last quarter’s minutes",
    Visual: Meetings,
  },
  {
    name: "Platform",
    url: "sb-cdk · cdk deploy",
    label:
      "Before and after: APIs about 8 times faster, 486 CloudFormation resources down to 121, deploys about 2.5 times faster",
    Visual: Platform,
  },
];

export default function SurfboardTour() {
  return (
    <ShotTabs
      id="sb"
      label="Parts of Surfboard I built"
      ms={STEP_MS}
      shots={steps.map((s) => ({
        name: s.name,
        label: s.label,
        node: (
          <div className="tour-stage">
            <div className="sbw">
              <div className="sbw-bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>{s.url}</span>
              </div>
              <div className="sbw-body" aria-hidden="true">
                <s.Visual />
              </div>
            </div>
          </div>
        ),
      }))}
    />
  );
}

function Avatar({ name, color }: { name: string; color: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span className="sb-av" style={{ background: color }}>
      {initials}
    </span>
  );
}

function Shell({
  active,
  children,
}: {
  active: number;
  children: React.ReactNode;
}) {
  return (
    <div className="sb-app">
      <nav className="sb-rail">
        <b>S</b>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <i key={i} className={i === active ? "on" : undefined} />
        ))}
      </nav>
      <div className="sb-main">{children}</div>
    </div>
  );
}

function Lines({ n, last = 60 }: { n: number; last?: number }) {
  return (
    <span className="sb-lines">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={i === n - 1 ? { width: `${last}%` } : undefined} />
      ))}
    </span>
  );
}

function ESignatures() {
  return (
    <Shell active={3}>
      <div className="sb-es">
        <aside className="sb-es-side">
          <div className="sb-seg">
            <span>Individually</span>
            <span className="on">Together</span>
          </div>
          <p className="sb-es-hint">
            Everyone signs one copy, in their own spots.
          </p>
          <p className="sb-es-label">Signers</p>
          <div className="sb-es-card">
            <Avatar name="Priya Shah" color="#F4673C" />
            <span>
              Priya Shah
              <small className="ok">
                <Icon name="check" /> Signed
              </small>
            </span>
          </div>
          <div className="sb-es-card">
            <Avatar name="Sam Ortiz" color="#0F727D" />
            <span>
              Sam Ortiz
              <small>2 fields placed</small>
            </span>
            <div className="sb-es-chips">
              {["Signature", "Initials", "Date", "Text"].map((t) => (
                <em key={t}>
                  <Icon name="add" /> {t}
                </em>
              ))}
            </div>
          </div>
          <p className="sb-es-label">Save signed copy to</p>
          <p className="sb-es-folder">
            <Icon name="folder" /> Data room / Equity
          </p>
        </aside>
        <div className="sb-es-view">
          <div className="sb-es-bar">
            <span className="sb-es-progress">
              1 of 2 signed
              <i>
                <b />
              </i>
            </span>
            <span className="sb-es-pages">
              <Icon name="back" /> 1 of 3 <Icon name="chevron" />
            </span>
            <span className="sb-es-actions">
              <span className="sb-btn">Next</span>
            </span>
          </div>
          <div className="sb-es-page">
            <p className="sb-es-head">
              <span>ACME, INC.</span>
              <span>Confidential</span>
            </p>
            <strong>Stock Option Grant Agreement</strong>
            <p>
              <b>1. Grant.</b> The Company grants the Optionee an option to
              purchase 10,000 shares of Common Stock at $0.42 per share.
            </p>
            <p>
              <b>2. Vesting.</b> 25% of the shares vest after one year, and the
              rest monthly over the following 36 months.
            </p>
            <div className="sb-es-sign">
              <div>
                <div className="sb-es-slot done">
                  <em>Priya Shah</em>
                  <small>2026-10-12 9:41AM EST</small>
                </div>
                <small>Company signature</small>
                <div className="sb-es-slot done short">
                  <b>Oct 12, 2026</b>
                </div>
                <small>Date</small>
              </div>
              <div>
                <div className="sb-es-slot on">
                  <div className="sb-es-tools">
                    <Avatar name="Sam Ortiz" color="#0F727D" />
                    <i />
                    Required <span className="sb-switch" />
                    <i />
                    <Icon name="trash" />
                  </div>
                  Signature
                  <small>Sam Ortiz</small>
                  <u className="nw" />
                  <u className="ne" />
                  <u className="sw" />
                  <u className="se" />
                </div>
                <small>Optionee signature</small>
                <div className="sb-es-slot placed short">
                  Date
                  <small>Sam Ortiz</small>
                </div>
                <small>Date</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

function Editor() {
  return (
    <Shell active={1}>
      <div className="sb-doc">
        <div className="sb-doc-page">
          <strong className="sb-title">Q3 board update</strong>
          <p className="sb-by">
            <Avatar name="Jordan Lee" color="#0F727D" /> Jordan Lee · edited 4
            min ago
          </p>
          <b className="sb-h">Highlights</b>
          <ul className="sb-list">
            <li>
              Closed 14 new customers, including{" "}
              <mark>two enterprise pilots</mark>
              <ul>
                <li>Both pilots run through December</li>
                <li>Annual contracts drafted for Q4</li>
              </ul>
            </li>
            <li>Net burn down 7% quarter over quarter</li>
          </ul>
          <b className="sb-h">Financials</b>
          <table className="sb-table">
            <tbody>
              <tr>
                <td>Metric</td>
                <td>Q2</td>
                <td>Q3</td>
              </tr>
              <tr>
                <td>ARR</td>
                <td>$1.8M</td>
                <td>$2.3M</td>
              </tr>
              <tr>
                <td>Runway</td>
                <td>19 months</td>
                <td>22 months</td>
              </tr>
            </tbody>
          </table>
          <p className="sb-typing">
            /ta
            <span className="sb-caret" />
          </p>
          <div className="sb-slash">
            <span className="on">
              <TableIcon /> Insert table
            </span>
            <span>
              <ClipIcon /> Attach file
            </span>
          </div>
        </div>
        <aside className="sb-comment">
          <p className="sb-comment-by">
            <Avatar name="Priya Shah" color="#F4673C" />
            <span>
              Priya Shah
              <small>2 min ago</small>
            </span>
          </p>
          Can we add the expected contract value for each?
          <span className="sb-reply">Reply</span>
        </aside>
      </div>
    </Shell>
  );
}

function TableIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1.3em" height="1.3em" fill="currentColor">
      <path d="M10 10.02h5V21h-5zM17 21h3c1.1 0 2-.9 2-2v-9h-5zm3-18H5c-1.1 0-2 .9-2 2v3h19V5c0-1.1-.9-2-2-2M3 19c0 1.1.9 2 2 2h3V10H3z" />
    </svg>
  );
}

function ClipIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1.3em" height="1.3em" fill="currentColor">
      <path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6z" />
    </svg>
  );
}

function Permissions() {
  const rows: { name: string; sub: string; role: string; color?: string }[] = [
    {
      name: "Jordan Lee",
      sub: "jordan@acme.co · you",
      role: "Owner",
      color: "linear-gradient(135deg, #1a9aa6, #0f727d)",
    },
    { name: "Board members", sub: "Group · 5 people", role: "Can comment" },
    { name: "Observers", sub: "Group · 2 people", role: "Can view" },
    {
      name: "Sam Ortiz",
      sub: "sam@acme.co",
      role: "Can edit",
      color: "linear-gradient(135deg, #f89a73, #f4673c)",
    },
  ];
  return (
    <Shell active={4}>
      <div className="sb-dim">
        <Lines n={3} />
        <Lines n={3} last={40} />
      </div>
      <div className="sb-dialog">
        <strong>Share “Board deck”</strong>
        <div className="sb-tabs">
          <span className="on">People and groups</span>
          <span>Link settings</span>
        </div>
        <div className="sb-invite">Add people or groups</div>
        {rows.map(({ name, sub, role, color }) => (
          <div className="sb-perm" key={name}>
            {color ? (
              <Avatar name={name} color={color} />
            ) : (
              <span className="sb-group">
                <svg
                  viewBox="0 0 24 24"
                  width="1.25em"
                  height="1.25em"
                  fill="currentColor"
                >
                  <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3m-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3m0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5m8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5" />
                </svg>
              </span>
            )}
            <span>
              {name}
              <small>{sub}</small>
            </span>
            {role === "Owner" ? (
              <em className="owner">Owner</em>
            ) : (
              <em>
                {role}
                <svg
                  viewBox="0 0 24 24"
                  width="1.2em"
                  height="1.2em"
                  fill="currentColor"
                >
                  <path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z" />
                </svg>
              </em>
            )}
          </div>
        ))}
        <div className="sb-dialog-foot">
          <span className="sb-btn ghost">Copy link</span>
          <span className="sb-btn">Done</span>
        </div>
      </div>
    </Shell>
  );
}

const ICONS = {
  event:
    "M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2m0 16H5V10h14zm0-12H5V6h14zm-7 5h5v5h-5z",
  clock:
    "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2M12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8m.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
  place:
    "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7M7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 2.88-2.88 7.19-5 9.88C9.92 16.21 7 11.85 7 9m5-2.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5",
  more: "M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z",
  play: "M8 5v14l11-7z",
  add: "M13 7h-2v4H7v2h4v4h2v-4h4v-2h-4zm-1-5C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8",
  chevron: "M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
  back: "M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z",
  trash:
    "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z",
  folder:
    "M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8z",
  check:
    "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8z",
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="sb-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d={ICONS[name]} />
    </svg>
  );
}

function Meetings() {
  const agenda: [string, string][] = [
    ["Welcome", "5m"],
    ["Q3 financials", "20m"],
    ["Hiring plan", "15m"],
    ["Approve Q2 minutes", "5m"],
  ];
  return (
    <Shell active={2}>
      <div className="sb-meet">
        <aside className="sb-msb">
          <strong className="sb-msb-title">Q3 board meeting</strong>
          <p className="sb-acc">
            Event Info <Icon name="more" />
          </p>
          <p className="sb-info">
            <Icon name="event" /> Thursday, October 15
          </p>
          <p className="sb-info">
            <Icon name="clock" /> 10:00 AM – 11:00 AM
          </p>
          <p className="sb-info">
            <Icon name="place" />{" "}
            <span className="sb-link">zoom.us/j/4821</span>
          </p>
          <div className="sb-info sb-going">
            <span className="sb-rsvp-btn">
              <Icon name="check" /> Attending
              <Icon name="more" />
            </span>
            <span className="sb-stack">
              <Avatar name="Priya Shah" color="#F4673C" />
              <Avatar name="Sam Ortiz" color="#04383E" />
              <Avatar name="Jordan Lee" color="#0F727D" />
            </span>
          </div>
          <p className="sb-acc">
            Agenda <Icon name="more" />
          </p>
          <ol className="sb-outline">
            {agenda.map(([t, d], i) => (
              <li key={t} className={i === 1 ? "on" : undefined}>
                <span>{t}</span>
                <small>{d}</small>
              </li>
            ))}
          </ol>
          <div className="sb-msb-foot">
            <span>
              <Icon name="clock" /> Total: 45m
            </span>
            <span className="sb-btn">
              <Icon name="play" /> Present
            </span>
          </div>
        </aside>
        <div className="sb-item">
          <p className="sb-item-head">
            <strong>Q3 financials</strong>
            <small>20m · Sam Ortiz</small>
          </p>
          <ul className="sb-list">
            <li>Revenue up 28% on Q2, led by two enterprise pilots</li>
            <li>
              Burn down 7%, extending runway to 22 months
              <ul>
                <li>Hiring plan assumes two engineers in Q1</li>
              </ul>
            </li>
          </ul>
          <b className="sb-h">Action items</b>
          <p className="sb-task">
            <i /> <span>Share the updated runway model</span>{" "}
            <Avatar name="Sam Ortiz" color="#04383E" />
          </p>
          <p className="sb-task done">
            <i /> <span>Circulate Q3 board deck</span>{" "}
            <Avatar name="Jordan Lee" color="#0F727D" />
          </p>
        </div>
      </div>
    </Shell>
  );
}

function Platform() {
  const groups: {
    title: string;
    before: string;
    after: string;
    ratio: number;
  }[] = [
    {
      title: "API response time",
      before: "1x",
      after: "8x faster",
      ratio: 1 / 8,
    },
    {
      title: "CloudFormation resources",
      before: "486",
      after: "121",
      ratio: 121 / 486,
    },
    {
      title: "Deploy time",
      before: "1x",
      after: "2.5x faster",
      ratio: 1 / 2.5,
    },
  ];
  return (
    <div className="sb-term">
      <p>
        <span>$</span> cdk deploy --all
      </p>
      <p className="dim">✔ synthesized 1 stack · lambda memorySize retuned</p>
      <div className="sb-bars">
        {groups.map((g) => (
          <div key={g.title}>
            <h4>{g.title}</h4>
            <div>
              <small>Before</small>
              <i style={{ width: "100%" }} />
              <b>{g.before}</b>
            </div>
            <div>
              <small>After</small>
              <i className="hot" style={{ width: `${g.ratio * 100}%` }} />
              <b>{g.after}</b>
            </div>
          </div>
        ))}
      </div>
      <p className="ok">✔ SurfboardApi deployed · CDK v2</p>
    </div>
  );
}
