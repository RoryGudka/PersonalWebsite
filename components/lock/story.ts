import type { Vec3 } from "./math";

/** What each part of the board does, in the words the page uses. */
export const SECTIONS = [
  {
    id: "brain",
    name: "Radio and processor",
    refs: ["U4", "L2", "L3", "C13", "C14"],
    body: "An nRF52832 runs the firmware and the 2.4 GHz radio. The notch in the board keeps copper away from its antenna.",
  },
  {
    id: "power",
    name: "Battery input",
    refs: ["J1", "Q1", "U1", "C1", "C2", "C3", "C4"],
    body: "Four AA cells plug in here. One transistor blocks a backwards pack, and the regulator beside it holds a steady 3.3 V while using about 1 µA itself.",
  },
  {
    id: "boost",
    name: "12 V boost",
    refs: [
      "U2",
      "L1",
      "D1",
      "C6",
      "C7",
      "C8",
      "C9",
      "C10",
      "C11",
      "R4",
      "R5",
      "R6",
      "R7",
    ],
    body: "The motor wants 12 V and the batteries give about 6. This circuit makes up the difference, and it’s switched off completely between moves.",
  },
  {
    id: "driver",
    name: "Motor driver",
    refs: [
      "U3",
      "J2",
      "C17",
      "C18",
      "C19",
      "C20",
      "R11",
      "R12",
      "R13",
      "R14",
      "R15",
    ],
    body: "A DRV8428 feeds the stepper motor. It holds the current to a level the firmware sets, and can divide each motor step into eight.",
  },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

/** Plain names for pointing at single parts. */
export const PART_NAMES: Record<string, string> = {
  U1: "3.3 V regulator",
  U2: "Boost converter",
  U3: "Stepper motor driver",
  U4: "Radio and processor",
  Q1: "Reverse battery protection",
  Q2: "Motor power switch",
  Q3: "Driver for the power switch",
  L1: "Boost inductor",
  D1: "Boost diode",
  D2: "Status light",
  SW1: "Pairing button",
  J1: "Battery connector",
  J2: "Motor connector",
  J3: "Handle encoder connector",
  J4: "Programming header",
  C17: "Motor supply capacitor",
};

export type Task = "checkin" | "move" | "hand" | "door" | "manual";

/** Something the visitor tapped: a board part's reference, or a piece of the lock by name. */
export type Hit = { ref: string; name: string };
export type Intent =
  | { task: Task }
  | { section: SectionId }
  | { toggle: true }
  | null;

/** What tapping a thing does in each chapter. With the buttons gone, this is the only way in. */
export function intent(chapter: number, hit: Hit): Intent {
  const section = SECTIONS.find((s) =>
    (s.refs as readonly string[]).includes(hit.ref),
  )?.id;
  if (chapter === 0) return section ? { section } : null;
  if (chapter === 1) {
    if (!hit.ref) return null;
    if (hit.ref === "J3") return { task: "hand" };
    return { task: section === "brain" ? "checkin" : "move" };
  }
  if (chapter === 2) {
    if (hit.name === "handle") return { task: "hand" };
    if (["motor", "gear_motor", "gear_shaft", "shaft"].includes(hit.name))
      return { task: "move" };
    return { toggle: true };
  }
  if (hit.name === "handle") return { task: "manual" };
  return hit.name === "unit" ? { task: "door" } : null;
}

/** The line under a label that says what tapping it does. */
export function note(i: Intent, unlocked: boolean, apart: boolean): string {
  if (!i || "section" in i) return "";
  if ("toggle" in i)
    return apart ? "Tap to put it together" : "Tap to pull it apart";
  const act = unlocked ? "lock" : "unlock";
  return {
    checkin: "Tap to check in",
    move: `Tap to ${act}`,
    hand: "Tap to turn by hand",
    door: `Tap to ${act}`,
    manual: `Tap to ${act} by hand`,
  }[i.task];
}
export const ASLEEP = {
  say: "Asleep. Only the wake-up timer is running.",
  amps: 15e-6,
};

const POWER = 0;
const SIGNAL = 1;
export type Cue = {
  /** Seconds from the start. */
  at: number;
  say?: string;
  /** Estimated battery current. */
  amps?: number;
  /** Nets to light: names, kind, pulses per second. */
  on?: [string[], number, number][];
  off?: string[] | "all";
  /** Parts to highlight. */
  hot?: string[];
  /** Radio at the lock: 1 sends, -1 receives, 0 stops. */
  wave?: -1 | 0 | 1;
  /** Radio at the wall unit, the same way. */
  unit?: -1 | 0 | 1;
  turn?: boolean;
};

const WAKE: [string[], number, number] = [["+3V3"], POWER, 0.5];

/** The motor circuit comes on in the board's real power-up order. */
export function cues(
  task: Task,
  locking: boolean,
): { length: number; cues: Cue[] } {
  if (task === "checkin") {
    return {
      length: 4.6,
      cues: [
        {
          at: 0,
          say: "A timer wakes the chip.",
          amps: 4e-3,
          on: [WAKE],
          hot: ["U4", "U1"],
        },
        {
          at: 1.1,
          say: "It asks the wall unit if there’s anything to do.",
          amps: 5.5e-3,
          wave: 1,
        },
        { at: 2.7, say: "Nothing yet.", wave: -1 },
        { at: 4, off: "all", hot: [], wave: 0 },
      ],
    };
  }
  if (task === "hand") {
    return {
      length: 5,
      cues: [
        {
          at: 0,
          say: "Someone turns the handle, and the encoder’s signal wakes the chip.",
          amps: 4e-3,
          on: [[["ENC_CLK", "ENC_DT"], SIGNAL, 2.2], WAKE],
          hot: ["J3", "U4"],
          turn: true,
        },
        {
          at: 2.4,
          say: "It tells the wall unit where the handle ended up.",
          amps: 5.5e-3,
          off: ["ENC_CLK", "ENC_DT"],
          hot: ["U4"],
          wave: 1,
        },
        { at: 4.3, off: "all", hot: [], wave: 0 },
      ],
    };
  }
  if (task === "manual") {
    const done = locking ? "locked" : "unlocked";
    return {
      length: 7,
      cues: [
        {
          at: 0,
          say: "You turn the handle yourself. The encoder notices and wakes the chip.",
          amps: 4e-3,
          turn: true,
        },
        {
          at: 2.4,
          say: `It tells the wall unit the door is now ${done}.`,
          amps: 5.5e-3,
          wave: 1,
        },
        { at: 3.3, unit: -1 },
        {
          at: 4.3,
          say: "The wall unit passes it on, so your phone shows the change.",
          wave: 0,
          unit: 1,
        },
        { at: 6.2, unit: 0 },
      ],
    };
  }
  if (task === "door") {
    const act = locking ? "Lock" : "Unlock";
    return {
      length: 9.6,
      cues: [
        {
          at: 0,
          say: `You tap ${act} on your phone. The wall unit hears it over Wi‑Fi.`,
          unit: -1,
        },
        {
          at: 1.5,
          say: "It passes the command to the lock over their own low-power radio.",
          unit: 1,
        },
        { at: 2.5, wave: -1 },
        {
          at: 3.5,
          say: "The motor turns the thumb-turn, and the deadbolt slides across.",
          amps: 0.9,
          unit: 0,
          wave: 0,
          turn: true,
        },
        {
          at: 6.8,
          say: `${locking ? "Locked" : "Unlocked"}, and the lock reports back.`,
          amps: 5.5e-3,
          wave: 1,
        },
        { at: 7.8, wave: 0, unit: -1 },
        { at: 9, unit: 0 },
      ],
    };
  }
  return {
    length: 11,
    cues: [
      {
        at: 0,
        say: `The wall unit answers: ${locking ? "lock" : "unlock"}.`,
        amps: 5.5e-3,
        on: [WAKE],
        hot: ["U4"],
        wave: -1,
      },
      {
        at: 1.6,
        say: "The chip switches battery power through to the motor circuit.",
        amps: 8e-3,
        on: [
          [["MOT_PWR", "QDRV", "PGATE"], SIGNAL, 0],
          [["BAT_IN", "VBAT", "VIN_M"], POWER, 0.9],
        ],
        hot: ["Q1", "Q2", "Q3"],
        wave: 0,
      },
      {
        at: 3.6,
        say: "The boost converter lifts 6 V from the batteries to 12 V.",
        amps: 3e-2,
        on: [
          [["BOOST_EN"], SIGNAL, 0],
          [["SW", "VM"], POWER, 1.3],
        ],
        hot: ["U2", "L1", "D1"],
      },
      {
        at: 5.6,
        say: "The driver steps the motor while the encoder keeps count.",
        amps: 0.9,
        on: [
          [
            [
              "nSLEEP",
              "nSLEEP_R",
              "DRV_EN",
              "EN_R",
              "DIR",
              "M0",
              "M1",
              "VREF_PWM",
              "VREF",
            ],
            SIGNAL,
            0,
          ],
          [["STEP", "ENC_CLK", "ENC_DT"], SIGNAL, 2.6],
          [["AOUT1", "AOUT2", "BOUT1", "BOUT2"], POWER, 2.6],
        ],
        hot: ["U3", "J2", "J3"],
        turn: true,
      },
      {
        at: 8.4,
        say: `${locking ? "Locked" : "Unlocked"}. The motor circuit goes dark again.`,
        amps: 5.5e-3,
        off: "all",
        on: [WAKE],
        hot: ["U4"],
        wave: 1,
      },
      { at: 10.3, off: "all", hot: [], wave: 0 },
    ],
  };
}
/** When the motor starts in the "move" story. Away from the board, it plays from here. */
export const MOTOR_AT = 5.6;

// ---------- Looks

type Look = Record<string, [color: string, roughness: number, metal?: "metal"]>;

const BASE: Look = {
  touch: ["#ff5a1f", 0.46],
  steel: ["#c3c6ca", 0.26, "metal"],
  brass: ["#d9b26a", 0.3, "metal"],
  tip: ["#d2d5d8", 0.25, "metal"],
  solder: ["#d4d5d6", 0.3, "metal"],
  shield: ["#c9ccd0", 0.34, "metal"],
  gold: ["#e6bf6f", 0.26, "metal"],
  black: ["#17191c", 0.42],
  cell: ["#1d2024", 0.36],
  cellband: ["#c9cdd1", 0.34, "metal"],
  pipe: ["#e8eeea", 0.2],
  wire_k: ["#16181b", 0.5],
  wire_g: ["#8c949c", 0.5],
  wire_r: ["#ff5a1f", 0.5],
  wire_b: ["#e8e6e0", 0.5],
  wire_y: ["#5a626b", 0.5],
  conn: ["#ebe8df", 0.5],
  encpcb: ["#14171a", 0.4],
  board: ["#0c0e10", 0.42],
  chip: ["#1c1e21", 0.5],
  cap: ["#a98d72", 0.5],
  ceramic: ["#e9e7e1", 0.45],
  module: ["#101315", 0.4],
  dark: ["#131416", 0.48],
  green: ["#b9e8c4", 0.25],
  legend: ["#d8dbde", 0.6],
  shell: ["#2b3036", 0.5],
  plate: ["#1d2125", 0.55],
  frame: ["#707983", 0.5],
  knobcup: ["#707983", 0.5],
  gear: ["#e9e5da", 0.45],
  // The door scene: pale enough to melt into the page at its edges.
  door: ["#ecebe7", 0.62],
  wall: ["#dcdfe2", 0.7],
  unitled: ["#f4ede6", 0.2],
};

const linear = (hex: string, at: number) => {
  const v = parseInt(hex.slice(at, at + 2), 16) / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

/** Colors for the shader: linear RGB, then roughness, with 2 added for metal. */
export function palette(names: string[], slots: number): Float32Array {
  const out = new Float32Array(slots * 4);
  names.forEach((name, i) => {
    const [color, rough, metal] = BASE[name] ?? ["#888888", 0.5];
    out.set(
      [
        linear(color, 1),
        linear(color, 3),
        linear(color, 5),
        rough + (metal ? 2 : 0),
      ],
      i * 4,
    );
  });
  return out;
}

// ---------- Where everything goes, in mm. X is right, Y is up, Z comes out of the door.

/** Offsets when the lock is pulled apart, and the direction each part flies in from. */
export const APART: Record<string, { out: Vec3; from: Vec3 }> = {
  handle: { out: [0, 0, 190], from: [520, -200, 160] },
  front: { out: [0, 0, 140], from: [560, -40, 120] },
  gear_shaft: { out: [0, 0, 84], from: [260, -420, 0] },
  gear_motor: { out: [0, 0, 60], from: [200, -420, 0] },
  gear_enc: { out: [0, 0, 74], from: [120, -420, 0] },
  board_screws: { out: [0, 0, 78], from: [260, 360, 0] },
  board: { out: [0, 0, 54], from: [0, 0, 0] },
  chassis_screws: { out: [0, 0, 40], from: [-60, -440, 0] },
  chassis: { out: [0, 0, 20], from: [-160, -420, 0] },
  shaft: { out: [0, 0, 38], from: [40, -460, 0] },
  encoder: { out: [0, 0, 4], from: [-240, -400, 0] },
  motor: { out: [0, 0, 0], from: [-220, -420, 0] },
  cup: { out: [0, 0, -16], from: [-200, -440, 0] },
  body: { out: [0, 0, -80], from: [-620, 40, 0] },
  back: { out: [0, 0, -112], from: [-700, 60, 0] },
  tray: { out: [0, 66, -80], from: [-240, 460, 0] },
  cables: { out: [0, 0, 30], from: [0, 0, 0] },
};

/** The door scene. The thumb-turn is under the lock's shaft; the door's edge is 70 mm to the right. */
export const BOLT_TRAVEL = 25;
/** Where the radio waves start: the front of the lock over its radio, and the front of the wall unit. */
export const LOCK_RADIO: Vec3 = [-22, 69, 66];
export const UNIT_RADIO: Vec3 = [185, -15, 15];

/** Turning parts: the axis they turn around, and their speed relative to the handle. */
export const PIVOTS: Record<string, [x: number, y: number, ratio: number]> = {
  gear_shaft: [0, -50, 1],
  shaft: [0, -50, 1],
  cup: [0, -50, 1],
  handle: [0, -50, 1],
  gear_motor: [5.8, 3.75, -95 / 40],
  gear_enc: [-26.2, 3.75, 95 / 40],
};

export type Pose = {
  target: Vec3;
  yaw: number;
  pitch: number;
  roll: number;
  /** Half-size that has to fit in the free space. */
  w: number;
  h: number;
  /** Height of the surface that catches the shadow. */
  ground: number;
  /** How far the light has to reach. */
  spread: number;
};

/** One camera per step of the story. */
export const POSES: Pose[] = [
  {
    target: [0, 49, 42],
    yaw: 0.36,
    pitch: -0.66,
    roll: -0.03,
    w: 46,
    h: 35,
    ground: 30,
    spread: 62,
  },
  {
    target: [0, 49, 42],
    yaw: 0,
    pitch: -0.3,
    roll: 0,
    w: 43,
    h: 30,
    ground: 30,
    spread: 62,
  },
  {
    target: [0, 20, 86],
    yaw: -0.92,
    pitch: 0.24,
    roll: 0,
    w: 190,
    h: 152,
    ground: -112,
    spread: 240,
  },
  {
    target: [86, 2, 20],
    yaw: 0.3,
    pitch: 0.14,
    roll: 0,
    w: 158,
    h: 128,
    ground: 0,
    spread: 300,
  },
];
