"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const VERTEX = `
attribute vec2 place, spot;
attribute vec3 tint;
uniform vec2 size, slide;
varying vec2 uv;
varying vec3 color;
void main() {
  uv = spot;
  color = tint;
  vec2 p = (place + slide) / size * 2.0 - 1.0;
  gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
uniform sampler2D shape, dome;
uniform vec2 pixel, light;
uniform float shadow, strong;
varying vec2 uv;
varying vec3 color;

float height(vec2 p) {
  return texture2D(dome, p).r;
}

void main() {
  if (shadow > 0.5) {
    float soft = texture2D(dome, uv).g;
    float a = soft * strong;
    gl_FragColor = vec4(color * 0.45 * a, a);
    return;
  }
  float a = texture2D(shape, uv).a;
  if (a < 0.01) discard;
  vec2 step = pixel;
  vec2 slope = vec2(
    height(uv + vec2(step.x, 0.0)) - height(uv - vec2(step.x, 0.0)),
    height(uv + vec2(0.0, step.y)) - height(uv - vec2(0.0, step.y)));
  float top = height(uv);
  vec3 n = normalize(vec3(-slope * 4.6, 0.55));
  vec3 lamp = normalize(vec3(light, 0.75));
  float lit = dot(n, lamp);
  float through = pow(clamp(dot(n.xy, -normalize(light)), 0.0, 1.0), 1.4);
  vec3 deep = color * color * 0.72;
  vec3 body = mix(deep, color, smoothstep(-0.25, 0.95, lit));
  body += color * through * 0.55 + vec3(1.0, 0.96, 0.9) * through * through * 0.16;
  body = mix(body, deep, (1.0 - smoothstep(0.35, 0.8, top)) * 0.35);
  vec3 middle = normalize(lamp + vec3(0.0, 0.0, 1.0));
  float gleam = pow(max(dot(n, middle), 0.0), 70.0);
  float sheen = pow(max(dot(n, middle), 0.0), 9.0) * 0.16;
  body += vec3(gleam * 0.95 + sheen);
  gl_FragColor = vec4(min(body, 1.0) * a, a);
}`;

const FRUIT = ["#ff3b6b", "#ff8a1c", "#ffc21a", "#2fc85c", "#1fa6ff", "#8b5cff"];
const ACROSS = 6;
const DOWN = 7;
const NODES = ACROSS * DOWN;
const JOINED = /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Mongolian}\p{Script=Devanagari}]/u;

/** For each point of a finer line, the four mesh points around it and how much each counts. */
function curve(points: number, parts: number) {
  const steps = (points - 1) * parts;
  return Array.from({ length: steps + 1 }, (_, index) => {
    const from = Math.min(points - 2, Math.floor(index / parts));
    const t = index / parts - from;
    const weights = [
      ((2 - t) * t - 1) * t * 0.5,
      ((3 * t - 5) * t * t + 2) * 0.5,
      ((4 - 3 * t) * t + 1) * t * 0.5,
      (t - 1) * t * t * 0.5,
    ];
    return weights.map((weight, spot) => ({
      point: Math.max(0, Math.min(points - 1, from + spot - 1)),
      weight,
    }));
  });
}

interface Letter {
  /** Where every point of the mesh rests, is and goes: x, y, x, y… */
  rest: Float32Array;
  at: Float32Array;
  speed: Float32Array;
  floor: number;
  middle: { x: number; y: number };
  high: number;
  /** When it stands up. */
  start: number;
  /** When it jumps next because of a wave, or 0. */
  jump: number;
  power: number;
}

/** Splits text into letters. Scripts with joined letters stay in whole words. */
function split(text: string) {
  if (JOINED.test(text) || !("Segmenter" in Intl)) {
    return Array.from(text.matchAll(JOINED.test(text) ? /\S+/g : /\S/gu), (match) => ({
      text: match[0],
      index: match.index,
    }));
  }
  return Array.from(new Intl.Segmenter().segment(text), ({ segment, index }) => ({
    text: segment,
    index,
  })).filter(({ text }) => text.trim());
}

/** Blurs one channel of numbers with a box, three times, which looks like a round blur. */
function blur(values: Float32Array, wide: number, high: number, radius: number) {
  let from: Float32Array = values;
  let to: Float32Array = new Float32Array(values.length);
  const pass = (lines: number, long: number, next: number, step: number) => {
    for (let line = 0; line < lines; line += 1) {
      const start = line * next;
      let sum = 0;
      for (let index = -radius; index <= radius; index += 1) {
        sum += from[start + Math.max(0, Math.min(long - 1, index)) * step] ?? 0;
      }
      for (let index = 0; index < long; index += 1) {
        to[start + index * step] = sum / (radius * 2 + 1);
        sum += from[start + Math.min(long - 1, index + radius + 1) * step] ?? 0;
        sum -= from[start + Math.max(0, index - radius) * step] ?? 0;
      }
    }
    [from, to] = [to, from === values ? new Float32Array(values.length) : from];
  };
  for (let turn = 0; turn < 3; turn += 1) {
    pass(high, wide, wide, 1);
    pass(wide, high, 1, wide);
  }
  return from;
}

export interface JellyLettersProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The words. When they change, the letters sink down and the new ones pop up. */
  children: string;
  /** The tag around the words. */
  as?: "span" | "p" | "h1" | "h2" | "h3";
  /** The colors of the letters, used one after another. */
  colors?: string[];
  /** How much the letters move by themselves, from 0 to 1. */
  idle?: number;
  /** How soft the jelly is, from 0 (firm) to 1 (very wobbly). */
  softness?: number;
  /** How far around the pointer letters are pushed, in pixels. */
  reach?: number;
}

/** Letters made of jelly. They wobble and hop, dodge the pointer, and can be pulled and let go. */
export function JellyLetters({
  children,
  as: Tag = "span",
  colors = FRUIT,
  idle = 0.6,
  softness = 0.5,
  reach = 56,
  className,
  ...props
}: JellyLettersProps) {
  const root = React.useRef<HTMLElement>(null);
  const plate = React.useRef<HTMLSpanElement>(null);
  const change = React.useRef<(() => void) | undefined>(undefined);
  const settings = React.useRef({ colors, idle, softness, reach });
  settings.current = { colors, idle, softness, reach };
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
    const place = plate.current;
    const words = box?.querySelector<HTMLElement>("[data-words]");
    if (!box || !place || !words || still) return;

    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    if (!gl) return;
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
      slide: at("slide"),
      pixel: at("pixel"),
      light: at("light"),
      shadow: at("shadow"),
      strong: at("strong"),
    };
    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    for (const [name, count, offset] of [
      ["place", 2, 0],
      ["spot", 2, 8],
      ["tint", 3, 16],
    ] as const) {
      const index = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, count, gl.FLOAT, false, 28, offset);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    for (const [index, name] of ["shape", "dome"].entries()) {
      gl.activeTexture(gl.TEXTURE0 + index);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(at(name), index);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    let letters: Letter[] = [];
    let mesh = new Float32Array(0);
    let count = 0;
    let columns = curve(ACROSS, 1);
    let lines = curve(DOWN, 1);
    let em = 16;
    let pad = 8;
    let side = 8;
    let wide = 1;
    let high = 1;
    let time = 0;
    let before = 0;
    let frame = 0;
    let visible = false;
    let hop = 1.6;
    let swap = 0;
    let pointer: { x: number; y: number } | undefined;
    let held:
      | { letter: Letter; x: number; y: number; moved: boolean; id: number; weight: Float32Array }
      | undefined;

    const layout = (fresh: boolean) => {
      const style = getComputedStyle(words);
      const area = box.getBoundingClientRect();
      const text = words.textContent ?? "";
      const node = words.firstChild;
      em = Number.parseFloat(style.fontSize);
      pad = Math.ceil(em * 0.75);
      const room = document.documentElement.clientWidth - area.right - 1;
      side = Math.max(0, Math.min(pad, Math.floor(room)));
      wide = Math.ceil(area.width) + side * 2;
      high = Math.ceil(area.height) + pad * 2;
      const scale = Math.min(2, devicePixelRatio || 1);
      canvas.width = wide * scale;
      canvas.height = high * scale;
      canvas.style.cssText = `position:absolute;left:${-side}px;top:${-pad}px;width:${wide}px;height:${high}px;max-width:none`;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(spots.size, wide, high);
      letters = [];
      count = 0;
      if (!node) return;

      const sheet = document.createElement("canvas");
      const pen = sheet.getContext("2d", { willReadFrequently: true });
      if (!pen) return;
      const font = `${style.fontStyle} ${style.fontWeight} ${em * scale}px ${style.fontFamily}`;
      const setUp = () => {
        pen.font = font;
        pen.textBaseline = "alphabetic";
        pen.fillStyle = "#fff";
      };
      setUp();
      const ascent = pen.measureText("x").fontBoundingBoxAscent;
      const edge = Math.ceil(em * 0.17 * scale);
      const range = document.createRange();
      let x = 0;
      let y = 0;
      let row = 0;
      let across = 0;
      const pieces = split(text).map((piece) => {
        range.setStart(node, piece.index);
        range.setEnd(node, piece.index + piece.text.length);
        const spot = range.getBoundingClientRect();
        const shown =
          style.textTransform === "uppercase"
            ? piece.text.toUpperCase()
            : style.textTransform === "lowercase"
              ? piece.text.toLowerCase()
              : piece.text;
        const size = pen.measureText(shown);
        const left = Math.ceil(size.actualBoundingBoxLeft) + edge;
        const top = Math.ceil(size.actualBoundingBoxAscent) + edge;
        const w = left + Math.ceil(size.actualBoundingBoxRight) + edge;
        const h = top + Math.ceil(size.actualBoundingBoxDescent) + edge;
        if (x + w > 2048 && x > 0) {
          x = 0;
          y += row;
          row = 0;
        }
        const tile = { x, y, w, h, left, top, shown, spot };
        x += w;
        row = Math.max(row, h);
        across = Math.max(across, x);
        return tile;
      });
      if (!pieces.length) return;
      sheet.width = Math.max(2, across);
      sheet.height = Math.max(2, y + row);
      setUp();
      for (const tile of pieces) pen.fillText(tile.shown, tile.x + tile.left, tile.y + tile.top);

      gl.activeTexture(gl.TEXTURE0);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      const less = 2;
      const w = Math.ceil(sheet.width / less);
      const h = Math.ceil(sheet.height / less);
      const data = pen.getImageData(0, 0, sheet.width, sheet.height).data;
      const solid = new Float32Array(w * h);
      for (let line = 0; line < h; line += 1) {
        for (let column = 0; column < w; column += 1) {
          solid[line * w + column] =
            (data[(line * less * sheet.width + column * less) * 4 + 3] ?? 0) / 255;
        }
      }
      const near = blur(solid, w, h, Math.max(1, Math.round((em * scale * 0.028) / less)));
      const far = blur(solid, w, h, Math.max(1, Math.round((em * scale * 0.045) / less)));
      const bytes = new Uint8Array(w * h * 4);
      for (let index = 0; index < w * h; index += 1) {
        bytes[index * 4] = (near[index] ?? 0) * 255;
        bytes[index * 4 + 1] = (far[index] ?? 0) * 255;
        bytes[index * 4 + 3] = 255;
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      const reach = em * 0.012 * scale;
      gl.uniform2f(spots.pixel, reach / sheet.width, reach / sheet.height);

      const paint = settings.current.colors.map((value) => {
        pen.clearRect(0, 0, 1, 1);
        pen.fillStyle = value;
        pen.fillRect(0, 0, 1, 1);
        return Array.from(pen.getImageData(0, 0, 1, 1).data, (part) => part / 255);
      });
      const parts = pieces.length > 200 ? 1 : 3;
      columns = curve(ACROSS, parts);
      lines = curve(DOWN, parts);
      const fine = columns.length * lines.length;
      mesh = new Float32Array(pieces.length * fine * 7);
      const order: number[] = [];
      letters = pieces.map((tile, index) => {
        const rest = new Float32Array(NODES * 2);
        const left = tile.spot.left - area.left + side - tile.left / scale;
        const base = tile.spot.top - area.top + pad + ascent / scale;
        const top = base - tile.top / scale;
        const [r = 1, g = 1, b = 1] = paint[index % Math.max(1, paint.length)] ?? [];
        for (let point = 0; point < NODES; point += 1) {
          const column = (point % ACROSS) / (ACROSS - 1);
          const line = Math.floor(point / ACROSS) / (DOWN - 1);
          rest[point * 2] = left + (column * tile.w) / scale;
          rest[point * 2 + 1] = top + (line * tile.h) / scale;
        }
        for (let point = 0; point < fine; point += 1) {
          const column = point % columns.length;
          const line = Math.floor(point / columns.length);
          const u = (tile.x + (column / (columns.length - 1)) * tile.w) / sheet.width;
          const v = (tile.y + (line / (lines.length - 1)) * tile.h) / sheet.height;
          const first = index * fine + point;
          mesh.set([0, 0, u, v, r, g, b], first * 7);
          if (column < columns.length - 1 && line < lines.length - 1) {
            const under = first + columns.length;
            order.push(first, first + 1, under, first + 1, under + 1, under);
          }
        }
        const floor = top + (tile.h - edge) / scale;
        const letter: Letter = {
          rest,
          at: rest.slice(),
          speed: new Float32Array(NODES * 2),
          floor,
          middle: { x: left + tile.w / scale / 2, y: top + tile.h / scale / 2 },
          high: (tile.h - edge * 2) / scale,
          start: fresh ? time + 0.05 + index * 0.055 : 0,
          jump: 0,
          power: 0,
        };
        if (fresh) {
          for (let point = 0; point < NODES; point += 1) {
            letter.at[point * 2 + 1] = floor + ((rest[point * 2 + 1] ?? 0) - floor) * 0.03;
          }
        }
        return letter;
      });
      count = order.length;
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
    };

    const push = (letter: Letter, power: number) => {
      for (let point = 0; point < NODES; point += 1) {
        const up = Math.max(0, letter.floor - (letter.rest[point * 2 + 1] ?? 0)) / letter.high;
        letter.speed[point * 2 + 1] =
          (letter.speed[point * 2 + 1] ?? 0) - em * power * (0.75 + up * 0.5);
      }
    };

    const wave = (x: number, y: number, power: number) => {
      for (const letter of letters) {
        const far = Math.hypot(letter.middle.x - x, letter.middle.y - y) / em;
        letter.jump = time + 0.02 + far * 0.075;
        letter.power = power * Math.max(0.45, 1 - far * 0.09);
      }
    };

    const step = (letter: Letter, index: number, passed: number) => {
      const { idle, softness, reach } = settings.current;
      const { rest, at, speed, floor } = letter;
      const down = swap > 0 || time < letter.start;
      const tall = down ? 0.03 : 1;
      if (letter.jump && time >= letter.jump) {
        letter.jump = 0;
        push(letter, letter.power);
      }
      let x = 0;
      let y = 0;
      let vx = 0;
      let vy = 0;
      for (let point = 0; point < NODES; point += 1) {
        x += at[point * 2] ?? 0;
        y += at[point * 2 + 1] ?? 0;
        vx += speed[point * 2] ?? 0;
        vy += speed[point * 2 + 1] ?? 0;
      }
      x /= NODES;
      y /= NODES;
      vx /= NODES;
      vy /= NODES;
      const homeX = letter.middle.x;
      const homeY = floor + (letter.middle.y - floor) * tall;
      let along = 0;
      let round = 0;
      for (let point = 0; point < NODES; point += 1) {
        const qx = (rest[point * 2] ?? 0) - homeX;
        const qy = floor + ((rest[point * 2 + 1] ?? 0) - floor) * tall - homeY;
        const px = (at[point * 2] ?? 0) - x;
        const py = (at[point * 2 + 1] ?? 0) - y;
        along += qx * px + qy * py;
        round += qx * py - qy * px;
      }
      const angle = Math.max(-0.7, Math.min(0.7, Math.atan2(round, along))) * 0.8;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const beat = time * 2.1 - index * 0.75;
      const lean = Math.sin(beat) * 0.075 * idle;
      const puff = 1 + Math.sin(beat * 1.31 + 1) * 0.035 * idle;
      const firm = 520 - 400 * softness;
      const damp = 7.5 - 4.5 * softness;
      const pullX = (homeX - x) * 95 - vx * 5;
      const pullY = (homeY - y) * 95 - vy * 4.2;
      const grabbed = held?.letter === letter ? held : undefined;

      for (let point = 0; point < NODES; point += 1) {
        const i = point * 2;
        const px = at[i] ?? 0;
        const py = at[i + 1] ?? 0;
        const restY = floor + ((rest[i + 1] ?? 0) - floor) * tall;
        const qx = ((rest[i] ?? 0) - homeX) / puff + (floor - restY) * lean;
        const qy = (restY - floor) * puff + floor - homeY;
        const goalX = x + qx * cos - qy * sin;
        const goalY = y + qx * sin + qy * cos;
        let ax = (goalX - px) * firm - ((speed[i] ?? 0) - vx) * damp + pullX;
        let ay = (goalY - py) * firm - ((speed[i + 1] ?? 0) - vy) * damp + pullY;
        if (pointer && !held && !down) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const far = Math.hypot(dx, dy) || 1;
          if (far < reach) {
            const force = (1 - far / reach) ** 1.5 * em * 80;
            ax += (dx / far) * force;
            ay += (dy / far) * force;
          }
        }
        if (grabbed && pointer) {
          const weight = grabbed.weight[point] ?? 0;
          ax += (pointer.x + (rest[i] ?? 0) - grabbed.x - px) * 1500 * weight;
          ay += (pointer.y + (rest[i + 1] ?? 0) - grabbed.y - py) * 1500 * weight;
          ax -= (speed[i] ?? 0) * 18 * weight;
          ay -= (speed[i + 1] ?? 0) * 18 * weight;
        }
        const sx = (speed[i] ?? 0) + ax * passed;
        let sy = (speed[i + 1] ?? 0) + ay * passed;
        let ny = py + sy * passed;
        const lowest = Math.max(floor, rest[i + 1] ?? 0) + em * 0.015;
        if (ny > lowest && !grabbed) {
          ny = lowest;
          sy = -Math.abs(sy) * 0.12;
        }
        speed[i] = sx;
        speed[i + 1] = sy;
        at[i] = Math.max(1, Math.min(wide - 1, px + sx * passed));
        at[i + 1] = Math.max(1, Math.min(high - 1, ny));
      }
    };

    const show = () => {
      let spot = 0;
      for (const { at } of letters) {
        for (const line of lines) {
          for (const column of columns) {
            let x = 0;
            let y = 0;
            for (const down of line) {
              for (const across of column) {
                const weight = down.weight * across.weight;
                const point = (down.point * ACROSS + across.point) * 2;
                x += (at[point] ?? 0) * weight;
                y += (at[point + 1] ?? 0) * weight;
              }
            }
            mesh[spot] = x;
            mesh[spot + 1] = y;
            spot += 7;
          }
        }
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!count) return;
      gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.DYNAMIC_DRAW);
      gl.uniform2f(spots.light, -0.42 + Math.sin(time * 0.5) * 0.22, -0.72);
      gl.uniform1f(spots.shadow, 1);
      gl.uniform1f(spots.strong, 0.42);
      gl.uniform2f(spots.slide, em * 0.025, em * 0.075);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      gl.uniform1f(spots.shadow, 0);
      gl.uniform2f(spots.slide, 0, 0);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    };

    const draw = (now: number) => {
      const passed = Math.min(0.034, Math.max(0, (now - before) / 1000));
      before = now;
      const { idle } = settings.current;
      if (swap > 0) {
        swap -= passed;
        if (swap <= 0) {
          swap = 0;
          layout(true);
        }
      }
      hop -= passed * idle;
      if (hop <= 0 && letters.length) {
        hop = 0.35 + Math.random() * 0.75;
        const letter = letters[Math.floor(Math.random() * letters.length)];
        if (letter && letter !== held?.letter && !letter.jump) {
          letter.jump = time;
          letter.power = 3.4 + Math.random() * 2.2;
        }
      }
      for (let part = 0; part < 4; part += 1) {
        time += passed / 4;
        letters.forEach((letter, index) => {
          step(letter, index, passed / 4);
        });
      }
      show();
      const busy =
        idle > 0 ||
        pointer ||
        held ||
        swap ||
        letters.some(
          (letter) =>
            letter.jump ||
            time < letter.start + 0.2 ||
            letter.speed.some((value) => Math.abs(value) > 0.4),
        );
      frame = visible && busy ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (frame || !visible) return;
      before = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const find = (event: PointerEvent | MouseEvent) => {
      const area = box.getBoundingClientRect();
      return { x: event.clientX - area.left + side, y: event.clientY - area.top + pad };
    };
    const move = (event: PointerEvent) => {
      if (held) {
        if (event.pointerId !== held.id) return;
        const now = find(event);
        const dx = now.x - held.x;
        const dy = now.y - held.y;
        const far = Math.hypot(dx, dy);
        if (far > 5) held.moved = true;
        const most = em * 0.7;
        const less = far > 0 ? (most * (1 - Math.exp(-far / most))) / far : 0;
        pointer = { x: held.x + dx * less, y: held.y + dy * less };
        start();
        return;
      }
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
    const grab = (event: PointerEvent) => {
      if (event.button) return;
      const spot = find(event);
      const letter = letters.find(({ rest, floor, high }) => {
        const left = rest[0] ?? 0;
        const right = rest[(ACROSS - 1) * 2] ?? 0;
        return (
          spot.x > left + em * 0.1 &&
          spot.x < right - em * 0.1 &&
          spot.y < floor + em * 0.1 &&
          spot.y > floor - high - em * 0.1
        );
      });
      if (!letter) return;
      const weight = new Float32Array(NODES);
      for (let point = 0; point < NODES; point += 1) {
        const far = Math.hypot(
          (letter.rest[point * 2] ?? 0) - spot.x,
          (letter.rest[point * 2 + 1] ?? 0) - spot.y,
        );
        weight[point] = Math.exp(-((far / (em * 0.24)) ** 2));
      }
      held = { letter, ...spot, moved: false, id: event.pointerId, weight };
      pointer = spot;
      start();
    };
    let pulled = false;
    const release = (event: PointerEvent) => {
      if (!held || event.pointerId !== held.id) return;
      pulled = held.moved;
      held = undefined;
      pointer = undefined;
      start();
    };
    const steady = (event: MouseEvent) => {
      if (event.detail < 2 && !event.shiftKey) event.preventDefault();
    };
    const leave = () => {
      if (!held) pointer = undefined;
    };
    const click = (event: MouseEvent) => {
      if (pulled) {
        pulled = false;
        if (host !== box) event.preventDefault();
        return;
      }
      const spot = event.detail ? find(event) : { x: 0, y: high / 2 };
      wave(spot.x, spot.y, 7);
      start();
    };
    const focus = () => {
      wave(0, high / 2, 4.5);
      start();
    };

    const host = box.closest<HTMLElement>("a, button") ?? box;
    let seen = "";
    const sizes = new ResizeObserver(() => {
      const now = `${box.clientWidth} ${box.clientHeight} ${innerWidth}`;
      if (now === seen || swap) return;
      seen = now;
      layout(false);
      show();
      start();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      start();
    });
    change.current = () => {
      held = undefined;
      swap = 0.2;
      start();
    };
    const lost = () => setReady(false);
    let gone = false;

    layout(true);
    seen = `${box.clientWidth} ${box.clientHeight} ${innerWidth}`;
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
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", release);
    document.documentElement.addEventListener("pointerleave", leave);
    box.addEventListener("pointerdown", grab);
    box.addEventListener("mousedown", steady);
    host.addEventListener("click", click);
    host.addEventListener("focus", focus);
    canvas.addEventListener("webglcontextlost", lost);

    return () => {
      gone = true;
      visible = false;
      cancelAnimationFrame(frame);
      change.current = undefined;
      sizes.disconnect();
      sight.disconnect();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointercancel", release);
      document.documentElement.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointerdown", grab);
      box.removeEventListener("mousedown", steady);
      host.removeEventListener("click", click);
      host.removeEventListener("focus", focus);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      setReady(false);
    };
  }, [still]);

  const first = React.useRef(true);
  const paint = colors.join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: it runs when the words or colors change
  React.useLayoutEffect(() => {
    if (first.current) first.current = false;
    else change.current?.();
  }, [children, paint]);

  return (
    <Tag
      ref={root as React.RefObject<never>}
      className={cn(
        "relative cursor-grab touch-pan-y active:cursor-grabbing",
        Tag === "span" && "inline-block",
        className,
      )}
      {...props}
    >
      <span
        data-words=""
        style={ready ? ({ WebkitTextFillColor: "transparent" } as React.CSSProperties) : undefined}
      >
        {children}
      </span>
      <span ref={plate} aria-hidden className="pointer-events-none" />
    </Tag>
  );
}
