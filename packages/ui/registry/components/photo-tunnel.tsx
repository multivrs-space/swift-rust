"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** The pattern of tiles repeats after this many cells. */
const LONG = 256;
const SIDE = 512;

const CORNERS = `#version 300 es
in vec2 spot;
out vec2 at;
void main() { at = spot; gl_Position = vec4(spot, 0.0, 1.0); }`;

/** Draws the walls. More taps make a smoother blur, and one is enough at normal speed. */
const walls = (taps: number) => `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 at;
out vec4 color;
uniform sampler2DArray photos;
uniform sampler2D tiles;
uniform vec2 room, view, eye;
uniform vec3 turn, accentA, accentB, ink;
uniform vec4 look;
uniform vec4 lit[2];
uniform vec3 taken;
uniform float travel, blur, gap, radius, fog, lines, dim;

vec4 tile(vec2 spot, vec2 dx, vec2 dy, float wall, float first) {
  vec2 cell = floor(spot);
  vec2 f = spot - cell - 0.5;
  float along = mod(cell.y, ${LONG}.0);
  if (wall == taken.x && cell.x == taken.y && along == taken.z) return vec4(0.0);
  vec4 kind = texelFetch(tiles, ivec2(int(first + cell.x), int(along)), 0);
  if (kind.r < 0.25) return vec4(0.0);
  float glow = 0.0;
  for (int i = 0; i < 2; i++) {
    if (wall == lit[i].x && cell.x == lit[i].y && along == lit[i].z) glow = max(glow, lit[i].w);
  }
  float half_ = 0.5 - gap * 0.5 * (1.0 - glow * 0.85);
  float round_ = radius * half_;
  vec2 q = abs(f) - half_ + round_;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - round_;
  float px = q.x > q.y ? length(vec2(dx.x, dy.x)) : length(vec2(dx.y, dy.y));
  float cover = clamp(0.5 - edge / max(px, 1e-5), 0.0, 1.0);
  vec2 uv = f / (half_ * 2.0);
  vec2 gx = dx, gy = dy;
  if (wall == 0.0) { uv = uv.yx; gx = gx.yx; gy = gy.yx; }
  else if (wall == 1.0) { uv = vec2(-uv.y, uv.x); gx = vec2(-gx.y, gx.x); gy = vec2(-gy.y, gy.x); }
  else if (wall == 3.0) { uv.y = -uv.y; gx.y = -gx.y; gy.y = -gy.y; }
  uv = uv / (1.0 + glow * 0.06) + 0.5;
  vec3 paint;
  if (kind.r < 0.75) {
    paint = mix(accentA, accentB, clamp((uv.x + uv.y) * 0.42 + kind.g * 0.35 - 0.1, 0.0, 1.0));
  } else {
    float layer = floor(kind.g * 255.0 + 0.5);
    paint = textureGrad(photos, vec3(uv.x, 1.0 - uv.y, layer), gx, gy).rgb;
    cover *= kind.b;
  }
  paint = mix(paint * 0.86, min(paint * 1.14 + 0.03, 1.0), glow);
  return vec4(paint * cover, cover);
}

float hair(float spot, float px) {
  float near = abs(fract(spot - 0.5) - 0.5) / max(px, 1e-5);
  return (1.0 - smoothstep(0.35, 1.35, near)) * (1.0 - smoothstep(0.12, 0.4, px));
}

void main() {
  float cr = cos(turn.z), sr = sin(turn.z);
  vec2 p = mat2(cr, sr, -sr, cr) * (at * view);
  vec3 d = vec3(p.x, p.y * look.w + look.z, look.w - p.y * look.z);
  d = vec3(d.x * look.y + d.z * look.x, d.y, d.z * look.y - d.x * look.x);
  vec2 side = vec2(d.x < 0.0 ? -1.0 : 1.0, d.y < 0.0 ? -1.0 : 1.0);
  vec2 far = min((side * room * 0.5 - eye) / (side * max(abs(d.xy), 1e-4)), 400.0);
  vec2 a = vec2(eye.y + d.y * far.x + room.y * 0.5, far.x * d.z);
  vec2 b = vec2(eye.x + d.x * far.y + room.x * 0.5, far.y * d.z);
  vec2 ax = dFdx(a), ay = dFdy(a), bx = dFdx(b), by = dFdy(b);
  bool walls = far.x < far.y;
  vec2 spot = walls ? a : b;
  vec2 dx = walls ? ax : bx;
  vec2 dy = walls ? ay : by;
  float wall = walls ? (side.x < 0.0 ? 0.0 : 1.0) : (side.y < 0.0 ? 2.0 : 3.0);
  float first = wall == 0.0 ? 0.0 : wall == 1.0 ? room.y : wall == 2.0 ? room.y * 2.0 : room.y * 2.0 + room.x;
  spot.x = clamp(spot.x, 0.0, (walls ? room.y : room.x) - 1e-4);
  float depth = spot.y;
  spot.y += travel;

  vec4 sum = vec4(0.0);
  float line = 0.0;
  float across = length(vec2(dx.x, dy.x));
  float deep = length(vec2(dx.y, dy.y));
  float fade = exp(-pow(depth * 0.105 * fog, 1.35)) * dim;
  if (fade < 0.012) { color = vec4(0.0); return; }
  float smear = blur / ${taps}.0;
  if (abs(dx.y) > abs(dy.y)) dx.y += sign(dx.y) * smear;
  else dy.y += sign(dy.y) * smear;
  for (int i = 0; i < ${taps}; i++) {
    vec2 here = spot + vec2(0.0, (float(i) + 0.5) * smear - blur * 0.5);
    sum += tile(here, dx, dy, wall, first);
    line += hair(here.y, deep);
  }
  sum /= ${taps}.0;
  line = max(line / ${taps}.0, hair(spot.x, across)) * lines;
  vec4 paint = sum + vec4(ink, 1.0) * line * (1.0 - sum.a);
  color = paint * fade;
}`;

const LIFTED = `#version 300 es
in vec2 spot;
out vec2 at;
uniform vec3 middle, right, up;
uniform vec2 view;
void main() {
  vec3 p = middle + right * spot.x + up * spot.y;
  at = spot;
  gl_Position = vec4(p.xy / view, 0.0, p.z);
}`;

const PHOTO = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform sampler2D photo;
uniform vec2 crop, size;
uniform float radius, light;
void main() {
  vec2 q = abs(at) * size - size + radius;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  float cover = clamp(0.5 - edge / max(fwidth(edge), 1e-5), 0.0, 1.0);
  vec2 uv = at * crop * 0.5 + 0.5;
  color = vec4(texture(photo, vec2(uv.x, 1.0 - uv.y)).rgb * light, 1.0) * cover;
}`;

type Vector = [number, number, number];

/** A tile: 0 left, 1 right, 2 floor, 3 ceiling, then its lane, then how far along. */
interface Cell {
  wall: number;
  lane: number;
  along: number;
}

export interface TunnelPhoto {
  /** Photos from another site must allow it with CORS headers. */
  src: string;
  /** What the photo shows, for screen readers. */
  alt: string;
  /** Shown under the photo when it is open. */
  title?: string;
}

const wrap = (value: number, size: number) => ((value % size) + size) % size;
const limit = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value));
const same = (a?: Cell, b?: Cell) =>
  a?.wall === b?.wall && a?.lane === b?.lane && a?.along === b?.along;
const mix = (a: Vector, b: Vector, part: number): Vector => [
  a[0] + (b[0] - a[0]) * part,
  a[1] + (b[1] - a[1]) * part,
  a[2] + (b[2] - a[2]) * part,
];

function random(seed: number) {
  let state = (seed * 7919 + 1013) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Reads any CSS color as red, green, blue and alpha from 0 to 1. */
function paint(value: string) {
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!pen) return [0, 0, 0, 1] as const;
  pen.fillStyle = value;
  pen.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0] = pen.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255, a / 255] as const;
}

function build(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, "spot");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  const places = new Map<string, WebGLUniformLocation | null>();
  const place = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name) ?? null;
  };
  return { program, place };
}

export interface PhotoTunnelProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange" | "onToggle"> {
  /** What the photos are, for screen readers. */
  label: string;
  /** The photos on the walls. They come back again and again along the tunnel. */
  photos: TunnelPhoto[];
  /** The two ends of the gradient on the plain color tiles. */
  accents?: [string, string];
  /** The color of the walls, and of the dark at the end. Use `transparent` to show the page behind. */
  background?: string;
  /** Tiles across the longer side of the view. The shorter side gets as many as fit. */
  lanes?: number;
  /** Space between the tiles, as a part of one tile. */
  gap?: number;
  /** How round the corners of the tiles are, from 0 to 1. */
  radius?: number;
  /** How much of the walls has photos, from 0 to 1. */
  fill?: number;
  /** How much of the walls has plain color tiles, from 0 to 1. */
  accentFill?: number;
  /** How strong the thin lines of the grid are, from 0 to 1. */
  lines?: number;
  /** How soon the tunnel fades into the distance. */
  fog?: number;
  /** Tiles per second. A negative number goes backwards, and 0 stands still. */
  speed?: number;
  /** How many times faster it goes while someone holds the pointer down. */
  boost?: number;
  /** How much the photos blur at high speed. */
  blur?: number;
  /** How far the view turns toward the pointer. */
  look?: number;
  /** How wide the view is, in degrees. */
  fov?: number;
  /** Lets the mouse wheel move through the tunnel. The page doesn't scroll while the pointer is on it. */
  wheel?: boolean;
  /** Lets people open a photo. */
  openable?: boolean;
  /** Another number gives another arrangement of tiles. */
  seed?: number;
  /** Runs when a photo opens, and with `null` when it goes back. */
  onOpen?: (photo: TunnelPhoto | null, index: number) => void;
}

/** A tunnel of photos to glide through. The view turns toward the pointer, holding speeds it up, and a pressed photo flies out of the wall. */
export function PhotoTunnel({
  label,
  photos,
  accents = ["#4338ff", "#f58ad8"],
  background = "#0a0a0a",
  lanes = 5,
  gap = 0.1,
  radius = 0.06,
  fill = 0.32,
  accentFill = 0.06,
  lines = 0.13,
  fog = 1,
  speed = 0.6,
  boost = 10,
  blur = 1,
  look = 1,
  fov = 72,
  wheel = true,
  openable = true,
  seed = 0,
  onOpen,
  children,
  className,
  style,
  ...props
}: PhotoTunnelProps) {
  const root = React.useRef<HTMLElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const toggle = React.useRef<((index: number) => void) | undefined>(undefined);
  const [open, setOpen] = React.useState(-1);
  const [caption, setCaption] = React.useState(0);
  const [playing, setPlaying] = React.useState(speed !== 0);
  const [plain, setPlain] = React.useState(false);
  const [version, setVersion] = React.useState(0);
  const settings = {
    photos,
    accents,
    background,
    lanes: limit(Math.round(lanes), 1, 24),
    gap: limit(gap, 0, 0.9),
    radius: limit(radius, 0, 1),
    fill,
    accentFill,
    lines,
    fog,
    speed: playing ? speed : 0,
    pace: speed,
    boost,
    blur,
    look,
    fov: limit(fov, 30, 110),
    wheel,
    openable,
    seed,
    onOpen,
  };
  const latest = React.useRef(settings);
  latest.current = settings;
  const sources = photos.map(({ src }) => src).join("\n");

  // biome-ignore lint/correctness/useExhaustiveDependencies: a lost context starts again with a new version
  React.useEffect(() => {
    const area = root.current;
    const sheet = canvas.current;
    if (!area || !sheet) return;
    const gl = sheet.getContext("webgl2", { alpha: true, antialias: false, depth: false });
    const still = gl && build(gl, CORNERS, walls(1));
    const fast = gl && build(gl, CORNERS, walls(4));
    const lifted = gl && build(gl, LIFTED, PHOTO);
    if (!gl || !still || !fast || !lifted) {
      if (!gl?.isContextLost()) setPlain(true);
      return;
    }

    const list = sources ? sources.split("\n") : [];
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) setPlaying(false);
    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    const smooth = (target: number) => {
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (sharp) gl.texParameterf(target, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    };
    const stack = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, stack);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, SIDE, SIDE, Math.max(1, list.length));
    smooth(gl.TEXTURE_2D_ARRAY);
    const plan = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, plan);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const single = gl.createTexture();

    let gone = false;
    const shown = list.map(() => 0);
    const loaded: (HTMLImageElement | undefined)[] = list.map(() => undefined);
    list.forEach((src, index) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.decoding = "async";
      image.onload = () => {
        if (gone) return;
        const square = document.createElement("canvas");
        square.width = square.height = SIDE;
        const { naturalWidth: w, naturalHeight: h } = image;
        const part = Math.min(w, h);
        square
          .getContext("2d")
          ?.drawImage(image, (w - part) / 2, (h - part) / 2, part, part, 0, 0, SIDE, SIDE);
        gl.activeTexture(gl.TEXTURE0);
        gl.texSubImage3D(
          gl.TEXTURE_2D_ARRAY,
          0,
          0,
          0,
          index,
          SIDE,
          SIDE,
          1,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          square,
        );
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
        loaded[index] = image;
      };
      image.src = src;
    });

    let tiles = new Uint8Array();
    let made = "";
    let columns = 1;
    let room = { x: 5, y: 3 };
    let wide = 1;
    let high = 1;
    let colors = { key: "", a: [0, 0, 0], b: [0, 0, 0], ink: [1, 1, 1] };
    const first = (wall: number) =>
      wall === 0 ? 0 : wall === 1 ? room.y : wall === 2 ? room.y * 2 : room.y * 2 + room.x;
    const slot = ({ wall, lane, along }: Cell) =>
      (wrap(along, LONG) * columns + first(wall) + lane) * 4;

    const arrange = () => {
      const { lanes, fill, accentFill, seed } = latest.current;
      const long = Math.max(wide, high);
      const x = Math.max(1, Math.round((lanes * wide) / long));
      const y = Math.max(1, Math.round((lanes * high) / long));
      const key = [x, y, fill, accentFill, seed].join();
      if (key === made) return;
      made = key;
      room = { x, y };
      columns = (x + y) * 2;
      tiles = new Uint8Array(columns * LONG * 4);
      const next = random(seed);
      for (let along = 0; along < LONG; along += 1) {
        for (let column = 0; column < columns; column += 1) {
          const at = (along * columns + column) * 4;
          const pick = next();
          const which = next();
          if (pick < fill && list.length) {
            const beside = column ? tiles[at - 3] : -1;
            const before = along ? tiles[at - columns * 4 + 1] : -1;
            let index = Math.floor(which * list.length);
            for (let i = 0; i < 2 && (index === beside || index === before); i += 1) {
              index = (index + 1) % list.length;
            }
            tiles[at] = 255;
            tiles[at + 1] = index;
          } else if (pick < fill + accentFill) {
            tiles[at] = 128;
            tiles[at + 1] = Math.floor(which * 255);
          }
          tiles[at + 3] = 255;
        }
      }
      send();
    };
    const send = () => {
      for (let at = 0; at < tiles.length; at += 4) {
        if (tiles[at] === 255) tiles[at + 2] = Math.round((shown[tiles[at + 1] ?? 0] ?? 0) * 255);
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, columns, LONG, 0, gl.RGBA, gl.UNSIGNED_BYTE, tiles);
    };

    let frame = 0;
    let last = 0;
    let visible = false;
    let travel = 0;
    let pace = calm.matches ? 0 : latest.current.speed;
    let push = 0;
    const aim = { x: 0, y: 0 };
    const gaze = { x: 0, y: 0 };
    let mouse: { x: number; y: number } | undefined;
    let press:
      | { x: number; y: number; from: number; time: number; last: number; mode: "" | "drag" }
      | undefined;
    let held = false;
    const glow: { cell?: Cell; part: number }[] = [{ part: 0 }, { part: 0 }];
    let lift: { cell: Cell; index: number; part: number; out: boolean } | undefined;

    const camera = () => {
      const { look, fov } = latest.current;
      const tall = Math.tan((fov * Math.PI) / 360);
      return {
        view: [(tall * wide) / high, tall] as const,
        yaw: gaze.x * look * 0.17,
        pitch: gaze.y * look * 0.12,
        roll: gaze.x * look * 0.035,
        eye: [gaze.x * look * room.x * 0.07, gaze.y * look * room.y * 0.07] as const,
      };
    };

    /** Turns a point of the tunnel into what the camera sees. */
    const see = ([x, y, z]: Vector): Vector => {
      const { yaw, pitch, roll } = camera();
      const a = x * Math.cos(yaw) - z * Math.sin(yaw);
      const b = x * Math.sin(yaw) + z * Math.cos(yaw);
      const c = y * Math.cos(pitch) - b * Math.sin(pitch);
      const d = y * Math.sin(pitch) + b * Math.cos(pitch);
      return [a * Math.cos(roll) + c * Math.sin(roll), c * Math.cos(roll) - a * Math.sin(roll), d];
    };

    /** Finds the photo at a place on the screen, from -1 to 1. */
    const find = (spot: { x: number; y: number }) => {
      const { view, yaw, pitch, roll, eye } = camera();
      const px = spot.x * view[0];
      const py = spot.y * view[1];
      const x = px * Math.cos(roll) - py * Math.sin(roll);
      const y = px * Math.sin(roll) + py * Math.cos(roll);
      const b = Math.cos(pitch) - y * Math.sin(pitch);
      const dy = y * Math.cos(pitch) + Math.sin(pitch);
      const dx = x * Math.cos(yaw) + b * Math.sin(yaw);
      const dz = b * Math.cos(yaw) - x * Math.sin(yaw);
      const tx = ((dx < 0 ? -0.5 : 0.5) * room.x - eye[0]) / (dx || 1e-6);
      const ty = ((dy < 0 ? -0.5 : 0.5) * room.y - eye[1]) / (dy || 1e-6);
      const far = Math.min(tx, ty);
      const across = tx < ty ? eye[1] + dy * far + room.y / 2 : eye[0] + dx * far + room.x / 2;
      const deep = far * dz;
      if (deep > 26) return;
      const cell = {
        wall: tx < ty ? (dx < 0 ? 0 : 1) : dy < 0 ? 2 : 3,
        lane: limit(Math.floor(across), 0, (tx < ty ? room.y : room.x) - 1),
        along: Math.floor(travel + deep),
      };
      const edge = latest.current.gap / 2;
      const inside = [across - cell.lane, travel + deep - cell.along].every(
        (part) => part > edge && part < 1 - edge,
      );
      return inside && tiles[slot(cell)] === 255 ? cell : undefined;
    };

    const close = () => {
      if (!lift?.out) return;
      lift.out = false;
      setOpen(-1);
      latest.current.onOpen?.(null, -1);
    };
    const show = (cell: Cell) => {
      const index = tiles[slot(cell)] === 255 ? (tiles[slot(cell) + 1] ?? 0) : -1;
      const image = loaded[index];
      const photo = latest.current.photos[index];
      if (!image || !photo) return;
      lift = { cell, index, part: 0, out: true };
      const most = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
      const copy = document.createElement("canvas");
      copy.width = Math.round(image.naturalWidth * most);
      copy.height = Math.round(image.naturalHeight * most);
      copy.getContext("2d")?.drawImage(image, 0, 0, copy.width, copy.height);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, single);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, copy);
      gl.generateMipmap(gl.TEXTURE_2D);
      smooth(gl.TEXTURE_2D);
      setOpen(index);
      setCaption(index);
      latest.current.onOpen?.(photo, index);
    };
    toggle.current = (index) => {
      if (lift?.out && lift.index === index) return close();
      const start = Math.floor(travel) + 3;
      for (let along = start; along < start + LONG; along += 1) {
        for (const wall of [0, 1, 2, 3]) {
          for (let lane = 0; lane < (wall < 2 ? room.y : room.x); lane += 1) {
            const at = slot({ wall, lane, along });
            if (tiles[at] === 255 && tiles[at + 1] === index) return show({ wall, lane, along });
          }
        }
      }
      const cell = { wall: 0, lane: 0, along: start };
      tiles.set([255, index, 255, 255], slot(cell));
      send();
      show(cell);
    };

    const tick = (passed: number) => {
      const { speed, pace: usual, boost, look } = latest.current;
      let faded = false;
      shown.forEach((part, index) => {
        if (part >= 1 || !loaded[index]) return;
        shown[index] = calm.matches ? 1 : Math.min(1, part + passed * 2.2);
        faded = true;
      });
      if (faded) send();

      held = Boolean(press && !press.mode && performance.now() - press.time > 220 && !lift?.out);
      const cruise = calm.matches ? 0 : speed;
      const goal = lift?.out || press?.mode ? 0 : held ? (usual || 0.6) * boost : cruise;
      pace += (goal - pace) * (1 - Math.exp(-passed * (held ? 2.4 : 3.6)));
      push *= Math.exp(-passed * 3.2);
      travel += (pace + push) * passed;
      const swing = calm.matches || !look ? 0 : 1 - Math.exp(-passed * 4);
      const turn = lift?.out ? 0.25 : 1;
      gaze.x += (aim.x * turn - gaze.x) * swing;
      gaze.y += (aim.y * turn - gaze.y) * swing;

      const over = mouse && !lift?.out && !press?.mode && !held ? find(mouse) : undefined;
      if (over && !same(over, glow[0]?.cell)) glow.unshift({ cell: over, part: 0 });
      glow.length = 2;
      glow.forEach((one, index) => {
        const goal = index === 0 && over ? 1 : 0;
        one.part += (goal - one.part) * (1 - Math.exp(-passed * 9));
      });
      area.style.cursor = lift?.out
        ? "zoom-out"
        : press
          ? "grabbing"
          : over && latest.current.openable
            ? "zoom-in"
            : "grab";

      if (lift) {
        const step = calm.matches ? 1 : passed / 0.8;
        lift.part = limit(lift.part + (lift.out ? step : -step), 0, 1);
        if (!lift.out && lift.part === 0) lift = undefined;
      }
    };

    const draw = () => {
      arrange();
      const { accents, background, gap, radius, fog, lines, blur } = latest.current;
      const key = [...accents, background].join();
      if (colors.key !== key) {
        const [r, g, b, a] = paint(background);
        const [tr, tg, tb] = paint(getComputedStyle(area).color);
        const light = r * 0.3 + g * 0.59 + b * 0.11 > 0.5 ? [0, 0, 0] : [1, 1, 1];
        colors = {
          key,
          a: paint(accents[0]).slice(0, 3),
          b: paint(accents[1]).slice(0, 3),
          ink: a < 0.5 ? [tr, tg, tb] : light,
        };
      }
      const smear = calm.matches ? 0 : limit(Math.abs(pace + push) * 0.034 * blur - 0.03, 0, 1.4);
      const { program, place: at } = smear > 0.02 ? fast : still;
      if (rushed !== smear > 0.06) {
        rushed = !rushed;
        fit();
      }
      const { view, yaw, pitch, roll, eye } = camera();
      const part = lift ? lift.part * lift.part * (3 - 2 * lift.part) : 0;
      gl.viewport(0, 0, sheet.width, sheet.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
      gl.useProgram(program);
      gl.uniform1i(at("photos"), 0);
      gl.uniform1i(at("tiles"), 1);
      gl.uniform2f(at("room"), room.x, room.y);
      gl.uniform2f(at("view"), view[0], view[1]);
      gl.uniform2f(at("eye"), eye[0], eye[1]);
      gl.uniform3f(at("turn"), yaw, pitch, roll);
      gl.uniform4f(at("look"), Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch));
      gl.uniform3fv(at("accentA"), colors.a);
      gl.uniform3fv(at("accentB"), colors.b);
      gl.uniform3fv(at("ink"), colors.ink);
      gl.uniform1f(at("travel"), wrap(travel, LONG));
      gl.uniform1f(at("blur"), smear);
      gl.uniform1f(at("gap"), gap);
      gl.uniform1f(at("radius"), radius);
      gl.uniform1f(at("fog"), Math.max(0, fog));
      gl.uniform1f(at("lines"), lines);
      gl.uniform1f(at("dim"), 1 - part * 0.72);
      gl.uniform4fv(
        at("lit"),
        glow.flatMap(({ cell, part }) =>
          cell ? [cell.wall, cell.lane, wrap(cell.along, LONG), part] : [-1, 0, 0, 0],
        ),
      );
      const { cell } = lift ?? {};
      gl.uniform3f(at("taken"), cell?.wall ?? -1, cell?.lane ?? 0, wrap(cell?.along ?? 0, LONG));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const image = lift && loaded[lift.index];
      if (!lift || !cell || !image) return;
      const deep = cell.along + 0.5 - travel;
      const half = 0.5 - gap / 2;
      const lane = cell.lane + 0.5 - (cell.wall < 2 ? room.y : room.x) / 2;
      const [spot, right, up]: [Vector, Vector, Vector] =
        cell.wall === 0
          ? [
              [-room.x / 2, lane, deep],
              [0, 0, half],
              [0, half, 0],
            ]
          : cell.wall === 1
            ? [
                [room.x / 2, lane, deep],
                [0, 0, -half],
                [0, half, 0],
              ]
            : cell.wall === 2
              ? [
                  [lane, -room.y / 2, deep],
                  [half, 0, 0],
                  [0, 0, half],
                ]
              : [
                  [lane, room.y / 2, deep],
                  [half, 0, 0],
                  [0, 0, -half],
                ];
      const shape = image.naturalWidth / image.naturalHeight;
      const far = 2;
      const tall = Math.min(0.74 * view[1] * far, (0.86 * view[0] * far) / shape);
      const middle = mix(
        see([spot[0] - eye[0], spot[1] - eye[1], spot[2]]),
        [0, view[1] * far * 0.07, far],
        part,
      );
      const inward = Math.sin(part * Math.PI) * 0.35;
      middle[0] *= 1 - inward;
      const sizeX = half + (tall * shape - half) * part;
      const sizeY = half + (tall - half) * part;
      const point = (from: Vector, to: Vector, size: number): Vector => {
        const [x, y, z] = mix(see(from), to, part);
        const long = Math.hypot(x, y, z) || 1;
        return [(x / long) * size, (y / long) * size, (z / long) * size];
      };
      const put = lifted.place;
      // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
      gl.useProgram(lifted.program);
      gl.uniform1i(put("photo"), 2);
      gl.uniform2f(put("view"), view[0], view[1]);
      gl.uniform3fv(put("middle"), middle);
      gl.uniform3fv(put("right"), point(right, [half, 0, 0], sizeX));
      gl.uniform3fv(put("up"), point(up, [0, half, 0], sizeY));
      gl.uniform2f(put("size"), sizeX, sizeY);
      const cropX = Math.min(1, 1 / shape);
      const cropY = Math.min(1, shape);
      gl.uniform2f(put("crop"), cropX + (1 - cropX) * part, cropY + (1 - cropY) * part);
      gl.uniform1f(put("radius"), radius * half * (1 - part * 0.3));
      gl.uniform1f(put("light"), 0.86 + part * 0.14);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    let quality = 1;
    let slow = 0;
    let rushed = false;
    const fit = () => {
      const scale = Math.max(1, Math.min(2, devicePixelRatio || 1) * quality * (rushed ? 0.7 : 1));
      sheet.width = Math.round(wide * scale);
      sheet.height = Math.round(high * scale);
    };
    /** Draws fewer pixels on a computer that can't keep up. */
    const ease = (took: number) => {
      if (took > 0.1) return;
      slow = Math.max(0, slow + (took > 0.021 ? 1 : -0.5));
      if (slow < 24 || quality <= 0.5) return;
      quality -= 0.25;
      slow = 0;
      fit();
    };

    const loop = (now: number) => {
      ease((now - last) / 1000);
      const passed = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      tick(passed);
      draw();
      frame = visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const place = (event: PointerEvent) => {
      const box = area.getBoundingClientRect();
      return {
        x: ((event.clientX - box.left) / box.width) * 2 - 1,
        y: 1 - ((event.clientY - box.top) / box.height) * 2,
      };
    };
    const own = (event: Event) =>
      event.target instanceof Element && Boolean(event.target.closest("a, button, input, select"));
    const move = (event: PointerEvent) => {
      const spot = place(event);
      if (event.pointerType === "mouse") {
        mouse = own(event) ? undefined : spot;
        aim.x = limit(spot.x, -1, 1);
        aim.y = limit(spot.y, -1, 1);
      }
      if (!press) return;
      const touch = event.pointerType !== "mouse";
      const way = touch ? press.x - event.clientX : event.clientY - press.y;
      if (!press.mode) {
        if (held || Math.abs(way) < 7) return;
        press.mode = "drag";
        press.last = way;
        press.from = event.timeStamp;
        close();
        area.setPointerCapture(event.pointerId);
      }
      const step = ((way - press.last) / (touch ? wide : high)) * 9;
      const passed = Math.max(8, event.timeStamp - press.from) / 1000;
      press.last = way;
      press.from = event.timeStamp;
      travel += step;
      pace = 0;
      push = limit(push * 0.5 + (step / passed) * 0.5, -22, 22);
    };
    const down = (event: PointerEvent) => {
      if (event.button || own(event)) return;
      press = {
        x: event.clientX,
        y: event.clientY,
        from: event.timeStamp,
        time: performance.now(),
        last: 0,
        mode: "",
      };
    };
    const drop = (event: PointerEvent) => {
      const tap = press && !press.mode && performance.now() - press.time < 350;
      if (press?.mode && event.timeStamp - press.from > 90) push = 0;
      press = undefined;
      if (!tap || event.type !== "pointerup") return;
      if (lift?.out) return close();
      const cell = latest.current.openable ? find(place(event)) : undefined;
      if (cell) show(cell);
    };
    const leave = () => {
      mouse = undefined;
      aim.x = aim.y = 0;
      if (!press?.mode) press = undefined;
    };
    const roll = (event: WheelEvent) => {
      if (!latest.current.wheel || event.ctrlKey) return;
      event.preventDefault();
      close();
      const unit = event.deltaMode === 1 ? 30 : event.deltaMode === 2 ? 400 : 1;
      push = limit(push + event.deltaY * unit * 0.012, -24, 24);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !lift?.out) return;
      event.preventDefault();
      close();
    };
    const lost = (event: Event) => {
      event.preventDefault();
      visible = false;
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const back = () => setVersion((value) => value + 1);
    const changed = () => {
      if (calm.matches) setPlaying(false);
    };

    const sizes = new ResizeObserver(() => {
      wide = Math.max(1, area.clientWidth);
      high = Math.max(1, area.clientHeight);
      fit();
      draw();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      start();
    });
    sizes.observe(area);
    sight.observe(area);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointerup", drop);
    area.addEventListener("pointercancel", drop);
    area.addEventListener("pointerleave", leave);
    area.addEventListener("wheel", roll, { passive: false });
    document.addEventListener("keydown", key);
    sheet.addEventListener("webglcontextlost", lost);
    sheet.addEventListener("webglcontextrestored", back);
    calm.addEventListener("change", changed);
    return () => {
      gone = true;
      visible = false;
      cancelAnimationFrame(frame);
      toggle.current = undefined;
      setOpen(-1);
      sizes.disconnect();
      sight.disconnect();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointerup", drop);
      area.removeEventListener("pointercancel", drop);
      area.removeEventListener("pointerleave", leave);
      area.removeEventListener("wheel", roll);
      document.removeEventListener("keydown", key);
      sheet.removeEventListener("webglcontextlost", lost);
      sheet.removeEventListener("webglcontextrestored", back);
      calm.removeEventListener("change", changed);
      for (const texture of [stack, plan, single]) gl.deleteTexture(texture);
      gl.deleteBuffer(corners);
      gl.deleteProgram(still.program);
      gl.deleteProgram(fast.program);
      gl.deleteProgram(lifted.program);
    };
  }, [sources, version]);

  const words = photos[caption];

  return (
    <section
      ref={root}
      aria-label={label}
      className={cn(
        "relative isolate h-[26rem] w-full touch-pan-y select-none overflow-hidden rounded-2xl text-left",
        className,
      )}
      style={{ background, ...style }}
      {...props}
    >
      {plain ? (
        <div className="absolute inset-0 grid grid-cols-3 gap-2 overflow-auto p-2">
          {photos.map(({ src, alt }) => (
            <img key={src} src={src} alt={alt} className="aspect-square w-full object-cover" />
          ))}
        </div>
      ) : (
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      )}

      {children && (
        <div
          className={cn(
            "pointer-events-none absolute inset-0 grid place-items-center p-6 transition-opacity duration-500 *:pointer-events-auto",
            open >= 0 && "opacity-0",
          )}
          inert={open >= 0}
        >
          {children}
        </div>
      )}

      {openable && !plain && (
        <ul>
          {photos.map(({ src, alt, title }, index) => (
            <li key={src}>
              <button
                type="button"
                aria-pressed={open === index}
                aria-label={title ? `${title}: ${alt}` : alt}
                className="pointer-events-none absolute top-4 left-4 max-w-[80%] truncate rounded-full bg-white px-4 py-2 text-sm font-medium text-neutral-900 opacity-0 shadow-lg outline-offset-2 outline-white focus-visible:opacity-100 focus-visible:outline-2"
                onClick={() => toggle.current?.(index)}
              >
                {title ?? alt}
              </button>
            </li>
          ))}
        </ul>
      )}

      <p
        aria-live="polite"
        className={cn(
          "pointer-events-none absolute inset-x-16 bottom-5 flex justify-center gap-3 text-sm transition-opacity duration-300",
          open >= 0 ? "opacity-100 delay-300" : "opacity-0",
        )}
      >
        {words && open >= 0 && (
          <span className="flex max-w-full gap-2.5 rounded-full bg-neutral-900/85 px-3.5 py-1.5 text-white">
            {words.title && <span className="truncate font-medium">{words.title}</span>}
            <span className="shrink-0 text-white/65 tabular-nums">
              {caption + 1} / {photos.length}
            </span>
          </span>
        )}
      </p>

      {speed !== 0 && !plain && (
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          className="absolute right-3 bottom-3 grid size-9 cursor-pointer place-items-center rounded-full bg-neutral-900/60 text-white/80 outline-offset-2 outline-white transition-colors hover:bg-neutral-900 hover:text-white focus-visible:outline-2"
          onClick={() => setPlaying(!playing)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={playing ? "M9 6.5v11M15 6.5v11" : "M8.5 6v12l9.5-6z"} />
          </svg>
        </button>
      )}
    </section>
  );
}
