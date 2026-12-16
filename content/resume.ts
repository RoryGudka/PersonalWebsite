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
    "Largest contributor by commits to both the frontend and backend, with about 1,460 merged pull requests on a TypeScript and serverless AWS platform for running company boards.",
    "Built eSignatures end to end: placing and assigning fields, signing, detecting fields automatically and using native PDF form fields.",
    "Replaced the document editor across the stack, moving stored content from Quill to Slate and adding tables, slash commands, comments and version history.",
    "Built granular permissions and sharing: roles, groups, secure links and access at both board and document level.",
    "Consolidated the Lambda APIs, cutting CloudFormation resources from 486 to 121 and making deploys about 2.5x faster, then moved the infrastructure to CDK v2.",
    "Migrated the web app from React to Next.js, and later to React 19 and Next.js 15.",
    "Integrated Stripe billing, QuickBooks, Slack, and calendar invites with RSVPs, and built an assistant that drafts meetings and minutes.",
  ],
};

export const kaiwa: Job = {
  title: "Co-founder & Engineer, Kaiwa",
  dates: "January 2026 – Present",
  url: "https://www.joinkaiwa.com",
  label: "joinkaiwa.com",
  bullets: [
    "Sole developer of a language app where learners call or text an AI conversation partner, then practice vocabulary and grammar daily. Covers six languages on the web, with an iOS build.",
    "Built live voice over WebRTC and server-proxied streams, with three interchangeable speech providers behind one interface.",
    "Metered voice usage on the server with single-use session grants, so a client can’t alter a paid session or under-report it.",
    "Designed a folder-based curriculum format holding 467 units and more than 2,200 quizzes, so a new language ships without code changes.",
    "Before Kaiwa, built AscertainAI, a study platform that turned a student’s own files into sessions, quizzes and flashcards.",
  ],
};

export const nimbledesk: Job = {
  title: "Founder & Engineer, NimbleDesk",
  dates: "July 2026 – Present",
  url: "https://www.nimble-desk.com",
  label: "nimble-desk.com",
  bullets: [
    "Designed, built and launched a peer-to-peer remote desktop as the only engineer: Windows host, web client and App Store app, with Android on the way.",
    "Built the C++ streaming host on GStreamer and WebRTC, with hardware-encoded H.265 and H.264 up to 4K at 120 fps and its own congestion control, pacing and loss recovery.",
    "Built a benchmark that runs the real host and client through simulated networks, and used it to replace the original transport. Median capture-to-screen time is 21 ms on a simulated local network.",
    "Added virtual monitors, virtual game controllers, custom touch layouts, and guest access with separate view, controller, keyboard and mouse permissions.",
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
