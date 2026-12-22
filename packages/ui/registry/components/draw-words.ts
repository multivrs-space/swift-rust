/**
 * Draws the text of an element on a canvas, each word where the browser has put it.
 * `pad` is the room around the element's parent, and `scale` the canvas pixels per page pixel.
 */
export function drawWords(words: HTMLElement, pad: number, scale: number) {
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
