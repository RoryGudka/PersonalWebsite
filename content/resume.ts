/** Single source for work history. The home page and /resume both read from here. */

export const person = {
  name: "Rory Gudka",
  email: "rory.gudka@gmail.com",
  site: "rorygudka.com",
  github: "https://github.com/RoryGudka",
  linkedin: "https://www.linkedin.com/in/rory-gudka-125490200/",
};

export type Job = {
  title: string;
  dates: string;
  url: string;
  label: string;
  bullets: string[];
};

export const surfboard: Job = {
  title: "Full Stack Developer, Surfboard",
  dates: "June 2021 – Present",
  url: "https://www.surfboard.team",
  label: "surfboard.team",
  bullets: [
    "Largest contributor to both the frontend and backend of a Next.js and AWS board management platform, with 1,462 merged pull requests.",
    "Built core features including eSignatures, resolutions, meetings and surveys, and integrated Stripe billing, QuickBooks, Slack and calendar invites with RSVPs.",
    "Migrated the rich text editor from Quill to Slate, converting all stored content and adding tables, slash commands, inline comments and version history.",
    "Built the user, group and role-based permissions system controlling access to each board and document, plus secure links for sharing documents outside the platform.",
    "Diagnosed CPU-starved Lambda APIs and retuned their memory allocation, which also sets their CPU, making API responses about 6x faster.",
    "Cut deploy times about 2.5x by consolidating the Lambda APIs from 486 CloudFormation resources to 121, and bundling time by 83% with a parallel esbuild pipeline.",
    "Migrated the web app from client-side React to Next.js, later to Next.js 15 and React 19, and lazy-loaded dialogs and other on-demand UI to cut the bundle by about 40%.",
  ],
};

export const kaiwa: Job = {
  title: "Co-founder & Engineer, Kaiwa",
  dates: "January 2026 – Present",
  url: "https://www.joinkaiwa.com",
  label: "joinkaiwa.com",
  bullets: [
    "Sole developer of a language learning app where learners call or message an AI conversation partner and practice daily vocabulary and grammar.",
    "Built real-time voice calls on OpenAI, Gemini and Amazon Nova, selected per call by the server, over direct WebRTC or server-proxied WebSockets.",
    "Implemented server-authoritative voice metering that reads usage from the provider over a server-side connection, with single-use grants so the client can’t define a paid session.",
    "Built a curriculum generation pipeline that produced 467 units, 1,936 vocabulary levels and 2,252 grammar levels across six languages.",
    "Developed a Bayesian placement model to estimate learner proficiency levels, and a spaced-repetition scheduler for vocabulary and grammar review.",
  ],
};

export const nimbledesk: Job = {
  title: "Founder & Engineer, NimbleDesk",
  dates: "July 2026 – Present",
  url: "https://www.nimble-desk.com",
  label: "nimble-desk.com",
  bullets: [
    "Designed, built and launched a peer-to-peer remote desktop app as the sole engineer, with a Windows host and clients for iOS, Android and web.",
    "Built the C++ streaming host on GStreamer and WebRTC, with hardware-encoded H.265 and H.264 up to 4K at 120 fps and its own congestion control, pacing and loss recovery.",
    "Built a benchmark that runs the real host and client through simulated networks, and used it to replace the original transport, reaching a 21 ms median capture-to-screen time on a simulated local network.",
    "Added virtual monitors, virtual game controllers, custom touch layouts and guest access with separate view, controller, keyboard and mouse permissions.",
  ],
};

export const freelance: Job = {
  title: "Freelance Developer, Glenfinnan Horses",
  dates: "August – October 2022",
  url: "https://www.glenfinnan-horses.com",
  label: "glenfinnan-horses.com",
  bullets: [
    "Built a sales site for a Virginia horse farm, with an admin portal for editing listings, handling inquiries and viewing analytics.",
  ],
};

export const education = [
  {
    school: "University of Virginia",
    detail: "BS, Electrical Engineering",
    dates: "2020 – 2024",
  },
  {
    school: "Waseda University, Tokyo",
    detail: "Exchange program, Japanese language",
    dates: "April – July 2023",
  },
];

export const skills = [
  { name: "Languages", items: "TypeScript, JavaScript, C++, C, Swift, Kotlin, Python" },
  { name: "Web", items: "React, Next.js, Node.js, Express, WebSockets, WebRTC, Electron" },
  { name: "Cloud", items: "AWS Lambda, DynamoDB, CDK, API Gateway, Cognito, S3, SES, CloudFront" },
  { name: "Hardware", items: "ESP32 firmware, KiCad, Circuit design, RF, Signal processing" },
  { name: "Spoken", items: "English, Japanese at JLPT N1" },
];
