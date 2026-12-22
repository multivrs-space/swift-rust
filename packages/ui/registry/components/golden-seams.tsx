"use client";

import * as React from "react";
import { drawWords } from "@/components/ui/draw-words";
import { cn } from "@/lib/utils";

const VERTEX = `
attribute vec2 place, home;
attribute vec4 data;
attribute vec2 more;
uniform vec2 size;
varying vec2 at, from;
varying vec4 info;
varying vec2 extra;
void main() {
  at = place;
  from = home;
  info = data;
  extra = more;
  vec2 p = place / size * 2.0 - 1.0;
  gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
uniform sampler2D words;
uniform vec2 size, corner, sheet;
uniform vec3 ink, gold;
uniform float kind, time, em;
varying vec2 at, from;
varying vec4 info;
varying vec2 extra;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  float letter = texture2D(words, (from - corner) / sheet).a;
  if (kind < 0.5) {
    vec3 color = mix(ink, mix(ink, gold, 0.75) * 0.7, info.y) * info.x + info.w;
    vec2 edge = min(at, size - at) / (em * 0.2);
    float a = letter * mix(1.0, clamp(min(edge.x, edge.y), 0.0, 1.0), info.z);
    gl_FragColor = vec4(min(color, 1.0) * a, a);
    return;
  }
  float half_ = info.w * (0.7 + 0.6 * noise(from / em * 22.0));
  vec2 gap = vec2(info.x - clamp(info.x, 0.0, info.z), info.y);
  float d = length(gap) / half_;
  float a = (1.0 - smoothstep(1.0 - 1.0 / max(1.5, half_ * 2.0), 1.0, d)) * smoothstep(0.35, 0.75, letter);
  if (kind < 1.5) {
    gl_FragColor = vec4(a * 0.92 * extra.x);
    return;
  }
  vec2 side = vec2(-sin(extra.y), cos(extra.y)) * info.y / half_;
  vec3 n = normalize(vec3(side, 0.75));
  float lit = dot(n, normalize(vec3(-0.45, -0.7, 0.7)));
  vec3 color = mix(gold * gold * 0.55, gold, smoothstep(0.1, 0.85, lit));
  float grain = noise(from / em * 60.0) * 0.14;
  float shine = pow(0.5 + 0.5 * sin(dot(from, vec2(1.0, 0.7)) / em * 1.9 - time * 1.7), 10.0);
  color += vec3(1.0, 0.92, 0.7) * (pow(max(lit, 0.0), 14.0) * 0.45 + shine * 0.5) + grain - 0.05;
  color = mix(color, vec3(1.0, 0.94, 0.76), extra.x * 0.85);
  gl_FragColor = vec4(min(color, 1.0) * a, a);
}`;

const STRIDE = 10;
const PARTS = 3;

interface Shard {
  x: number;
  y: number;
  /** The outline: x, y, x, y… */
  ring: number[];
  away: boolean;
  /** When it starts to fly home. */
  back: number;
  move: [number, number];
  speed: [number, number];
  turn: [number, number, number];
  spin: [number, number, number];
}

interface Seam {
  shards: Shard[];
  /** Four points from one end to the other. */
  path: number[];
  x: number;
  y: number;
  /** Whether gold runs here, or the crack just closes. */
  vein: boolean;
  broken: boolean;
  openAt: number;
  shutAt: number;
  mendAt: number;
  open: number;
  back: boolean;
  /** How far the gold has run, from 0 to 1. */
  gold: number;
  body: number;
  heat: number;
  until: number;
}

/** Cuts a rectangle into uneven pieces around scattered points, as cracks do. */
function cut(left: number, top: number, wide: number, high: number, size: number) {
  const columns = Math.max(1, Math.ceil(wide / size));
  const rows = Math.max(1, Math.ceil(high / size));
  const spots = Array.from({ length: columns * rows }, (_, index) => ({
    x: left + (((index % columns) + 0.08 + Math.random() * 0.84) / columns) * wide,
    y: top + ((Math.floor(index / columns) + 0.08 + Math.random() * 0.84) / rows) * high,
  }));
  const paths = new Map<string, number[]>();
  const cells = spots.map((spot, index) => {
    let ring = [
      { x: left, y: top, next: -1 },
      { x: left + wide, y: top, next: -1 },
      { x: left + wide, y: top + high, next: -1 },
      { x: left, y: top + high, next: -1 },
    ];
    const column = index % columns;
    const row = Math.floor(index / columns);
    for (let r = Math.max(0, row - 2); r <= Math.min(rows - 1, row + 2); r += 1) {
      for (let c = Math.max(0, column - 2); c <= Math.min(columns - 1, column + 2); c += 1) {
        const id = r * columns + c;
        const other = spots[id];
        if (id === index || !other) continue;
        const nx = other.x - spot.x;
        const ny = other.y - spot.y;
        const limit = (nx * (other.x + spot.x) + ny * (other.y + spot.y)) / 2;
        const kept: typeof ring = [];
        ring.forEach((point, at) => {
          const following = ring[(at + 1) % ring.length] ?? point;
          const here = point.x * nx + point.y * ny - limit;
          const there = following.x * nx + following.y * ny - limit;
          if (here <= 0) kept.push(point);
          if (here <= 0 !== there <= 0) {
            const part = here / (here - there);
            kept.push({
              x: point.x + (following.x - point.x) * part,
              y: point.y + (following.y - point.y) * part,
              next: here <= 0 ? id : point.next,
            });
          }
        });
        ring = kept;
      }
    }
    const outline: number[] = [];
    ring.forEach((point, at) => {
      const following = ring[(at + 1) % ring.length] ?? point;
      const key = `${Math.min(index, point.next)} ${Math.max(index, point.next)}`;
      let path = point.next < 0 ? undefined : paths.get(key);
      if (path) {
        path = [6, 4, 2, 0].flatMap((i) => [path?.[i] ?? 0, path?.[i + 1] ?? 0]);
      } else {
        const dx = following.x - point.x;
        const dy = following.y - point.y;
        path = [0, 1, 2, 3].flatMap((i) => {
          const off = point.next < 0 || i % 3 === 0 ? 0 : (Math.random() - 0.5) * 0.17;
          return [point.x + (dx * i) / 3 - dy * off, point.y + (dy * i) / 3 + dx * off];
        });
        if (point.next >= 0) paths.set(key, path);
      }
      outline.push(...path.slice(0, 6));
    });
    return { ...spot, ring: outline };
  });
  return { cells, paths };
}

export interface GoldenSeamsProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The words. When they change, they break and come back together as the new ones. */
  children: string;
  /** The tag around the words. */
  as?: "span" | "p" | "h1" | "h2" | "h3";
  /** How often the letters crack by themselves, from 0 to 1. */
  idle?: number;
  /** How far around the pointer the letters crack, in pixels. */
  reach?: number;
  /** How many seconds the gold stays before it fades. */
  keep?: number;
}

/** Words like broken pottery mended with gold. They crack under the pointer, and a press breaks them apart. */
export function GoldenSeams({
  children,
  as: Tag = "span",
  idle = 0.6,
  reach = 44,
  keep = 9,
  className,
  ...props
}: GoldenSeamsProps) {
  const root = React.useRef<HTMLElement>(null);
  const table = React.useRef<HTMLSpanElement>(null);
  const change = React.useRef<(() => void) | undefined>(undefined);
  const settings = React.useRef({ idle, reach, keep });
  settings.current = { idle, reach, keep };
  const [ready, setReady] = React.useState(false);
  const [still, setStill] = React.useState(true);

  React.useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    const box = root.current;
    const place = table.current;
    const text = box?.querySelector<HTMLElement>("[data-words]");
    if (!box || !place || !text || still) return;

    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!gl || !pen) return;
    const program = gl.createProgram();
    for (const [type, code] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const spots = {
      size: at("size"),
      corner: at("corner"),
      sheet: at("sheet"),
      ink: at("ink"),
      gold: at("gold"),
      kind: at("kind"),
      time: at("time"),
      em: at("em"),
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (const [name, count, offset] of [
      ["place", 2, 0],
      ["home", 2, 2],
      ["data", 4, 4],
      ["more", 2, 8],
    ] as const) {
      const index = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, count, gl.FLOAT, false, STRIDE * 4, offset * 4);
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);

    let em = 16;
    let side = 8;
    let pad = 8;
    let wide = 1;
    let high = 1;
    let shards: Shard[] = [];
    let seams: Seam[] = [];
    let joints = new Map<string, Seam[]>();
    let vertices = new Float32Array(STRIDE * 3000);
    let used = 0;
    let pointer: { x: number; y: number } | undefined;
    let time = 0;
    let before = 0;
    let frame = 0;
    let frames = 0;
    let visible = false;
    let due = 1.8;
    let swap = 0;

    const read = (value: string) => {
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = value;
      pen.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0] = pen.getImageData(0, 0, 1, 1).data;
      return [r / 255, g / 255, b / 255];
    };
    const paint = () => {
      const style = getComputedStyle(box);
      gl.uniform3fv(spots.ink, read(style.color));
      gl.uniform3fv(spots.gold, read(style.getPropertyValue("--gold").trim() || "#e8a92c"));
    };
    const joint = (x = 0, y = 0) => `${Math.round(x)} ${Math.round(y)}`;

    const layout = (scattered: boolean) => {
      const area = box.getBoundingClientRect();
      em = Number.parseFloat(getComputedStyle(text).fontSize);
      pad = Math.ceil(em * 0.9);
      const room = document.documentElement.clientWidth - area.right - 1;
      side = Math.max(0, Math.min(pad, Math.floor(room)));
      wide = Math.ceil(area.width) + side * 2;
      high = Math.ceil(area.height) + pad * 2;
      const scale = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(wide * scale);
      canvas.height = Math.round(high * scale);
      canvas.style.cssText = `position:absolute;left:${-side}px;top:${-pad}px;width:${wide}px;height:${high}px;max-width:none`;
      gl.viewport(0, 0, canvas.width, canvas.height);

      const rim = Math.ceil(em * 0.12);
      const sheet = drawWords(text, rim, scale);
      const left = side - rim;
      const top = pad - rim;
      const across = sheet.width / scale;
      const down = sheet.height / scale;
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.uniform2f(spots.size, wide, high);
      gl.uniform2f(spots.corner, left, top);
      gl.uniform2f(spots.sheet, across, down);
      gl.uniform1f(spots.em, em);
      paint();

      const small = document.createElement("canvas");
      const less = Math.max(2, em * 0.03);
      small.width = Math.max(1, Math.ceil(across / less));
      small.height = Math.max(1, Math.ceil(down / less));
      const brush = small.getContext("2d", { willReadFrequently: true });
      brush?.drawImage(sheet, 0, 0, small.width, small.height);
      const { data } = brush?.getImageData(0, 0, small.width, small.height) ?? { data: [] };
      const solid = (x: number, y: number) => {
        const column = Math.floor((x - left) / less);
        const row = Math.floor((y - top) / less);
        if (column < 0 || row < 0 || column >= small.width || row >= small.height) return false;
        return (data[(row * small.width + column) * 4 + 3] ?? 0) > 60;
      };

      const size = Math.max(em * 0.17, Math.sqrt((across * down) / 900));
      const { cells, paths } = cut(left, top, across, down, size);
      const all = cells.map(
        ({ x, y, ring }): Shard => ({
          x,
          y,
          ring,
          away: scattered,
          back: scattered ? time + 0.1 + ((x - left) / across) * 0.55 + Math.random() * 0.2 : 0,
          move: [
            (Math.random() - 0.5) * em * (scattered ? 0.9 : 0),
            (Math.random() - 0.3) * em * (scattered ? 0.9 : 0),
          ],
          speed: [0, 0],
          turn: scattered
            ? [Math.random() * 5 - 2.5, Math.random() * 5 - 2.5, Math.random() * 3 - 1.5]
            : [0, 0, 0],
          spin: [0, 0, 0],
        }),
      );
      shards = all.filter(({ x, y, ring }) => {
        for (let point = 0; point < ring.length; point += 2) {
          for (const part of [0.35, 0.7, 1]) {
            const px = x + ((ring[point] ?? 0) - x) * part;
            const py = y + ((ring[point + 1] ?? 0) - y) * part;
            if (solid(px, py)) return true;
          }
        }
        return solid(x, y);
      });
      const drawn = new Set(shards);
      seams = [];
      joints = new Map();
      for (const [key, path] of paths) {
        const near = key.split(" ").map((id) => all[Number(id)]);
        const pair = near.filter((shard): shard is Shard => !!shard && drawn.has(shard));
        const inside = [0, 2, 4, 6].some((i) => solid(path[i] ?? 0, path[i + 1] ?? 0));
        if (!pair.length || !inside) continue;
        const seam: Seam = {
          shards: pair,
          path,
          x: ((path[2] ?? 0) + (path[4] ?? 0)) / 2,
          y: ((path[3] ?? 0) + (path[5] ?? 0)) / 2,
          vein: Math.random() < 0.48,
          broken: scattered,
          openAt: 0,
          shutAt: 0,
          mendAt: 0,
          open: 0,
          back: Math.random() < 0.5,
          gold: 0,
          body: 1,
          heat: 0,
          until: 0,
        };
        seams.push(seam);
        for (const end of [joint(path[0], path[1]), joint(path[6], path[7])]) {
          joints.set(end, [...(joints.get(end) ?? []), seam]);
        }
      }
    };

    /** Sends a crack along the seams, and gold after it. */
    const creep = () => {
      let seam = seams[Math.floor(Math.random() * seams.length)];
      if (!seam) return;
      const angle = Math.random() * Math.PI * 2;
      const aim = [Math.cos(angle), Math.sin(angle)] as const;
      const long = 6 + Math.floor(Math.random() * 7);
      let end = joint(seam.path[0], seam.path[1]);
      const done = new Set<Seam>();
      for (let step = 0; step < long && seam; step += 1) {
        const now: Seam = seam;
        done.add(now);
        const back = joint(now.path[0], now.path[1]) !== end;
        if (!now.gold && !now.broken && !now.mendAt) {
          now.openAt = time + step * 0.05;
          now.mendAt = time + 0.75 + step * 0.13;
          now.shutAt = now.mendAt + 0.25;
          now.back = back;
        }
        end = back ? joint(now.path[0], now.path[1]) : joint(now.path[6], now.path[7]);
        let best = Number.NEGATIVE_INFINITY;
        seam = undefined;
        for (const other of joints.get(end) ?? []) {
          if (done.has(other)) continue;
          const score =
            (other.x - now.x) * aim[0] + (other.y - now.y) * aim[1] + Math.random() * em * 0.1;
          if (score > best) {
            best = score;
            seam = other;
          }
        }
      }
    };

    const smash = (x: number, y: number, radius: number, power: number) => {
      for (const shard of shards) {
        const dx = shard.x - x;
        const dy = shard.y - y;
        const far = Math.hypot(dx, dy) || 1;
        if (far > radius * (0.8 + Math.random() * 0.4)) continue;
        const push = em * power * (1.15 - (far / radius) * 0.6) * (0.6 + Math.random() * 0.8);
        shard.away = true;
        shard.back = time + 0.6 + Math.random() * 0.35 + (far / em) * 0.12;
        shard.speed = [
          (dx / far) * push + (Math.random() - 0.5) * em,
          (dy / far) * push - em * (0.6 + Math.random() * 1.5),
        ];
        shard.spin = [0, 1, 2].map(() => (Math.random() - 0.5) * 13) as [number, number, number];
      }
      for (const seam of seams) {
        const far = Math.hypot(seam.x - x, seam.y - y);
        if (far < radius || far > radius * 2 || seam.gold || Math.random() > 0.6) continue;
        seam.openAt = time + (far - radius) / (em * 9);
        seam.mendAt = seam.vein ? time + 1.7 + far / (em * 4) : 0;
        seam.shutAt = time + 2 + far / (em * 4);
      }
    };

    const fly = (shard: Shard, passed: number) => {
      const { move, speed, turn, spin } = shard;
      if (time < shard.back) {
        if (!speed[0] && !speed[1]) return;
        speed[1] += em * 5.5 * passed;
        move[0] += speed[0] * passed;
        move[1] += speed[1] * passed;
        for (let i = 0; i < 3; i += 1) turn[i] = (turn[i] ?? 0) + (spin[i] ?? 0) * passed;
        return;
      }
      let left = 0;
      for (let i = 0; i < 2; i += 1) {
        speed[i] = (speed[i] ?? 0) + (-(move[i] ?? 0) * 95 - (speed[i] ?? 0) * 17) * passed;
        move[i] = (move[i] ?? 0) + (speed[i] ?? 0) * passed;
        left += Math.abs(move[i] ?? 0) / em;
      }
      for (let i = 0; i < 3; i += 1) {
        const whole = Math.PI * 2 * Math.round((turn[i] ?? 0) / (Math.PI * 2));
        const off = (turn[i] ?? 0) - whole;
        spin[i] = (spin[i] ?? 0) + (-off * 120 - (spin[i] ?? 0) * 19) * passed;
        turn[i] = (turn[i] ?? 0) + (spin[i] ?? 0) * passed;
        left += Math.abs(off) * 0.15;
      }
      if (left < 0.006) {
        shard.away = false;
        shard.move = [0, 0];
        shard.speed = [0, 0];
        shard.turn = [0, 0, 0];
        shard.spin = [0, 0, 0];
      }
    };

    const tend = (seam: Seam, passed: number) => {
      const { reach, keep } = settings.current;
      if (seam.shards.some(({ away }) => away)) {
        seam.broken = true;
        seam.gold = 0;
        seam.mendAt = 0;
        return;
      }
      if (seam.broken) {
        seam.broken = false;
        seam.open = 1;
        seam.openAt = 0;
        seam.mendAt = seam.vein ? time + 0.05 + Math.random() * 0.25 : 0;
        seam.shutAt = time + 0.35;
      }
      if (pointer && Math.hypot(seam.x - pointer.x, seam.y - pointer.y) < reach) {
        if (seam.gold === 1) {
          seam.until = Math.max(seam.until, time + keep * 0.5);
          seam.body = Math.min(1, seam.body + passed * 2);
        } else if (!seam.gold) {
          seam.openAt = seam.openAt || time;
          seam.mendAt = seam.vein ? time + 0.4 + Math.random() * 0.1 : 0;
          seam.shutAt = time + 0.6;
        }
      }
      if (seam.openAt && time >= seam.openAt) {
        seam.open = Math.min(1, seam.open + passed * 9);
        if (seam.open === 1) seam.openAt = 0;
      } else if (time > seam.shutAt) {
        seam.open = Math.max(0, seam.open - passed * 2.5);
      }
      if (seam.mendAt && time >= seam.mendAt) {
        seam.gold = Math.min(1, seam.gold + passed * 6);
        seam.body = 1;
        seam.heat = 1;
        if (seam.gold === 1) {
          seam.mendAt = 0;
          seam.until = time + keep * (0.7 + Math.random() * 0.6);
        }
      } else {
        seam.heat = Math.max(0, seam.heat - passed * 1.3);
        if (seam.gold === 1 && time > seam.until) {
          seam.body = Math.max(0, seam.body - passed * 0.45);
          if (!seam.body) seam.gold = 0;
        }
      }
    };

    const add = (
      x: number,
      y: number,
      homeX: number,
      homeY: number,
      a: number,
      b: number,
      c: number,
      d: number,
      e: number,
      f: number,
    ) => {
      if (used + STRIDE > vertices.length) {
        const more = new Float32Array(vertices.length * 2);
        more.set(vertices);
        vertices = more;
      }
      vertices[used] = x;
      vertices[used + 1] = y;
      vertices[used + 2] = homeX;
      vertices[used + 3] = homeY;
      vertices[used + 4] = a;
      vertices[used + 5] = b;
      vertices[used + 6] = c;
      vertices[used + 7] = d;
      vertices[used + 8] = e;
      vertices[used + 9] = f;
      used += STRIDE;
    };

    const piece = ({ x, y, ring, away, move, turn }: Shard) => {
      let corners = ring;
      let shade = 1;
      let behind = 0;
      let glint = 0;
      const cx = x + move[0];
      const cy = y + move[1];
      if (away) {
        const [ca, cb, cc] = turn.map(Math.cos) as [number, number, number];
        const [sa, sb, sc] = turn.map(Math.sin) as [number, number, number];
        corners = [];
        for (let i = 0; i < ring.length; i += 2) {
          const px = (ring[i] ?? 0) - x;
          const py = (ring[i + 1] ?? 0) - y;
          const qx = px * cc - py * sc;
          const qy = px * sc + py * cc;
          const ry = qy * ca;
          const z = qy * sa;
          const rx = qx * cb + z * sb;
          const deep = 1 + (z * cb - qx * sb) / (em * 5);
          corners.push(cx + rx * deep, cy + ry * deep);
        }
        const facing = ca * cb;
        behind = facing < 0 ? 1 : 0;
        shade = 0.5 + 0.5 * Math.abs(facing);
        glint = Math.max(0, Math.cos((turn[0] + turn[1]) * 1.5 - 1.1)) ** 24 * 0.5;
      }
      const flying = away ? 1 : 0;
      for (let i = 0; i < ring.length; i += 2) {
        const j = (i + 2) % ring.length;
        add(cx, cy, x, y, shade, behind, flying, glint, 0, 0);
        for (const k of [i, j]) {
          add(
            corners[k] ?? 0,
            corners[k + 1] ?? 0,
            ring[k] ?? 0,
            ring[k + 1] ?? 0,
            shade,
            behind,
            flying,
            glint,
            0,
            0,
          );
        }
      }
    };

    const line = (seam: Seam, thick: number, part: number, first: number) => {
      const half = Math.max(0.5, thick);
      const out = half * 1.6 + 1;
      for (let index = 0; index < PARTS; index += 1) {
        const step = seam.back ? PARTS - 1 - index : index;
        const run = Math.min(1, part * PARTS - index);
        if (run <= 0) return;
        const a = (step + (seam.back ? 1 : 0)) * 2;
        const b = (step + (seam.back ? 0 : 1)) * 2;
        const ax = seam.path[a] ?? 0;
        const ay = seam.path[a + 1] ?? 0;
        const dx = (seam.path[b] ?? 0) - ax;
        const dy = (seam.path[b + 1] ?? 0) - ay;
        const full = Math.hypot(dx, dy) || 1;
        const long = full * run;
        const ux = dx / full;
        const uy = dy / full;
        const angle = Math.atan2(uy, ux);
        const point = (along: number, off: number) => {
          const x = ax + ux * along - uy * off;
          const y = ay + uy * along + ux * off;
          add(x, y, x, y, along, off, long, half, first, angle);
        };
        point(-out, -out);
        point(long + out, -out);
        point(-out, out);
        point(long + out, -out);
        point(long + out, out);
        point(-out, out);
      }
    };

    const flush = (kind: number) => {
      if (!used) return;
      gl.uniform1f(spots.kind, kind);
      if (kind === 1) gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bufferData(gl.ARRAY_BUFFER, vertices.subarray(0, used), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, used / STRIDE);
      used = 0;
    };

    const show = () => {
      gl.uniform1f(spots.time, time);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const shard of shards) if (!shard.away) piece(shard);
      flush(0);
      for (const seam of seams) {
        if (!seam.broken && seam.open > 0) line(seam, em * 0.009, 1, seam.open);
      }
      flush(1);
      for (const seam of seams) {
        if (!seam.broken && seam.gold > 0) {
          line(seam, em * (0.0125 + seam.heat * 0.004) * seam.body ** 0.6, seam.gold, seam.heat);
        }
      }
      flush(2);
      for (const shard of shards) if (shard.away) piece(shard);
      flush(0);
    };

    const draw = (now: number) => {
      const passed = Math.min(0.034, Math.max(0, (now - before) / 1000));
      before = now;
      time += passed;
      frames += 1;
      if (frames % 20 === 0) paint();
      const { idle } = settings.current;
      if (swap > 0) {
        swap -= passed;
        if (swap <= 0) {
          swap = 0;
          layout(true);
        }
      }
      due -= passed * idle;
      if (due <= 0) {
        due = 0.5 + Math.random() * 0.7;
        creep();
      }
      for (const shard of shards) if (shard.away) fly(shard, passed);
      for (const seam of seams) tend(seam, passed);
      show();
      const busy =
        idle > 0 ||
        swap ||
        shards.some(({ away }) => away) ||
        seams.some(({ open, gold, openAt, mendAt }) => open || gold || openAt || mendAt);
      frame = visible && busy ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (frame || !visible) return;
      before = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const find = (event: MouseEvent) => {
      const area = box.getBoundingClientRect();
      return { x: event.clientX - area.left + side, y: event.clientY - area.top + pad };
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const spot = find(event);
      const { reach } = settings.current;
      const inside =
        spot.x > side - reach &&
        spot.y > pad - reach &&
        spot.x < wide - side + reach &&
        spot.y < high - pad + reach;
      pointer = inside ? spot : undefined;
      if (inside) start();
    };
    const leave = () => {
      pointer = undefined;
    };
    const click = (event: MouseEvent) => {
      if (getSelection()?.toString()) return;
      const spot = event.detail ? find(event) : { x: wide / 2, y: high / 2 };
      smash(spot.x, spot.y, em * 0.55, 2.7);
      start();
    };

    const host = box.closest("a, button") ?? box;
    let seen = "";
    const shape = () => `${box.clientWidth} ${box.clientHeight} ${innerWidth}`;
    const sizes = new ResizeObserver(() => {
      if (shape() === seen || swap) return;
      seen = shape();
      layout(false);
      show();
      start();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      start();
    });
    change.current = () => {
      smash(wide / 2, high / 2, Math.hypot(wide, high), 2.2);
      swap = 0.5;
      start();
    };
    const lost = () => setReady(false);
    let gone = false;

    layout(true);
    seen = shape();
    show();
    place.append(canvas);
    setReady(true);
    sizes.observe(box);
    sight.observe(box);
    document.fonts?.ready.then(() => {
      if (gone) return;
      layout(true);
      show();
      start();
    });
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    host.addEventListener("click", click as EventListener);
    canvas.addEventListener("webglcontextlost", lost);

    return () => {
      gone = true;
      visible = false;
      cancelAnimationFrame(frame);
      change.current = undefined;
      sizes.disconnect();
      sight.disconnect();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      host.removeEventListener("click", click as EventListener);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      setReady(false);
    };
  }, [still]);

  const first = React.useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: it runs when the words change
  React.useLayoutEffect(() => {
    if (first.current) first.current = false;
    else change.current?.();
  }, [children]);

  return (
    <Tag
      ref={root as React.RefObject<never>}
      className={cn("relative", Tag === "span" && "inline-block", className)}
      {...props}
    >
      <span
        data-words=""
        style={ready ? ({ WebkitTextFillColor: "transparent" } as React.CSSProperties) : undefined}
      >
        {children}
      </span>
      <span ref={table} aria-hidden className="pointer-events-none" />
    </Tag>
  );
}
