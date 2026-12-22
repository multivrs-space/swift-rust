"use client";

import * as React from "react";
import { drawWords } from "@/components/ui/draw-words";
import { cn } from "@/lib/utils";

const VERTEX = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";

const FRAGMENT = `
precision highp float;
uniform sampler2D word, wiped, sharp, soft;
uniform vec2 size, breath;
uniform float time, scale, written, gust, bloom, own;
uniform vec3 fog;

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

vec3 city(vec2 p, vec2 box, float blur) {
  vec2 uv = p / box;
  vec3 color = mix(vec3(0.015, 0.025, 0.07), vec3(0.10, 0.06, 0.12), uv.y);
  float unit = box.y / 300.0;
  for (int i = 0; i < 24; i++) {
    float n = float(i);
    float a = hash(vec2(n, 1.0)), b = hash(vec2(n, 2.0)), c = hash(vec2(n, 3.0));
    bool car = i < 9;
    float x = car
      ? fract(a + time * (0.012 + b * 0.02) * (c > 0.5 ? 1.0 : -1.0)) * 1.2 - 0.1
      : (n - 9.0 + a) / 15.0;
    float y = car ? 0.80 + b * 0.10 : 0.12 + b * 0.60;
    float radius = (car ? 9.0 : 7.0 + c * 13.0) * unit;
    float soft = 1.5 + blur * radius * 1.6;
    float light = smoothstep(radius + soft, radius - soft, distance(p, vec2(x, y) * box));
    vec3 tint = car
      ? (c > 0.5 ? vec3(1.0, 0.16, 0.12) : vec3(1.0, 0.92, 0.75))
      : (c < 0.5 ? vec3(1.0, 0.62, 0.22) : (c < 0.75 ? vec3(0.20, 0.75, 0.80) : vec3(0.95, 0.30, 0.45)));
    float glow = 0.75 + 0.25 * sin(time * (0.4 + a) + n * 4.0);
    color += tint * light * glow * (car ? 0.75 : 0.55);
  }
  return color;
}

vec3 photo(vec2 uv, float blur) {
  vec3 near = texture2D(sharp, uv).rgb * 0.42;
  vec3 far = vec3(0.0);
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) far += texture2D(soft, uv + vec2(x, y) * vec2(0.022, 0.035)).rgb;
  }
  return mix(near, far / 9.0, smoothstep(0.0, 0.7, blur));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / scale;
  vec2 box = size / scale;
  vec2 shake = vec2(noise(p * 0.07), noise(p * 0.07 + 40.0)) - 0.5;
  vec4 mark = texture2D(word, (p + shake * 2.6) / box);
  float order = mark.r / max(mark.a, 0.01);
  float wrote = smoothstep(order, order + 0.035, written * 1.05);
  float kept = smoothstep(gust - 50.0, gust + 30.0, distance(p, breath));
  float letters = smoothstep(0.15, 0.85, mark.a) * wrote * kept;
  float clean = smoothstep(0.04, 0.6, texture2D(wiped, (p + shake * 3.0) / box).r);
  float clear = max(letters * 0.96, clean);

  float cloud = noise(p * 0.011 + vec2(time * 0.05, time * -0.03));
  cloud = cloud * 0.65 + noise(p * 0.03 - time * 0.04) * 0.35;
  float puff = bloom * smoothstep(gust + 40.0, gust * 0.25, distance(p, breath));
  float thick = min(0.97, 0.66 + cloud * 0.26 + puff * 0.2);
  float veil = (1.0 - clear) * thick;

  vec2 turned = mat2(0.83, 0.56, -0.56, 0.83) * p / 3.7;
  vec2 cell = floor(turned);
  vec2 seat = cell + 0.15 + 0.7 * vec2(hash(cell), hash(cell + 9.0));
  float bead = smoothstep(0.42, 0.1, distance(turned, seat)) * hash(cell + 21.0);
  float rim = clear * (1.0 - clear) * 4.0;
  vec3 mist = fog * (0.88 + cloud * 0.16) + (bead * 0.055 - rim * 0.10) * (1.0 - clean * 0.5);

  vec3 behind = own > 0.5 ? city(p, box, 0.12 + veil * 1.1) : photo(p / box, veil);
  gl_FragColor = vec4(mix(behind, mist, veil * 0.80), 1.0);
}`;

const BREATH = 1.5;

interface Drop {
  x: number;
  y: number;
  size: number;
  /** The size at which it gets too heavy and starts to run. */
  limit: number;
  speed: number;
  lean: number;
  bead: boolean;
}

function drawDrop(pen: CanvasRenderingContext2D, { x, y, size, speed, bead }: Drop) {
  const long = size * (1 + Math.min(0.7, speed / 260));
  const shine = pen.createLinearGradient(0, y - long, 0, y + size);
  shine.addColorStop(0, "rgb(8 12 24 / 0.75)");
  shine.addColorStop(0.55, "rgb(70 84 110 / 0.45)");
  shine.addColorStop(1, "rgb(235 242 255 / 0.85)");
  pen.beginPath();
  pen.moveTo(x, y - long);
  pen.bezierCurveTo(x + size * 0.7, y - size * 0.6, x + size, y - size * 0.1, x + size, y);
  pen.arc(x, y, size, 0, Math.PI);
  pen.bezierCurveTo(x - size, y - size * 0.1, x - size * 0.7, y - size * 0.6, x, y - long);
  pen.fillStyle = shine;
  pen.fill();
  if (bead) return;
  pen.beginPath();
  pen.arc(x - size * 0.32, y - size * 0.3, size * 0.2, 0, Math.PI * 2);
  pen.fillStyle = "rgb(255 255 255 / 0.9)";
  pen.fill();
}

export interface FoggyWindowProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The words to write on the glass, one after another. */
  words: string[];
  /** The tag around the words. */
  as?: "p" | "h1" | "h2" | "h3";
  /** The address of a photo to show behind the window. Without it there are city lights at night. */
  view?: string;
  /** Seconds until the next words. With 0 they only change when someone presses the glass. */
  every?: number;
  /** How many drops run down, from 0 to 1. */
  drops?: number;
  /** How wide the pointer wipes, in pixels. */
  wipe?: number;
}

/** A steamed-up window with words written on it by hand. The pointer wipes the glass, and a press breathes on it. */
export function FoggyWindow({
  words,
  as: Tag = "p",
  view,
  every = 5,
  drops = 0.6,
  wipe = 44,
  className,
  onClick,
  ...props
}: FoggyWindowProps) {
  const root = React.useRef<HTMLElement>(null);
  const glass = React.useRef<HTMLCanvasElement>(null);
  const water = React.useRef<HTMLCanvasElement>(null);
  const breathe = React.useRef<((x: number, y: number) => void) | undefined>(undefined);
  const settings = React.useRef({ every, drops, wipe });
  settings.current = { every, drops, wipe };
  const [ready, setReady] = React.useState(false);
  const list = words.join("\n");

  // biome-ignore lint/correctness/useExhaustiveDependencies: new words start the window again
  React.useEffect(() => {
    const box = root.current;
    const canvas = glass.current;
    const pen = water.current?.getContext("2d");
    const spans = Array.from(box?.querySelectorAll<HTMLElement>("[data-words]") ?? []);
    const gl = canvas?.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    if (!box || !canvas || !pen || !gl || !spans.length) return;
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
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const spots = {
      size: at("size"),
      breath: at("breath"),
      time: at("time"),
      scale: at("scale"),
      written: at("written"),
      gust: at("gust"),
      bloom: at("bloom"),
      fog: at("fog"),
    };
    for (const [index, name] of ["word", "wiped", "sharp", "soft"].entries()) {
      gl.activeTexture(gl.TEXTURE0 + index);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(at(name), index);
    }
    const own = at("own");
    gl.uniform1f(own, 1);
    const photo = view ? new Image() : undefined;

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const cell = 2.5;
    let wide = 1;
    let high = 1;
    let scale = 1;
    let columns = 1;
    let rows = 1;
    let clean = new Float32Array(1);
    let bytes = new Uint8Array(1);
    let edges: { x: number; y: number; order: number }[] = [];
    let rain: Drop[] = [];
    let turn = 0;
    let written = 0;
    let pace = 1;
    let hold = settings.current.every;
    let breath: { x: number; y: number; age: number; full: number } | undefined;
    let finger: { x: number; y: number } | undefined;
    let inside = false;
    let due = 0.5;
    let time = Math.random() * 100;
    let before = 0;
    let frame = 0;
    let visible = false;

    const stamp = (x: number, y: number, radius: number, power: number) => {
      const left = Math.max(0, Math.floor((x - radius) / cell));
      const right = Math.min(columns - 1, Math.ceil((x + radius) / cell));
      const top = Math.max(0, Math.floor((y - radius) / cell));
      const bottom = Math.min(rows - 1, Math.ceil((y + radius) / cell));
      for (let row = top; row <= bottom; row += 1) {
        for (let column = left; column <= right; column += 1) {
          const far = Math.hypot((column + 0.5) * cell - x, (row + 0.5) * cell - y) / radius;
          const value = Math.min(1, (1 - far) * 2.2) * power;
          const index = row * columns + column;
          if (value > (clean[index] ?? 0)) clean[index] = value;
        }
      }
    };

    /** Draws the words with, in red, the order in which the finger gets to each part. */
    const write = () => {
      const span = spans[turn % spans.length];
      if (!span?.firstChild) return;
      const mark = drawWords(span, 0, scale);
      const ink = mark.getContext("2d", { willReadFrequently: true });
      if (!ink) return;
      const area = box.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(span);
      const lines: { left: number; right: number; top: number; bottom: number }[] = [];
      for (const place of range.getClientRects()) {
        const last = lines[lines.length - 1];
        if (last && Math.abs(last.top - place.top) < place.height / 2) {
          last.left = Math.min(last.left, place.left);
          last.right = Math.max(last.right, place.right);
        } else if (place.width) {
          const { left, right, top, bottom } = place;
          lines.push({ left, right, top, bottom });
        }
      }
      const total = lines.reduce((sum, line) => sum + line.right - line.left, 0) || 1;
      const middles = lines.map((line) => (line.top + line.bottom) / 2 - area.top);
      ink.globalCompositeOperation = "source-atop";
      let done = 0;
      lines.forEach((line, index) => {
        const from = index ? ((middles[index - 1] ?? 0) + (middles[index] ?? 0)) / 2 : 0;
        const to =
          index < lines.length - 1 ? ((middles[index] ?? 0) + (middles[index + 1] ?? 0)) / 2 : high;
        const long = line.right - line.left;
        const slope = ink.createLinearGradient(
          line.left - area.left,
          to,
          line.right - area.left,
          to - (to - from) * 0.15,
        );
        slope.addColorStop(0, `rgb(${Math.round((done / total) * 255)} 0 0)`);
        done += long;
        slope.addColorStop(1, `rgb(${Math.round((done / total) * 255)} 0 0)`);
        ink.fillStyle = slope;
        ink.fillRect(0, from, wide, to - from);
      });
      pace = 1 / Math.min(3.2, 0.7 + total / 420);
      gl.activeTexture(gl.TEXTURE0);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mark);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

      edges = [];
      const { data } = ink.getImageData(0, 0, mark.width, mark.height);
      const step = Math.max(2, Math.round(3 * scale));
      for (let x = 0; x < mark.width; x += step) {
        for (let y = 0; y < mark.height - step; y += step) {
          const here = (y * mark.width + x) * 4;
          const below = ((y + step) * mark.width + x) * 4;
          if ((data[here + 3] ?? 0) > 128 && (data[below + 3] ?? 0) < 128) {
            edges.push({ x: x / scale, y: y / scale, order: (data[here] ?? 0) / 255 });
          }
        }
      }
    };

    /** Fits the photo to the window, once sharp and once tiny, which the shader smooths into a blur. */
    const hang = () => {
      if (!photo?.naturalWidth) return;
      const size = Math.max(wide / photo.naturalWidth, high / photo.naturalHeight);
      let from: HTMLCanvasElement | HTMLImageElement = photo;
      for (const [index, part] of [scale, scale / 4, scale / 16].entries()) {
        const copy = document.createElement("canvas");
        copy.width = Math.max(2, Math.round(wide * part));
        copy.height = Math.max(2, Math.round(high * part));
        const brush = copy.getContext("2d");
        if (!brush) return;
        if (index) brush.drawImage(from, 0, 0, copy.width, copy.height);
        else {
          const across = photo.naturalWidth * size * part;
          const down = photo.naturalHeight * size * part;
          brush.drawImage(photo, (copy.width - across) / 2, (copy.height - down) / 2, across, down);
        }
        from = copy;
        if (index === 1) continue;
        gl.activeTexture(index ? gl.TEXTURE3 : gl.TEXTURE2);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, copy);
      }
      gl.uniform1f(own, 0);
    };

    const layout = () => {
      wide = Math.max(1, box.clientWidth);
      high = Math.max(1, box.clientHeight);
      scale = Math.min(1.5, devicePixelRatio || 1, 2200 / wide);
      canvas.width = Math.ceil(wide * scale);
      canvas.height = Math.ceil(high * scale);
      const sharp = Math.min(2, devicePixelRatio || 1);
      pen.canvas.width = Math.ceil(wide * sharp);
      pen.canvas.height = Math.ceil(high * sharp);
      pen.setTransform(sharp, 0, 0, sharp, 0, 0);
      columns = Math.ceil(wide / cell);
      rows = Math.ceil(high / cell);
      clean = new Float32Array(columns * rows);
      bytes = new Uint8Array(columns * rows);
      rain = [];
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(spots.size, canvas.width, canvas.height);
      gl.uniform1f(spots.scale, scale);
      pen.fillStyle = getComputedStyle(box).getPropertyValue("--fog").trim() || "#ccd6e2";
      pen.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0] = pen.getImageData(0, 0, 1, 1).data;
      pen.clearRect(0, 0, wide, high);
      gl.uniform3f(spots.fog, r / 255, g / 255, b / 255);
      write();
      hang();
    };

    const spawn = () => {
      const place = edges[Math.floor(Math.random() * edges.length)];
      const fromWord = place && place.order < written - 0.05 && !breath && Math.random() < 0.8;
      rain.push({
        x: fromWord ? place.x : Math.random() * wide,
        y: fromWord ? place.y : Math.random() * high * 0.5,
        size: 0.8,
        limit: 3 + Math.random() * 2.4,
        speed: 0,
        lean: Math.random() * 6,
        bead: false,
      });
    };

    const flow = (passed: number) => {
      due -= passed * settings.current.drops;
      if (due <= 0) {
        due = 0.25 + Math.random() * 0.8;
        if (rain.filter(({ bead }) => !bead).length < 5 + wide / 70) spawn();
      }
      const beads: Drop[] = [];
      for (const drop of rain) {
        if (drop.bead) {
          drop.size -= passed * 0.22;
          continue;
        }
        if (drop.size < drop.limit && !drop.speed) {
          drop.size += passed * (0.7 + drop.limit * 0.2);
          continue;
        }
        const wanted = 26 + 95 * Math.max(0, Math.sin(time * 1.3 + drop.lean)) ** 2;
        drop.speed += (wanted - drop.speed) * Math.min(1, passed * 4);
        const fall = drop.speed * passed;
        drop.y += fall;
        drop.x += Math.sin(drop.y * 0.045 + drop.lean) * fall * 0.16;
        drop.size -= fall * 0.0042;
        stamp(drop.x, drop.y - drop.size * 0.5, drop.size * 0.95 + 1.2, 0.5);
        if (Math.random() < fall * 0.035 && rain.length + beads.length < 160) {
          beads.push({
            ...drop,
            x: drop.x + (Math.random() - 0.5) * 2,
            y: drop.y - drop.size * 2.2,
            size: 0.7 + Math.random() * 0.9,
            speed: 0,
            bead: true,
          });
        }
      }
      for (const drop of rain) {
        if (drop.bead || !drop.speed) continue;
        for (const other of rain) {
          if (other === drop || other.speed > drop.speed || !other.size) continue;
          if (Math.hypot(other.x - drop.x, other.y - drop.y) > drop.size + other.size) continue;
          drop.size = Math.min(7, Math.hypot(drop.size, other.size * 0.7));
          other.size = 0;
        }
      }
      rain = rain.filter(({ size, y }) => size > 0.6 && y < high + 12).concat(beads);
    };

    const show = () => {
      gl.uniform1f(spots.time, time);
      gl.uniform1f(spots.written, written);
      const part = breath ? Math.min(1, breath.age / BREATH) : 0;
      gl.uniform1f(spots.gust, breath ? (1 - (1 - part) ** 2) * (breath.full + 60) : -100);
      gl.uniform1f(spots.bloom, breath ? Math.sin(Math.PI * part ** 0.6) : 0);
      gl.uniform2f(spots.breath, breath?.x ?? 0, breath?.y ?? 0);
      for (let index = 0; index < bytes.length; index += 1) {
        bytes[index] = (clean[index] ?? 0) * 255;
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.LUMINANCE,
        columns,
        rows,
        0,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        bytes,
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      pen.clearRect(0, 0, wide, high);
      for (const drop of rain) drawDrop(pen, drop);
    };

    const draw = (now: number) => {
      const passed = Math.min(0.05, Math.max(0, (now - before) / 1000));
      before = now;
      time += passed;
      const { every } = settings.current;
      if (breath) {
        breath.age += passed;
        const reach = (1 - (1 - Math.min(1, breath.age / BREATH)) ** 2) * (breath.full + 60);
        for (let index = 0; index < clean.length; index += 1) {
          if (!clean[index]) continue;
          const x = (index % columns) * cell - breath.x;
          const y = Math.floor(index / columns) * cell - breath.y;
          if (Math.hypot(x, y) < reach)
            clean[index] = Math.max(0, (clean[index] ?? 0) - passed * 3);
        }
        if (breath.age >= BREATH) {
          breath = undefined;
          turn += 1;
          written = 0;
          hold = every;
          write();
        }
      } else if (written < 1) {
        written = Math.min(1, written + passed * pace);
      } else if (every > 0 && !inside && spans.length > 1) {
        hold -= passed;
        if (hold <= 0) blow(wide * (0.3 + Math.random() * 0.4), high * 0.6);
      }
      for (let index = 0; index < clean.length; index += 1) {
        const value = clean[index] ?? 0;
        if (value) clean[index] = Math.max(0, value - passed * 0.17);
      }
      flow(passed);
      show();
      frame = visible ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (frame || !visible || calm.matches) return;
      before = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const rest = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      written = 1;
      breath = undefined;
      rain = [];
      clean.fill(0);
      show();
    };

    const blow = (x: number, y: number) => {
      if (calm.matches) {
        turn += 1;
        write();
        rest();
        return;
      }
      if (breath) return;
      const full = Math.hypot(Math.max(x, wide - x), Math.max(y, high - y));
      breath = { x, y, age: 0, full };
      finger = undefined;
      start();
    };

    const rub = (event: PointerEvent) => {
      if (calm.matches) return;
      const area = box.getBoundingClientRect();
      const x = event.clientX - area.left;
      const y = event.clientY - area.top;
      const from = finger ?? { x, y };
      const far = Math.hypot(x - from.x, y - from.y);
      const radius = settings.current.wipe / 2;
      const steps = Math.min(80, Math.max(1, Math.ceil(far / (radius / 3))));
      for (let step = 1; step <= steps; step += 1) {
        const part = step / steps;
        stamp(from.x + (x - from.x) * part, from.y + (y - from.y) * part, radius, 1);
      }
      if (far > 8 && Math.random() < 0.12) {
        rain.push({
          x,
          y: y + radius * 0.7,
          size: 1.5,
          limit: 3.5 + Math.random() * 2,
          speed: 0,
          lean: Math.random() * 6,
          bead: false,
        });
      }
      finger = { x, y };
      inside = event.pointerType !== "touch";
      start();
    };
    const leave = () => {
      finger = undefined;
      inside = false;
    };

    const again = () => {
      layout();
      if (calm.matches) rest();
      else {
        show();
        start();
      }
    };
    breathe.current = blow;
    layout();
    if (calm.matches) rest();
    else show();
    setReady(true);
    const sizes = new ResizeObserver(() => {
      if (box.clientWidth !== wide || box.clientHeight !== high) again();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      start();
    });
    const lost = () => setReady(false);
    let gone = false;
    document.fonts?.ready.then(() => {
      if (!gone) again();
    });
    if (photo && view) {
      photo.crossOrigin = "anonymous";
      photo.onload = () => {
        if (gone) return;
        hang();
        if (!frame) show();
      };
      photo.src = view;
    }
    sizes.observe(box);
    sight.observe(box);
    calm.addEventListener("change", again);
    box.addEventListener("pointermove", rub);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("pointercancel", leave);
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true;
      visible = false;
      cancelAnimationFrame(frame);
      breathe.current = undefined;
      sizes.disconnect();
      sight.disconnect();
      calm.removeEventListener("change", again);
      box.removeEventListener("pointermove", rub);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("webglcontextlost", lost);
      gl.deleteProgram(program);
      setReady(false);
    };
  }, [list, view]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a press only skips ahead; screen readers get all the words as text
    // biome-ignore lint/a11y/useKeyWithClickEvents: see above
    <section
      ref={root}
      className={cn(
        "relative grid w-full cursor-pointer touch-pan-y select-none overflow-hidden rounded-2xl bg-slate-950 text-6xl leading-tight font-bold text-white",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        const area = event.currentTarget.getBoundingClientRect();
        breathe.current?.(event.clientX - area.left, event.clientY - area.top);
      }}
      {...props}
    >
      <Tag className="sr-only">{words.join(" ")}</Tag>
      <canvas ref={glass} aria-hidden className="absolute inset-0 size-full" />
      <canvas ref={water} aria-hidden className="absolute inset-0 size-full" />
      {words.map((word, index) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: words keep their order
          key={index}
          aria-hidden
          data-words=""
          className={cn(
            "col-start-1 row-start-1 m-[0.6em] self-center text-center text-balance",
            (ready || index > 0) && "invisible",
          )}
        >
          {word}
        </span>
      ))}
    </section>
  );
}
