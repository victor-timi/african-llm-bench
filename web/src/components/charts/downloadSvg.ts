const PAINT = ["fill", "stroke", "stop-color", "color"] as const;

/** Copies the computed colours and fonts onto a clone, so the saved image does not depend on page CSS variables. */
function inlineStyles(source: SVGSVGElement, clone: SVGSVGElement): void {
  const from = source.querySelectorAll<SVGElement>("*");
  const to = clone.querySelectorAll<SVGElement>("*");
  from.forEach((el, i) => {
    const style = getComputedStyle(el);
    for (const prop of PAINT) to[i].style.setProperty(prop, style.getPropertyValue(prop));
    if (el.tagName === "text" || el.tagName === "tspan") {
      to[i].style.setProperty("font", style.getPropertyValue("font"));
    }
  });
}

/** Saves the first chart SVG inside `root` as a 2x PNG on the card's background colour. */
export async function downloadChart(root: HTMLElement, fileName: string): Promise<void> {
  const svg = root.querySelector<SVGSVGElement>("svg[data-chart], svg.recharts-surface");
  if (!svg) return;
  const { width, height } = svg.getBoundingClientRect();
  const clone = svg.cloneNode(true) as SVGSVGElement;
  inlineStyles(svg, clone);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
  const image = new Image();
  image.src = url;
  await image.decode();
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = getComputedStyle(root).backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `${fileName}.png`;
  link.click();
}
