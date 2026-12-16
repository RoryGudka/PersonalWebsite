import { loadMesh, loadPixels, type Mesh, type Pixels } from "./load";
import {
  basis,
  clamp,
  damp,
  dot,
  lookAt,
  mix,
  mix3,
  multiply,
  normalize,
  orthographic,
  perspective,
  place,
  smooth,
  sub,
  transform,
  type Mat4,
  type Vec3,
} from "./math";
import {
  depthFragment,
  depthVertex,
  groundFragment,
  MATERIALS,
  NETS,
  partFragment,
  partVertex,
  planeVertex,
  waveFragment,
} from "./shaders";
import {
  APART,
  ASLEEP,
  BOLT_TRAVEL,
  cues,
  intent,
  LOCK_RADIO,
  MOTOR_AT,
  note,
  palette,
  PART_NAMES,
  PIVOTS,
  POSES,
  SECTIONS,
  UNIT_RADIO,
  type Cue,
  type Hit,
  type Pose,
  type SectionId,
  type Task,
} from "./story";

/** The part of the canvas that text leaves free, from 0 to 1. */
export type Frame = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};
export type Pointed = { title: string; detail: string; x: number; y: number };
/** A label drawn over the scene: a dot on the part, a line, and the words at the line's end. */
export type Tag = {
  id: string;
  title: string;
  note: string;
  detail: string;
  hit: Hit;
  /** The part, on screen. */
  x: number;
  y: number;
  /** Where the words go. */
  lx: number;
  ly: number;
  /** Which way the words run from (lx, ly). Centered labels sit in a band above or below. */
  side: "left" | "right" | "center";
  fade: number;
  strong: boolean;
  muted: boolean;
};
export type Events = {
  onPoint: (p: Pointed | null) => void;
  onTags: (tags: Tag[]) => void;
  onSay: (text: string) => void;
  onAmps: (amps: number) => void;
  onTask: (task: Task | null) => void;
};
export type Scene = Awaited<ReturnType<typeof loadScene>>;

const FOV = Math.tan((11 * Math.PI) / 180);
const SUN = normalize([-0.42, 0.62, 1]);
const SHADOW = 2048;
const BOARD_WIDTH = 77.6;

export async function loadScene(
  canvas: HTMLCanvasElement,
  events: Events,
  /** Reduced motion: things change state without travelling. */
  still: boolean,
  signal: AbortSignal,
) {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    powerPreference: "low-power",
  });
  if (!gl) throw new Error("WebGL 2 is not available");
  const [mesh, room, art, flow] = await Promise.all([
    loadMesh("/lock/lock.bin", signal),
    // The door, its deadbolt and the wall unit, for the last chapter.
    loadMesh("/lock/room.bin", signal),
    loadPixels("/lock/board.webp", signal, 4),
    loadPixels("/lock/flow.webp", signal),
  ]);
  signal.throwIfAborted();
  return build(canvas, gl, mesh, room, art, flow, events, still);
}

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  const shaders = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const;
  for (const [type, source] of shaders) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("WebGL context lost");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const logs = gl
      .getAttachedShaders(program)
      ?.map((s) => gl.getShaderInfoLog(s));
    throw new Error(
      `Shader: ${gl.getProgramInfoLog(program)} ${logs?.join("\n")}`,
    );
  }
  const at: Record<string, WebGLUniformLocation | null> = {};
  const count: number = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)?.name ?? "";
    at[name.replace("[0]", "")] = gl.getUniformLocation(program, name);
  }
  return { program, at };
}

function build(
  canvas: HTMLCanvasElement,
  gl: WebGL2RenderingContext,
  mesh: Mesh,
  room: Mesh,
  art: Pixels,
  flow: Pixels,
  events: Events,
  still: boolean,
) {
  // ---------- GPU setup

  const part = compile(gl, partVertex, partFragment);
  const depth = compile(gl, depthVertex, depthFragment);
  const ground = compile(gl, planeVertex, groundFragment);
  const wave = compile(gl, planeVertex, waveFragment);

  const { model } = mesh;

  const upload = ({ model, verts, index }: Mesh, inRoom: boolean) => {
    gl.bindVertexArray(null);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    return model.groups.map(
      ([name, firstVertex, firstIndex, count, lo, size]) => {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        const base = firstVertex * 12;
        for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 12, base);
        gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, base + 6);
        gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, true, 12, base + 9);
        gl.vertexAttribIPointer(3, 1, gl.UNSIGNED_BYTE, 12, base + 10);
        const ref = name.startsWith("c:") ? name.slice(2) : "";
        const inTray = name === "tray" || name.startsWith("cell");
        return {
          name,
          ref,
          /** Part of the door scene rather than the lock. */
          inRoom,
          group: inRoom
            ? name
            : ref || name === "pcb"
              ? "board"
              : inTray
                ? "tray"
                : name,
          vao,
          firstIndex,
          count,
          lo,
          size,
          seed: Math.abs(Math.sin((lo[0] * 12.9 + lo[1] * 78.2) * 43758.5)) % 1,
          matrix: place([0, 0, 0], 0, 0, 0),
          hot: 0,
          dim: 0,
          fade: 1,
          shown: true,
        };
      },
    );
  };
  const draws = [...upload(mesh, false), ...upload(room, true)];
  type Draw = (typeof draws)[number];

  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const bindTexture = (unit: number) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return tex;
  };
  const fill = ({ w, h, data }: Pixels) =>
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      w,
      h,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      data,
    );
  bindTexture(0);
  fill(art);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  const sharper = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharper)
    gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  bindTexture(1);
  fill(flow);

  const shadowMap = bindTexture(2);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_COMPARE_MODE,
    gl.COMPARE_REF_TO_TEXTURE,
  );
  const shadowBuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.TEXTURE_2D,
    shadowMap,
    0,
  );
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  // ---------- State. A "goal" is where its partner is easing to.

  const boardX = model.brd[0] - 0.05;
  const boardY = model.brd[1] + 0.05;
  const antenna: Vec3 = [boardX + 17, boardY - 2.2, model.brd[2] + 4];
  // The door scene's materials carry on from the lock's, so its list names them all.
  const names = room.model.mats;
  const boardMat = names.indexOf("board");
  const ledMat = names.indexOf("green");
  const doorMat = names.indexOf("door");
  const wallMat = names.indexOf("wall");
  const unitLedMat = names.indexOf("unitled");
  /** The page's color behind the canvas, in 0 to 1. The door fades into it. */
  let paper: Vec3 = [0.894, 0.906, 0.918];

  let frame: Frame = { left: 0, right: 1, top: 0, bottom: 1 };
  let width = 1;
  let height = 1;
  let raf = 0;
  let last = 0;
  let time = 0;
  let visible = false;
  let dirty = true;
  let gone = false;

  let goalStep = 0;
  let step = 0;
  let goalEnter = still ? 1 : 0;
  let enter = goalEnter;
  let goalApart = 1;
  let apart = 1;
  let unlocked = false;
  let turn = 0;
  let turnSpeed = 0;
  let goalLook = [0, 0];
  let look = [0, 0];
  let goalAmps = ASLEEP.amps;
  let amps = ASLEEP.amps;
  const colors = palette(names, MATERIALS);

  let focus: SectionId | null = null;
  let focusAmount = 0;
  type Close = Pick<Pose, "target" | "w" | "h" | "yaw" | "pitch" | "roll">;
  let focusPose: Close | null = null;
  /** The close-up the camera is actually using. It glides to focusPose instead of cutting. */
  let shownPose: Close | null = null;
  let pointed: Draw | null = null;
  let labelled = "";
  let tagged = "";
  /** Whether the pointer is over a part that already has a label, so it needs no second one. */
  let pointedTagged = false;
  let aimed: Vec3 = [0, 0, 0];

  let running: {
    start: number;
    next: number;
    length: number;
    cues: Cue[];
  } | null = null;
  let hot = new Set<string>();
  const lit = new Map<number, { speed: number; kind: number }>();
  /** Per net: how far the light has travelled in mm, brightness, pulse speed, kind. */
  const nets = new Float32Array(NETS * 4);
  let waveGoal = 0;
  let waveLevel = 0;
  let waveSign = 1;
  let unitGoal = 0;
  let unitLevel = 0;
  let unitSign = 1;

  let view: Mat4 = new Float32Array(16);
  let eye: Vec3 = [0, 0, 1];
  let axes: [Vec3, Vec3, Vec3] = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];

  const wake = () => {
    dirty = true;
    if (raf || !visible || gone) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  // ---------- The story of one task

  const fire = (cue: Cue) => {
    if (cue.off === "all") lit.clear();
    else cue.off?.forEach((name) => lit.delete(model.nets[name]));
    cue.on?.forEach(([names, kind, speed]) =>
      names.forEach((name) =>
        lit.set(model.nets[name], { speed: still ? 0 : speed, kind }),
      ),
    );
    if (cue.hot) hot = new Set(cue.hot);
    if (cue.wave !== undefined) waveGoal = cue.wave;
    if (cue.unit !== undefined) unitGoal = cue.unit;
    if (cue.say) events.onSay(cue.say);
    if (cue.amps) goalAmps = cue.amps;
    if (cue.turn) unlocked = !unlocked;
  };

  const rest = () => {
    running = null;
    lit.clear();
    hot = new Set();
    waveGoal = 0;
    unitGoal = 0;
    goalAmps = ASLEEP.amps;
    events.onSay(ASLEEP.say);
    events.onTask(null);
  };

  const run = (task: Task) => {
    lit.clear();
    hot = new Set();
    waveGoal = 0;
    // Away from the board there are no traces to watch, so go straight to the motor.
    const skip = goalStep > 1.5 && task === "move" ? MOTOR_AT : 0;
    const script = cues(task, unlocked);
    const next = script.cues.findIndex((c) => c.at >= skip);
    running = {
      start: time - skip,
      next,
      length: script.length,
      cues: script.cues,
    };
    events.onTask(task);
    wake();
  };

  // ---------- Placing parts and camera

  const arrange = () => {
    const spread = step <= 2 ? apart : apart * (1 - smooth(step - 2));
    for (const d of draws) {
      const move: Vec3 = [0, 0, 0];
      if (d.inRoom) {
        // The door appears around the finished lock, and the deadbolt follows the thumb-turn.
        d.fade = smooth((step - 2.3) / 0.6);
        d.shown = d.fade > 0.01;
        if (d.name === "bolt") move[0] = -BOLT_TRAVEL * turn;
        d.matrix = place(move, 0, 0, 0);
        continue;
      }
      const { out, from } = APART[d.group];
      d.fade = 1;
      if (d.group === "board") {
        const lift = smooth((step - 1) / 0.9) * spread;
        for (let i = 0; i < 3; i++) move[i] = out[i] * lift;
        if (d.ref) {
          // The board builds itself as it scrolls into view, left to right.
          const along = (d.lo[0] - boardX) / BOARD_WIDTH;
          const left =
            1 - smooth((enter * 1.7 - along * 0.5 - d.seed * 0.2) / 0.9);
          move[2] += left * (26 + d.seed * 46);
          d.fade = 1 - smooth((left - 0.55) / 0.4);
        }
      } else {
        const order = clamp((out[2] + 112) / 302);
        const left = 1 - smooth((step - 1 - 0.14 * (1 - order)) / 0.7);
        for (let i = 0; i < 3; i++) move[i] = out[i] * spread + from[i] * left;
        if (step <= 1.01) d.fade = 0;
        else if (d.name === "cables")
          d.fade = (1 - smooth(spread / 0.25)) * (1 - left);
      }
      d.shown = d.fade > 0.01;
      const [px, py, ratio] = PIVOTS[d.name] ?? [0, 0, 0];
      d.matrix = place(move, (turn * Math.PI * ratio) / 2, px, py);
    }
  };

  const blend = (a: Pose, b: Partial<Pose>, k: number): Pose => ({
    target: mix3(a.target, b.target ?? a.target, k),
    yaw: mix(a.yaw, b.yaw ?? a.yaw, k),
    pitch: mix(a.pitch, b.pitch ?? a.pitch, k),
    roll: mix(a.roll, b.roll ?? a.roll, k),
    w: mix(a.w, b.w ?? a.w, k),
    h: mix(a.h, b.h ?? a.h, k),
    ground: mix(a.ground, b.ground ?? a.ground, k),
    spread: mix(a.spread, b.spread ?? a.spread, k),
  });

  const aim = (): Pose => {
    const i = Math.min(Math.floor(step), POSES.length - 2);
    let p = blend(POSES[i], POSES[i + 1], step - i);
    // Pushing the parts together by hand moves the camera in to meet them.
    const together = smooth(step - 1) * (1 - smooth(step - 2)) * (1 - apart);
    p = blend(
      p,
      { target: [0, 8, 32], yaw: -0.62, w: 96, h: 124, ground: 0 },
      together,
    );
    if (shownPose) p = blend(p, shownPose, focusAmount);

    const aspect = width / height;
    const freeW = Math.max(0.05, frame.right - frame.left);
    const freeH = Math.max(0.05, frame.bottom - frame.top);
    const dist = Math.max(p.w / (FOV * aspect * freeW), p.h / (FOV * freeH));
    const yaw = clamp(p.yaw + look[0], -1.45, 1.45);
    const pitch = clamp(p.pitch + look[1], -1.25, 1.1);
    eye = [
      p.target[0] + dist * Math.sin(yaw) * Math.cos(pitch),
      p.target[1] + dist * Math.sin(pitch),
      p.target[2] + dist * Math.cos(yaw) * Math.cos(pitch),
    ];
    axes = basis(eye, p.target, p.roll);
    const shiftX = frame.left + frame.right - 1;
    const shiftY = 1 - frame.top - frame.bottom;
    const lens = perspective(FOV, aspect, dist * 0.2, dist * 4, shiftX, shiftY);
    view = multiply(lens, lookAt(eye, axes));
    return p;
  };

  // ---------- Drawing

  const submit = (d: Draw, at: typeof part.at) => {
    gl.uniformMatrix4fv(at.uModel, false, d.matrix);
    gl.uniform3fv(at.uLo, d.lo);
    gl.uniform3fv(at.uSize, d.size);
    gl.bindVertexArray(d.vao);
    gl.drawElements(gl.TRIANGLES, d.count, gl.UNSIGNED_SHORT, d.firstIndex * 2);
  };

  const render = () => {
    arrange();
    const p = aim();
    aimed = p.target;
    const sunEye: Vec3 = [
      p.target[0] + SUN[0] * p.spread * 2,
      p.target[1] + SUN[1] * p.spread * 2,
      p.target[2] + SUN[2] * p.spread * 2,
    ];
    const light = multiply(
      orthographic(p.spread, p.spread * 0.2, p.spread * 4),
      lookAt(sunEye, basis(sunEye, p.target)),
    );

    // What the light can see
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 3);
    gl.useProgram(depth.program);
    gl.uniformMatrix4fv(depth.at.uLight, false, light);
    for (const d of draws) if (d.fade > 0.5) submit(d, depth.at);
    gl.disable(gl.POLYGON_OFFSET_FILL);

    // The parts
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(part.program);
    const u = part.at;
    gl.uniformMatrix4fv(u.uView, false, view);
    gl.uniformMatrix4fv(u.uLight, false, light);
    gl.uniform3fv(u.uEye, eye);
    gl.uniform3fv(u.uSun, SUN);
    gl.uniform3f(u.uBoard, boardX, boardY, 0);
    gl.uniform4fv(u.uMat, colors);
    gl.uniform4fv(u.uNet, nets);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uTexel, 1 / SHADOW);
    gl.uniform1f(u.uLed, lit.size ? 1 : 0);
    gl.uniform1i(u.uBoardMat, boardMat);
    gl.uniform1i(u.uLedMat, ledMat);
    gl.uniform1i(u.uDoorMat, doorMat);
    gl.uniform1i(u.uWallMat, wallMat);
    gl.uniform1i(u.uUnitLedMat, unitLedMat);
    gl.uniform1f(u.uUnitLed, unitLevel);
    gl.uniform3fv(u.uPaper, paper);
    gl.uniform2f(u.uCanvas, canvas.width, canvas.height);
    // An oval over the space the text leaves free, in the canvas's own (bottom-up) terms.
    gl.uniform4f(
      u.uSpot,
      (frame.left + frame.right) / 2,
      1 - (frame.top + frame.bottom) / 2,
      ((frame.right - frame.left) / 2) * 1.08,
      ((frame.bottom - frame.top) / 2) * 1.12,
    );
    gl.uniform1i(u.uArt, 0);
    gl.uniform1i(u.uFlow, 1);
    gl.uniform1i(u.uShadow, 2);
    for (const d of draws) {
      if (!d.shown) continue;
      gl.uniform1f(u.uHot, d.hot);
      gl.uniform1f(u.uDim, d.dim);
      gl.uniform1f(u.uFade, d.fade);
      submit(d, u);
    }

    // The page stands in for the door, so the shadow lands straight on it.
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.bindVertexArray(quad);
    gl.useProgram(ground.program);
    gl.uniformMatrix4fv(ground.at.uView, false, view);
    gl.uniformMatrix4fv(ground.at.uLight, false, light);
    gl.uniform3f(ground.at.uCenter, p.target[0], p.target[1], p.ground);
    gl.uniform1f(ground.at.uHalf, p.spread * 0.98);
    gl.uniform1f(ground.at.uTexel, 0.03);
    // On the door, the door itself catches the shadow.
    const onPage = 1 - smooth((step - 2.2) / 0.5);
    gl.uniform1f(
      ground.at.uStrength,
      0.32 * smooth(enter * 1.4 - 0.2) * onPage,
    );
    gl.uniform1i(ground.at.uShadow, 2);
    if (onPage > 0.01) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const radio = (center: Vec3, half: number, level: number, sign: number) => {
      gl.useProgram(wave.program);
      gl.uniformMatrix4fv(wave.at.uView, false, view);
      gl.uniform3fv(wave.at.uCenter, center);
      gl.uniform1f(wave.at.uHalf, half);
      gl.uniform2f(wave.at.uWave, still ? 0.3 : time * 1.1, level * sign);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    if (waveLevel > 0.01 && step < 1.6) radio(antenna, 34, waveLevel, waveSign);
    if (waveLevel > 0.01 && step > 2.6)
      radio(LOCK_RADIO, 70, waveLevel, waveSign);
    if (unitLevel > 0.01 && step > 2.6)
      radio(UNIT_RADIO, 70, unitLevel, unitSign);
    gl.depthMask(true);
  };

  // ---------- Time

  /** Moves everything along. Returns whether another frame is needed. */
  const advance = (dt: number) => {
    let busy = false;
    const ease = (from: number, to: number, rate: number, near = 0.0005) => {
      if (Math.abs(to - from) < near) return to;
      busy = true;
      return still ? to : damp(from, to, rate, dt);
    };
    time += dt;

    if (running) {
      busy = true;
      const t = time - running.start;
      while (
        running.next < running.cues.length &&
        running.cues[running.next].at <= t
      ) {
        fire(running.cues[running.next]);
        running.next++;
      }
      if (t > running.length) rest();
    }

    // Slow enough to follow where the camera goes between chapters.
    step = ease(step, goalStep, 2.4);
    enter = ease(enter, goalEnter, 8);
    apart = ease(apart, goalApart, 9);
    focusAmount = ease(focusAmount, focus && goalStep < 0.5 ? 1 : 0, 5);
    // From the whole board the zoom does the moving. From one part to the next, the close-up
    // itself slides over at the same pace.
    if (focusPose) {
      if (!shownPose || focusAmount < 0.002)
        shownPose = { ...focusPose, target: [...focusPose.target] };
      else {
        const pose = shownPose;
        const goal = focusPose;
        pose.target = pose.target.map((v, i) =>
          ease(v, goal.target[i], 4, 0.01),
        ) as Vec3;
        pose.w = ease(pose.w, goal.w, 4, 0.01);
        pose.h = ease(pose.h, goal.h, 4, 0.01);
        pose.yaw = ease(pose.yaw, goal.yaw, 3, 0.001);
        pose.pitch = ease(pose.pitch, goal.pitch, 3, 0.001);
        pose.roll = ease(pose.roll, goal.roll, 3, 0.001);
      }
    }
    look = look.map((v, i) => ease(v, goalLook[i], 10, 0.0008));
    waveLevel = ease(waveLevel, Math.abs(waveGoal), 6, 0.01);
    if (waveGoal) waveSign = waveGoal;
    unitLevel = ease(unitLevel, Math.abs(unitGoal), 6, 0.01);
    if (unitGoal) unitSign = unitGoal;
    amps = Math.exp(ease(Math.log(amps), Math.log(goalAmps), 5, 0.004));
    events.onAmps(amps);

    // The motor runs at a steady speed, with a soft start and stop.
    const left = (unlocked ? 1 : 0) - turn;
    if (left) {
      busy = true;
      turnSpeed = Math.min(
        turnSpeed + dt * 1.8,
        0.62,
        Math.abs(left) * 4 + 0.03,
      );
      turn += still
        ? left
        : Math.sign(left) * Math.min(turnSpeed * dt, Math.abs(left));
    } else turnSpeed = 0;

    for (let id = 1; id < NETS; id++) {
      const on = lit.get(id);
      const o = id * 4;
      if (on) {
        nets[o] = still ? 99 : Math.min(99, nets[o] + dt * 46);
        nets[o + 1] = ease(nets[o + 1], 1, 14);
        nets[o + 2] = on.speed;
        nets[o + 3] = on.kind;
      } else if (nets[o + 1]) {
        nets[o + 1] = ease(nets[o + 1], 0, 5, 0.004);
        if (!nets[o + 1]) nets[o] = 0;
      }
    }

    const inFocus: readonly string[] | undefined =
      goalStep < 0.5 ? SECTIONS.find((s) => s.id === focus)?.refs : undefined;
    for (const d of draws) {
      const glow = d === pointed ? 0.5 : d.ref && hot.has(d.ref) ? 0.32 : 0;
      d.hot = ease(d.hot, glow, 10, 0.004);
      d.dim = ease(
        d.dim,
        inFocus && d.group === "board" && !inFocus.includes(d.ref) ? 1 : 0,
        7,
        0.004,
      );
    }
    return busy;
  };

  const tick = (now: number) => {
    raf = 0;
    if (gone || !visible) return;
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    const busy = advance(dt);
    if (busy || dirty) render();
    dirty = false;
    tag();
    label();
    if (busy && !raf) raf = requestAnimationFrame(tick);
  };

  // ---------- Pointing at parts

  /** Follows the line of sight through a pixel to the nearest part's box. */
  const pick = (x: number, y: number): Draw | null => {
    const aspect = width / height;
    const sx =
      ((x / width) * 2 - 1 - (frame.left + frame.right - 1)) * FOV * aspect;
    const sy = (1 - (y / height) * 2 - (1 - frame.top - frame.bottom)) * FOV;
    const [right, up, back] = axes;
    const ray = [0, 1, 2].map(
      (i) => right[i] * sx + up[i] * sy - back[i],
    ) as Vec3;
    let best: Draw | null = null;
    let nearest = Infinity;
    for (const d of draws) {
      if (
        d.fade < 0.9 ||
        d.name === "cables" ||
        (d.inRoom && d.name !== "unit")
      )
        continue;
      const m = d.matrix;
      const from = sub(eye, [m[12], m[13], m[14]]);
      let enterAt = 0;
      let leaveAt = Infinity;
      for (let i = 0; i < 3; i++) {
        const axis: Vec3 = [m[i * 4], m[i * 4 + 1], m[i * 4 + 2]];
        const speed = dot(ray, axis) || 1e-9;
        const a = (d.lo[i] - dot(from, axis)) / speed;
        const b = (d.lo[i] + d.size[i] - dot(from, axis)) / speed;
        enterAt = Math.max(enterAt, Math.min(a, b));
        leaveAt = Math.min(leaveAt, Math.max(a, b));
      }
      if (enterAt <= leaveAt && enterAt < nearest) {
        nearest = enterAt;
        best = d;
      }
    }
    return best;
  };

  const chapter = () => Math.round(goalStep);
  const hitOf = (d: Draw): Hit => ({ ref: d.ref, name: d.name });
  const noteOf = (d: Draw) =>
    note(intent(chapter(), hitOf(d)), unlocked, goalApart > 0.5);

  const canUse = (d: Draw) => {
    if (goalStep < 1.5) return d.ref !== "";
    if (d.inRoom) return d.name === "unit" && goalStep > 2.5;
    if (goalStep > 2.5) return d.name === "handle";
    return d.name !== "cables";
  };

  const PIECES: Record<string, string> = {
    handle: "Handle",
    front: "Front cover",
    body: "Case",
    back: "Back plate",
    chassis: "Chassis",
    cup: "Knob cup",
    shaft: "Shaft",
    motor: "Stepper motor",
    encoder: "Encoder",
    gear_motor: "Motor gear, 40 teeth",
    gear_shaft: "Shaft gear, 95 teeth",
    gear_enc: "Encoder gear",
    board: "Control board",
    board_screws: "Board screws",
    chassis_screws: "Chassis screws",
    tray: "Battery tray",
    unit: "Wall unit",
  };

  const describe = (d: Draw) => {
    if (!d.ref || goalStep > 1.5)
      return {
        title: d.ref ? "Control board" : (PIECES[d.group] ?? d.name),
        detail: noteOf(d),
      };
    const kinds: Record<string, string> = {
      R: "Resistor",
      C: "Capacitor",
      L: "Inductor",
    };
    const value = (model.parts[d.ref]?.[2] ?? "")
      .replace(/^(\d+)k(\d+)$/, "$1.$2 kΩ")
      .replace(/^(\d+)k$/, "$1 kΩ")
      .replace(/^(\d+)M$/, "$1 MΩ")
      .replace(/^(\d)u(\d)/, "$1.$2 µF")
      .replace(/^(\d+)u(?!H)/, "$1 µF")
      .replace(/^(\d+)uH/, "$1 µH")
      .replace(/^(\d+)nH/, "$1 nH")
      .replace(/^(\d+)([np])(?!H)/, "$1 $2F")
      .replace("/", ", ");
    const action = goalStep > 0.5 ? noteOf(d) : "";
    return {
      title: PART_NAMES[d.ref] ?? kinds[d.ref[0]] ?? d.ref,
      detail: action || `${d.ref}, ${value}`,
    };
  };

  /** Where a point on a part lands on the canvas, in CSS pixels. */
  const onScreen = (m: Mat4, local: Vec3): [number, number] => {
    const world = [0, 1, 2].map(
      (i) =>
        m[i] * local[0] + m[4 + i] * local[1] + m[8 + i] * local[2] + m[12 + i],
    ) as Vec3;
    const [sx, sy] = transform(view, world);
    return [((sx + 1) / 2) * width, ((1 - sy) / 2) * height];
  };

  // ---------- Labels over the scene

  type Spec = {
    id: string;
    title: string;
    note?: string;
    detail?: string;
    /** Hang the label under the part instead of beside it. */
    below?: boolean;
    parts: Draw[];
    hit: Hit;
    strong?: boolean;
    muted?: boolean;
    show?: number;
  };
  const byRefs = (refs: readonly string[]) =>
    draws.filter((d) => refs.includes(d.ref));
  const byPiece = (piece: string) =>
    draws.filter(
      (d) =>
        d.name === piece ||
        (piece !== "board" && !d.ref && !d.inRoom && d.group === piece),
    );

  /** What to label in the chapter on screen. */
  /** With the text underneath, the view is too narrow for labels beside the parts. */
  const isNarrow = () => width < 600 && frame.left < 0.1;

  const specs = (): Spec[] => {
    const c = chapter();
    if (c === 0)
      return SECTIONS.map((s) => ({
        id: s.id,
        title: s.name,
        parts: byRefs(s.refs),
        hit: { ref: s.refs[0], name: `c:${s.refs[0]}` },
        strong: focus === s.id,
        muted: focus !== null && focus !== s.id,
      }));
    if (c === 1)
      // Only the parts that do something when tapped; they stay put while a task plays.
      return ["U4", "U3", "J3"].map((ref) => {
        const hit = { ref, name: `c:${ref}` };
        return {
          id: ref,
          title: PART_NAMES[ref],
          note: note(intent(1, hit), unlocked, goalApart > 0.5),
          parts: byRefs([ref]),
          hit,
          strong: hot.has(ref),
        };
      });
    // Inside, the pieces name themselves when pointed at.
    if (c === 2) return [];
    return [
      {
        id: "unit",
        title: "Wall unit",
        detail:
          "Hears your phone over Wi‑Fi, or over Bluetooth while you set it up, and talks to the lock over a low-power radio.",
        note: note({ task: "door" }, unlocked, false),
        below: true,
        parts: byPiece("unit"),
        hit: { ref: "", name: "unit" },
      },
      // A finger can't hover to find the handle, so phones get a label for it.
      ...(isNarrow()
        ? [
            {
              id: "handle",
              title: "Handle",
              note: note({ task: "manual" }, unlocked, false),
              parts: byPiece("handle"),
              hit: { ref: "", name: "handle" },
            },
          ]
        : []),
    ];
  };

  function tag() {
    const settle = 1 - smooth(Math.abs(step - goalStep) / 0.3);
    const ready = smooth((enter - 0.85) / 0.15);
    const [cx, cy] = onScreen(place([0, 0, 0], 0, 0, 0), aimed);
    const left = frame.left * width;
    const right = frame.right * width;
    const top = frame.top * height;
    const bottom = frame.bottom * height;
    const reach = goalStep < 1.5 ? 56 : 74;
    // With the text underneath, the view is too narrow for labels beside the parts. They go in a
    // band above or below the lock instead, without the longer descriptions.
    const narrow = isNarrow();
    const out: Tag[] = [];
    /** How wide each label is, for keeping them off each other. */
    const widths = new Map<string, number>();
    pointedTagged = false;
    for (const s of specs()) {
      const shown = s.parts.filter((d) => d.shown);
      if (!shown.length) continue;
      const lo = [0, 1, 2].map((i) => Math.min(...shown.map((d) => d.lo[i])));
      const hi = [0, 1, 2].map((i) =>
        Math.max(...shown.map((d) => d.lo[i] + d.size[i])),
      );
      const [x, y] = onScreen(shown[0].matrix, [
        (lo[0] + hi[0]) / 2,
        (lo[1] + hi[1]) / 2,
        hi[2],
      ]);
      if (x < left - 8 || x > right + 8 || y < 0 || y > height) continue;
      const over = pointed !== null && shown.includes(pointed);
      if (over) pointedTagged = true;
      // Each label leans away from the middle of the view, so they fan out instead of piling up.
      let dx = x - cx;
      let dy = y - cy;
      const len = Math.hypot(dx, dy);
      if (len < 4) [dx, dy] = [-0.7, -0.7];
      else [dx, dy] = [dx / len, dy / len];
      // A rough width for the words, so a label never runs off the edge of the view.
      const wide =
        Math.max(
          s.title.length * 7.2,
          (s.note ?? "").length * 6.4,
          s.detail && !narrow ? 200 : 0,
        ) + 24;
      let side: Tag["side"] = dx < 0 ? "left" : "right";
      const want = x + dx * reach;
      if (side === "left" && want - wide < left + 8) side = "right";
      else if (side === "right" && want + wide > right - 8) side = "left";
      if (s.below) side = "right";
      const lx = s.below
        ? clamp(x - wide / 2, left + 8, right - 8 - wide)
        : side === "left"
          ? clamp(want, left + 8 + wide, right - 8)
          : clamp(want, left + 8, right - 8 - wide);
      // Pushed back over the part, the label moves above or below it instead.
      const pushed =
        !s.below &&
        ((side === "left" && lx > x - 12) || (side === "right" && lx < x + 12));
      const rise = pushed
        ? (dy < 0 ? -1 : 1) * Math.max(Math.abs(dy) * reach, 48)
        : dy * reach * 0.8;
      const ly = s.below
        ? clamp(y + 110, top + 18, bottom - 50)
        : clamp(y + rise, top + 18, bottom - 18);
      widths.set(s.id, wide);
      out.push({
        id: s.id,
        title: s.title,
        note: s.note ?? "",
        detail: narrow ? "" : (s.detail ?? ""),
        hit: s.hit,
        x: Math.round(x),
        y: Math.round(y),
        lx: Math.round(lx),
        ly: Math.round(ly),
        side,
        fade: Math.round(settle * ready * (s.show ?? 1) * 50) / 50,
        strong: !!s.strong || over,
        muted: !!s.muted && !over,
      });
    }
    // On a narrow screen labels can land on each other. Top to bottom, any label that overlaps
    // one already placed moves down below it (or up, if there's no room below).
    const shownTags = out
      .filter((t) => t.fade > 0.02)
      .sort((a, b) => a.ly - b.ly);
    if (narrow) {
      const bands = [
        shownTags.filter((t) => t.y < cy),
        shownTags.filter((t) => t.y >= cy),
      ];
      bands.forEach((band, b) => {
        const ly = b ? bottom + 26 : Math.max(24, top - 26);
        band.sort((p, q) => p.x - q.x);
        const w = (t: Tag) => widths.get(t.id) ?? 120;
        // Each label sits over its part, then they're spread just enough not to touch.
        band.forEach((t, i) => {
          t.side = "center";
          t.ly = ly;
          t.lx = clamp(t.x, 8 + w(t) / 2, width - 8 - w(t) / 2);
          const before = band[i - 1];
          if (before)
            t.lx = Math.max(t.lx, before.lx + (w(before) + w(t)) / 2 + 8);
        });
        for (let i = band.length - 1; i >= 0; i--) {
          const t = band[i];
          const after = band[i + 1];
          let most = width - 8 - w(t) / 2;
          if (after)
            most = Math.min(most, after.lx - (w(after) + w(t)) / 2 - 8);
          t.lx = Math.round(Math.max(8 + w(t) / 2, Math.min(t.lx, most)));
        }
      });
    }
    const span = (t: Tag) => {
      const w = widths.get(t.id) ?? 120;
      return t.side === "left" ? [t.lx - w, t.lx] : [t.lx, t.lx + w];
    };
    const gap = 40;
    if (!narrow)
      shownTags.forEach((t, i) => {
        const [a0, a1] = span(t);
        for (const o of shownTags.slice(0, i)) {
          const [b0, b1] = span(o);
          if (a0 > b1 || b0 > a1 || Math.abs(t.ly - o.ly) >= gap) continue;
          t.ly = o.ly + gap <= bottom - 18 ? o.ly + gap : o.ly - gap;
        }
      });
    const key = JSON.stringify(shownTags);
    if (key !== tagged) events.onTags(shownTags);
    tagged = key;
  }

  function label() {
    if (!pointed || (pointedTagged && goalStep > 1.5)) {
      if (labelled) events.onPoint(null);
      labelled = "";
      return;
    }
    const { lo, size, matrix: m } = pointed;
    const [x, y] = onScreen(m, [
      lo[0] + size[0] / 2,
      lo[1] + size[1],
      lo[2] + size[2],
    ]);
    const p = { ...describe(pointed), x: Math.round(x), y: Math.round(y) };
    const key = Object.values(p).join();
    if (key !== labelled) events.onPoint(p);
    labelled = key;
  }

  events.onSay(ASLEEP.say);

  /** The page's own color behind the canvas, for the door to fade into. */
  const readPaper = () => {
    for (let el: HTMLElement | null = canvas; el; el = el.parentElement) {
      const rgb = getComputedStyle(el)
        .backgroundColor.match(/[\d.]+/g)
        ?.map(Number);
      if (rgb && rgb.length >= 3 && (rgb[3] ?? 1) > 0.5) {
        paper = [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255];
        return;
      }
    }
  };
  readPaper();

  return {
    run,
    /** Highlights whatever is under the pointer. Returns whether there is something to click. */
    point(x: number, y: number) {
      const d = pick(x, y);
      const next = d && canUse(d) ? d : null;
      if (next !== pointed) {
        pointed = next;
        wake();
      }
      return next !== null;
    },
    leave() {
      if (!pointed) return;
      pointed = null;
      wake();
    },
    /** What was tapped, for the page to act on. */
    use(): Hit | null {
      return pointed ? hitOf(pointed) : null;
    },
    setVisible(v: boolean) {
      visible = v;
      wake();
    },
    /** Which chapter of the story to show, 0 to 3. */
    setChapter(next: number) {
      if (next !== goalStep) goalLook = [0, 0];
      goalStep = next;
      wake();
    },
    /** 0 to 1 as the board builds itself the first time it is seen. */
    setArrival(arrival: number) {
      goalEnter = still ? 1 : arrival;
      wake();
    },
    setApart(v: number) {
      goalApart = v;
      wake();
    },
    setFocus(id: SectionId | null) {
      focus = id;
      const refs: readonly string[] =
        SECTIONS.find((s) => s.id === id)?.refs ?? [];
      const boxes = draws.filter((d) => refs.includes(d.ref));
      if (boxes.length) {
        const lo = [0, 1].map((i) => Math.min(...boxes.map((b) => b.lo[i])));
        const hi = [0, 1].map((i) =>
          Math.max(...boxes.map((b) => b.lo[i] + b.size[i])),
        );
        // Only part of the way in: the camera swings round to face the part and leans toward it,
        // but keeps enough of the board, and room for the labels, in view.
        const pcb = draws.find((d) => d.name === "pcb");
        const mid = pcb
          ? [pcb.lo[0] + pcb.size[0] / 2, pcb.lo[1] + pcb.size[1] / 2]
          : [0, 50];
        const at = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2];
        const target = [0, 1].map((i) => mix(at[i], mid[i], 0.75));
        const across = clamp((at[0] - mid[0]) / (BOARD_WIDTH / 2), -1, 1);
        const up = clamp((at[1] - mid[1]) / 22, -1, 1);
        // Turning brings the near edge closer, so leave it a little more room.
        const turnRoom = 1 + Math.abs(across) * 0.08;
        focusPose = {
          target: [target[0], target[1], model.brd[2] + 3],
          w: Math.max(
            (hi[0] - lo[0]) / 2 + Math.abs(at[0] - target[0]) + 12,
            (BOARD_WIDTH / 2 + Math.abs(mid[0] - target[0])) * 1.08 * turnRoom,
          ),
          h: Math.max(
            (hi[1] - lo[1]) / 2 + Math.abs(at[1] - target[1]) + 12,
            (24 + Math.abs(mid[1] - target[1])) * 1.08 * turnRoom,
          ),
          yaw: 0.2 + across * 0.34,
          pitch: -0.52 + up * 0.2,
          roll: -across * 0.04,
        };
      }
      wake();
    },
    drag(dx: number, dy: number) {
      goalLook = [
        clamp(goalLook[0] - dx * 0.007, -1.3, 1.3),
        clamp(goalLook[1] + dy * 0.006, -0.9, 0.9),
      ];
      wake();
    },
    resize(w: number, h: number, ratio: number, free: Frame) {
      width = w;
      height = h;
      frame = free;
      readPaper();
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      // Resizing clears the canvas, so fill it again before the browser paints.
      if (visible && !gone) render();
      wake();
    },
    destroy() {
      gone = true;
      cancelAnimationFrame(raf);
    },
  };
}
