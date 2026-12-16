import Image from "next/image";
import ShotTabs from "./ShotTabs";
import kaiwaShot from "@/public/images/kaiwa.webp";

/*
  Kaiwa's screens on a phone, behind a row of labels. The first is a screenshot; the rest are
  drawn in HTML from the app's own styles, so they stay sharp. Inside a screen, 1em is 16px on a
  390px wide phone.
*/

const DIEGO = "#c9437a";

export default function KaiwaShots() {
  return (
    <ShotTabs
      id="kw"
      label="Screens from Kaiwa"
      className="kw-shots"
      shots={[
        {
          name: "Friends",
          label: "Kaiwa’s home screen, a list of conversation partners in six languages",
          node: (
            <Phone>
              <Image src={kaiwaShot} alt="" sizes="300px" />
            </Phone>
          ),
        },
        {
          name: "Calls",
          label:
            "A voice call with Diego in Spanish: a transcript with translations, a correction, and call controls",
          node: (
            <Phone>
              <Call />
            </Phone>
          ),
        },
        {
          name: "Study",
          label: "The Study tab: A1 Spanish grammar units, with how well each level is mastered",
          node: (
            <Phone>
              <Study />
            </Phone>
          ),
        },
        {
          name: "Flashcards",
          label: "A flashcard showing la playa, the beach, with Again and Good buttons",
          node: (
            <Phone>
              <Flashcard />
            </Phone>
          ),
        },
      ]}
    />
  );
}

function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="phone">
      <div className="kw-screen" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

const PATHS = {
  close: "M18 6 6 18M6 6l12 12",
  hint: "M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z",
  slow: "M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
  mic: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3",
  repeat: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  end: "M10.7 13.3a16 16 0 0 0 3.4 2.6l1.3-1.3a2 2 0 0 1 2.1-.4c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.4 2.1L8 9.7M22 2 2 22",
  pen: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  chevron: "m9 18 6-6-6-6",
  down: "m6 9 6 6 6-6",
  back: "m15 18-6-6 6-6",
  speaker: "M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14",
  home: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  chat: "M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3 21l2-5.3A8.5 8.5 0 1 1 21 11.5z",
  book: "M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z",
  user: "M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21a7 7 0 0 1 14 0",
};

function I({ d }: { d: keyof typeof PATHS }) {
  return (
    <svg className="kw-i" viewBox="0 0 24 24">
      <path d={PATHS[d]} />
    </svg>
  );
}

function Call() {
  return (
    <div className="kw-call">
      <div className="kw-call-head">
        <span className="kw-av" style={{ background: DIEGO }}>
          D
        </span>
        <div>
          <b>Diego</b>
          <small>02:14</small>
        </div>
        <span className="kw-round">
          <I d="close" />
        </span>
      </div>
      <div className="kw-msgs">
        <div className="kw-bub">
          ¡Hola! Soy Diego, de Sevilla. ¿Cómo estás?
          <small>Hi! I’m Diego, from Seville. How are you?</small>
        </div>
        <div className="kw-bub me">
          Muy bien, gracias.
          <small>Very well, thanks.</small>
        </div>
        <div className="kw-bub">
          ¿Qué tal tu fin de semana?
          <small>How was your weekend?</small>
        </div>
        <div className="kw-bub me">
          Fui a la playa con mis amigo.
          <small>I went to the beach with my friends.</small>
        </div>
        <span className="kw-corr">
          <I d="pen" /> Correction <I d="chevron" />
        </span>
        <div className="kw-bub">
          ¡Qué bien! ¿A qué playa fuisteis?
          <small>Nice! Which beach did you go to?</small>
        </div>
      </div>
      <div className="kw-ctrls">
        {(
          [
            ["hint", "Hint"],
            ["slow", "Slower"],
          ] as const
        ).map(([d, t]) => (
          <span key={t} className="kw-ctrl">
            <span className="kw-round">
              <I d={d} />
            </span>
            {t}
          </span>
        ))}
        <span className="kw-mic">
          <I d="mic" />
        </span>
        {(
          [
            ["repeat", "Repeat"],
            ["end", "End"],
          ] as const
        ).map(([d, t]) => (
          <span key={t} className={`kw-ctrl${d === "end" ? " end" : ""}`}>
            <span className="kw-round">
              <I d={d} />
            </span>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function Ring({ value }: { value: number }) {
  const c = 2 * Math.PI * 9;
  return (
    <svg className="kw-ring" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="9" strokeDasharray={`${c * value} ${c}`} />
    </svg>
  );
}

function Study() {
  return (
    <div className="kw-study">
      <h4>Study</h4>
      <div className="kw-seg">
        <span className="on">Grammar</span>
        <span>Words</span>
      </div>
      <div className="kw-pills">
        {["A1", "A2", "B1", "B2", "C1", "C2"].map((d, i) => (
          <span key={d} className={i === 0 ? "on" : ""}>
            {d}
          </span>
        ))}
      </div>
      <div className="kw-unit open">
        <I d="down" />
        Greetings and Introductions
      </div>
      {(
        [
          ["Subject pronouns", 1],
          ["Ser: present tense", 0.7],
          ["Tú and usted", 0.35],
          ["Llamarse: present tense", 0],
        ] as const
      ).map(([n, v]) => (
        <div key={n} className="kw-level">
          {n}
          <Ring value={v} />
        </div>
      ))}
      {["Farewells and European Origins", "Nationalities Around the World", "Alphabet Names"].map((n) => (
        <div key={n} className="kw-unit">
          <I d="chevron" />
          {n}
        </div>
      ))}
      <Nav />
    </div>
  );
}

function Nav() {
  return (
    <div className="kw-nav">
      {(
        [
          ["home", "Home"],
          ["chat", "Chat"],
          ["book", "Study"],
          ["user", "Profile"],
        ] as const
      ).map(([d, t]) => (
        <span key={t} className={t === "Study" ? "on" : ""}>
          <I d={d} />
          {t}
        </span>
      ))}
    </div>
  );
}

function Flashcard() {
  return (
    <div className="kw-fc">
      <div className="kw-fc-top">
        <I d="back" />
        <span className="kw-prog">
          <i style={{ width: "40%" }} />
        </span>
        <small>4 / 10</small>
      </div>
      <div className="kw-card">
        <b>la playa</b>
        <i />
        <span>the beach</span>
      </div>
      <span className="kw-hear">
        <I d="speaker" /> Hear it
      </span>
      <div className="kw-grade">
        <span>Again</span>
        <span className="go">Good</span>
      </div>
    </div>
  );
}
