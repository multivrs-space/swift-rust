"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const VERTEX = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";

const FRAGMENT = `
precision highp float;
uniform sampler2D now, next;
uniform vec2 size, pointer;
uniform float time, em, grid, reach, idle, heat, burst, roll;
uniform vec3 ink, left, right;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float words(vec2 p) {
  p.y += roll * size.y;
  vec2 uv = p / size;
  if (uv.x < 0.0 || uv.x > 1.0) return 0.0;
  if (uv.y < 1.0) return uv.y < 0.0 ? 0.0 : texture2D(now, uv).a;
  return texture2D(next, vec2(uv.x, uv.y - 1.0)).a;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  float tick = floor(time * 22.0);
  float slow = floor(time * 9.0);

  float travel = size.y + em * 1.2;
  float line = travel - mod(time * em * 0.55, travel) - em * 0.6;
  float band = exp(-pow((p.y - line) / (em * 0.13), 2.0)) * idle;

  float fault = step(0.62, hash(vec2(slow, 3.0))) * idle;
  float spot = hash(vec2(floor(time * 1.7), 5.0)) * size.x;
  fault *= smoothstep(em * 1.6, 0.0, abs(p.x - spot));

  vec2 away = (p - pointer) / vec2(reach, reach * 0.75);
  float near = smoothstep(1.0, 0.0, length(away)) * heat;
  float bad = clamp(near + burst + fault * 0.3 + band * 0.55, 0.0, 1.5);

  float slab = floor(p.y / (em * 0.115) + hash(vec2(tick, 1.0)) * 4.0);
  float torn = step(0.58, hash(vec2(slab, tick)));
  float tear = (hash(vec2(slab + 40.0, tick)) * 2.0 - 1.0) * torn;
  float row = floor(p.y / grid);
  float shiver = hash(vec2(row, tick)) * 2.0 - 1.0;

  float shift = sin(p.y / em * 5.0 + time * 2.6) * 0.014 * idle;
  shift += sin(p.y / em * 21.0 - time * 9.0) * 0.022 * (near + burst);
  shift += band * (0.16 + shiver * 0.05);
  shift += tear * (near + burst + fault * 0.35) * 0.42;
  shift += shiver * (near + burst) * 0.03;
  vec2 q = vec2(p.x - shift * em, p.y);

  float split = (0.010 * idle + bad * (0.035 + 0.05 * hash(vec2(tick, 9.0)))) * em;
  float mid = words(q);
  float a = words(q + vec2(split, 0.0));
  float b = words(q - vec2(split * 1.1, 0.0));
  float echo = words(q - vec2(em * 0.30, 0.0)) * 0.22 * min(1.0, near + burst + band);

  float scan = 1.0 - 0.45 * min(bad, 1.0) * step(0.5, fract(p.y / (grid * 3.0)));
  vec2 grain = floor(p / (grid * vec2(2.2, 1.0)));
  float noise = hash(grain + tick * 17.0);
  mid *= scan * (1.0 - step(1.0 - 0.16 * min(bad, 1.0), noise));

  float edgeA = max(0.0, a - mid);
  float edgeB = max(0.0, b - mid);
  float edge = max(edgeA, edgeB);
  vec3 tint = (left * edgeA + right * edgeB) / max(0.001, edgeA + edgeB);
  float alpha = max(max(mid, edge * 0.9), echo);
  vec3 color = mix(tint, ink, clamp((mid + echo) / max(0.001, alpha), 0.0, 1.0));

  float close = max(words(q + vec2(em * 0.12, em * 0.1)), words(q - vec2(em * 0.12, em * 0.1)));
  float snow = step(1.0 - 0.10 * min(bad, 1.0), hash(grain * 1.7 + tick * 5.0)) * (0.25 + close * 0.75);
  snow *= smoothstep(0.0, em * 0.4, p.x) * smoothstep(0.0, em * 0.4, size.x - p.x);
  color = mix(color, ink, snow);
  alpha = max(alpha, snow * 0.8);
  float rim = smoothstep(0.0, em * 0.4, p.y) * smoothstep(0.0, em * 0.4, size.y - p.y);
  alpha *= mix(1.0, rim, step(0.0001, roll));
  gl_FragColor = vec4(color * alpha, alpha);
}`;

const ROLL = 0.75;

type Color = [number, number, number];

/** Turns any CSS color into numbers from 0 to 1. */
function readColor(pen: CanvasRenderingContext2D, value: string): Color {
  pen.clearRect(0, 0, 1, 1);
  pen.fillStyle = value;
  pen.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = pen.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

/** Draws the words on a canvas, each one where the browser has put it. */
function drawWords(words: HTMLElement, pad: number, scale: number) {
  const box = words.parentElement?.getBoundingClientRect() ?? words.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil((box.width + pad * 2) * scale));
  canvas.height = Math.max(1, Math.ceil((box.height + pad * 2) * scale));
  const pen = canvas.getContext("2d");
  const node = words.firstChild;
  if (!pen || !node?.textContent) return canvas;
  const style = getComputedStyle(words);
  pen.scale(scale, scale);
  pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  pen.textBaseline = "alphabetic";
  pen.direction = style.direction === "rtl" ? "rtl" : "ltr";
  pen.textAlign = "left";
  const spaced = "letterSpacing" in pen;
  if (spaced) pen.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  const ascent = pen.measureText("x").fontBoundingBoxAscent;
  const range = document.createRange();
  const parts = spaced || style.letterSpacing === "normal" ? /\S+/g : /\S/gu;
  for (const match of node.textContent.matchAll(parts)) {
    range.setStart(node, match.index);
    range.setEnd(node, match.index + match[0].length);
    const place = range.getBoundingClientRect();
    const text =
      style.textTransform === "uppercase"
        ? match[0].toUpperCase()
        : style.textTransform === "lowercase"
          ? match[0].toLowerCase()
          : match[0];
    pen.fillText(text, place.left - box.left + pad, place.top - box.top + pad + ascent);
  }
  return canvas;
}

export interface BadSignalProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The words. When they change, the picture rolls to the new ones. */
  children: string;
  /** The tag around the words. */
  as?: "span" | "p" | "h1" | "h2" | "h3";
  /** How bad the signal is by itself, from 0 (steady until touched) to 1. */
  idle?: number;
  /** How strong the interference around the pointer is. 1 is normal. */
  strength?: number;
  /** How far around the pointer the picture breaks up, in pixels. */
  reach?: number;
}

/** Words on an old TV with a bad signal. The pointer disturbs them, and a press makes the picture roll. */
export function BadSignal({
  children,
  as: Tag = "span",
  idle = 0.6,
  strength = 1,
  reach = 190,
  className,
  ...props
}: BadSignalProps) {
  const root = React.useRef<HTMLElement>(null);
  const screen = React.useRef<HTMLSpanElement>(null);
  const change = React.useRef<(() => void) | undefined>(undefined);
  const settings = React.useRef({ idle, strength, reach });
  settings.current = { idle, strength, reach };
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
    const place = screen.current;
    const words = box?.querySelector<HTMLElement>("[data-words]");
    if (!box || !place || !words || still) return;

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
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const spots = {
      size: at("size"),
      pointer: at("pointer"),
      time: at("time"),
      em: at("em"),
      grid: at("grid"),
      reach: at("reach"),
      idle: at("idle"),
      heat: at("heat"),
      burst: at("burst"),
      roll: at("roll"),
      ink: at("ink"),
      left: at("left"),
      right: at("right"),
    };
    const textures = [gl.createTexture(), gl.createTexture()];
    for (const [index, texture] of textures.entries()) {
      gl.activeTexture(gl.TEXTURE0 + index);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(at(index ? "next" : "now"), index);
    }
    gl.clearColor(0, 0, 0, 0);

    let em = 16;
    let pad = 8;
    let scale = 1;
    let drawn: { canvas: HTMLCanvasElement; left: number; top: number } | undefined;
    let pointer = { x: 0, y: 0 };
    let wanted = 0;
    let heat = 0;
    let burst = 1;
    let rolling = 0;
    let time = Math.random() * 20;
    let before = 0;
    let frame = 0;
    let visible = false;
    let count = 0;
    let rolled = false;

    const upload = (index: number, source: HTMLCanvasElement) => {
      gl.activeTexture(gl.TEXTURE0 + index);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    };

    const paint = () => {
      const style = getComputedStyle(box);
      gl.uniform3fv(spots.ink, readColor(pen, style.color));
      gl.uniform3fv(
        spots.left,
        readColor(pen, style.getPropertyValue("--signal-a").trim() || "#ff3b5c"),
      );
      gl.uniform3fv(
        spots.right,
        readColor(pen, style.getPropertyValue("--signal-b").trim() || "#16b8ff"),
      );
    };

    const layout = (changed = false) => {
      em = Number.parseFloat(getComputedStyle(words).fontSize);
      pad = Math.ceil(em * 0.55);
      scale = Math.min(2, devicePixelRatio || 1);
      const old = drawn;
      const fresh = drawWords(words, pad, scale);
      drawn = { canvas: fresh, left: box.offsetLeft, top: box.offsetTop };
      canvas.width = fresh.width;
      canvas.height = fresh.height;
      canvas.style.cssText = `position:absolute;left:${-pad}px;top:${-pad}px;width:${fresh.width / scale}px;height:${fresh.height / scale}px;max-width:none`;
      gl.viewport(0, 0, fresh.width, fresh.height);
      upload(1, fresh);
      if (changed && old) {
        const moved = document.createElement("canvas");
        moved.width = fresh.width;
        moved.height = fresh.height;
        moved
          .getContext("2d")
          ?.drawImage(
            old.canvas,
            (old.left - drawn.left) * scale,
            (fresh.height - old.canvas.height) / 2,
          );
        upload(0, moved);
        rolling = ROLL;
        burst = Math.max(burst, 0.5);
      } else {
        upload(0, fresh);
      }
      gl.uniform2f(spots.size, fresh.width, fresh.height);
      gl.uniform1f(spots.em, em * scale);
      gl.uniform1f(spots.grid, scale);
      paint();
    };

    const draw = (now: number) => {
      const late = (now - before) / 1000;
      const passed = Math.min(0.05, late);
      before = now;
      time = (time + passed) % 600;
      const { idle, strength, reach } = settings.current;
      heat += (wanted - heat) * Math.min(1, passed * (wanted > heat ? 14 : 5));
      burst = Math.max(0, burst - passed * 1.7);
      rolling = Math.max(0, rolling - Math.min(0.25, late));
      count += 1;
      if (count % 20 === 0) paint();
      const part = rolling ? 1 - rolling / ROLL : 0;
      const eased = part < 0.8 ? (part / 0.8) ** 1.6 * 1.05 : 1.05 - ((part - 0.8) / 0.2) * 0.05;
      gl.uniform1f(spots.time, time);
      gl.uniform1f(spots.idle, Math.max(0, Math.min(1, idle)));
      gl.uniform1f(spots.heat, heat * strength);
      gl.uniform1f(spots.burst, burst * burst * strength);
      gl.uniform1f(spots.roll, rolling ? eased : 0);
      gl.uniform1f(spots.reach, reach * scale);
      gl.uniform2f(spots.pointer, (pointer.x + pad) * scale, (pointer.y + pad) * scale);
      if (!rolling && drawn && part === 0 && count > 1 && rolled) {
        upload(0, drawn.canvas);
        rolled = false;
      }
      if (rolling) rolled = true;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const quiet = !idle && !wanted && heat < 0.004 && !burst && !rolling && !rolled;
      frame = visible && !quiet ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (frame || !visible) return;
      before = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const aim = (event: PointerEvent) => {
      const area = box.getBoundingClientRect();
      const x = event.clientX - area.left;
      const y = event.clientY - area.top;
      const { reach } = settings.current;
      const inside =
        x > -reach / 2 &&
        y > -reach / 2 &&
        x < area.width + reach / 2 &&
        y < area.height + reach / 2;
      if (inside) pointer = { x, y };
      return inside;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      wanted = aim(event) ? 1 : 0;
      if (wanted) start();
    };
    const leave = () => {
      wanted = 0;
    };
    const press = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      aim(event);
      heat = 1;
      start();
    };
    const click = () => {
      if (getSelection()?.toString()) return;
      if (!rolling) rolling = ROLL;
      burst = 1;
      start();
    };

    const host = box.closest("a, button") ?? box;
    const sizes = new ResizeObserver(() => {
      if (rolling || !drawn) return;
      layout();
      start();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) start();
    });
    change.current = () => {
      layout(true);
      start();
    };
    const lost = () => setReady(false);

    layout();
    place.append(canvas);
    setReady(true);
    sizes.observe(box);
    sight.observe(box);
    document.fonts?.ready.then(() => {
      if (canvas.isConnected && !rolling) layout();
    });
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    box.addEventListener("pointerdown", press);
    host.addEventListener("click", click);
    host.addEventListener("focus", click);
    canvas.addEventListener("webglcontextlost", lost);

    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      visible = false;
      change.current = undefined;
      sizes.disconnect();
      sight.disconnect();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointerdown", press);
      host.removeEventListener("click", click);
      host.removeEventListener("focus", click);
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
      <span ref={screen} aria-hidden className="pointer-events-none" />
    </Tag>
  );
}
