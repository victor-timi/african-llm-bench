import map from "@/data/africa-map.json";

/** The five bench languages, in map order. */
export const CODES = ["yo", "ig", "ha", "pcm", "sw"];

type Regions = Record<string, { d: string; centre: number[] }>;
const regions = map.regions as Regions;
const [nx, ny] = map.nigeria;
/** The lens: where it sits in the North Atlantic, its radius and its zoom on Nigeria. */
const LENS = { x: 128, y: 168, r: 112, zoom: 1.75 };
/** The dashed ring round Nigeria on the main map. */
const RING = 62;
const NIGERIA_CODES = CODES.filter((c) => c !== "sw");
const lensPoint = (x: number, y: number) => [LENS.x + (x - nx) * LENS.zoom, LENS.y + (y - ny) * LENS.zoom];

interface Props { active: string; onHover?: (code: string) => void; onPick: (code: string) => void }

function Region({ code, active, onHover, onPick }: Props & { code: string }) {
  const on = code === active;
  return (
    <path d={regions[code]?.d} onPointerEnter={() => onHover?.(code)} onClick={() => onPick(code)} vectorEffect="non-scaling-stroke"
      className={`map-region cursor-pointer ${on ? "fill-accent-fill" : "fill-accent-wash hover:fill-accent"}`} />
  );
}

function Pin({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} className="pointer-events-none">
      {on ? <circle r={14} className="pin-pulse fill-accent-fill" /> : null}
      <circle r={on ? 7 : 5} className={`map-pin ${on ? "fill-accent-fill stroke-surface" : "fill-fg stroke-surface"}`} strokeWidth={2} />
    </g>
  );
}

/** Africa with the five languages' areas, and a lens magnifying Nigeria where four of them meet. */
export function AfricaMap(props: Props) {
  const [sx, sy] = regions.sw?.centre ?? [0, 0];
  const a = Math.atan2(ny - LENS.y, nx - LENS.x);
  return (
    <svg viewBox={map.viewBox} className="block h-auto w-full overflow-visible" aria-hidden="true">
      <defs>
        <clipPath id="map-lens"><circle cx={LENS.x} cy={LENS.y} r={LENS.r} /></clipPath>
      </defs>
      <g className="fill-raised-2 stroke-page" strokeWidth={0.8}>
        {map.countries.map((c) => <path key={c.id} d={c.d} />)}
      </g>
      {CODES.map((c) => <Region key={c} code={c} {...props} />)}
      <line x1={LENS.x + LENS.r * Math.cos(a)} y1={LENS.y + LENS.r * Math.sin(a)} x2={nx - RING * Math.cos(a)} y2={ny - RING * Math.sin(a)}
        className="stroke-line-strong" strokeWidth={1.2} strokeDasharray="4 5" />
      <circle cx={nx} cy={ny} r={RING} className="fill-none stroke-line-strong" strokeWidth={1.2} strokeDasharray="4 5" />
      <Pin x={sx} y={sy} on={props.active === "sw"} />
      <circle cx={LENS.x} cy={LENS.y} r={LENS.r} className="map-lens fill-surface" />
      <g clipPath="url(#map-lens)">
        <g transform={`translate(${LENS.x} ${LENS.y}) scale(${LENS.zoom}) translate(${-nx} ${-ny})`}>
          <g className="fill-raised stroke-surface" strokeWidth={1}>
            {map.countries.map((c) => <path key={c.id} d={c.d} vectorEffect="non-scaling-stroke" className={c.id === "NGA" ? "fill-raised-2" : undefined} />)}
          </g>
          {NIGERIA_CODES.map((c) => <Region key={c} code={c} {...props} />)}
        </g>
        {NIGERIA_CODES.map((c) => {
          const [x, y] = lensPoint(...(regions[c]?.centre as [number, number]));
          return <Pin key={c} x={x} y={y} on={props.active === c} />;
        })}
      </g>
      <circle cx={LENS.x} cy={LENS.y} r={LENS.r} className="fill-none stroke-line-strong" strokeWidth={1.5} />
    </svg>
  );
}
