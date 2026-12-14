"""Build web/src/data/africa-map.json from Natural Earth (public domain) GeoJSON.

Usage: python3 web/scripts/build-africa-map.py <ne_50m_admin_0_countries.geojson> <ne_10m_admin_1_states_provinces.geojson>
Download both from github.com/nvkelso/natural-earth-vector (geojson/). Output is SVG path data in a
plain equirectangular projection, 10 units per degree, simplified for the hero map.
"""
import json
import sys
from pathlib import Path

SCALE = 10
TOLERANCE = 0.06
WEST, EAST, SOUTH, NORTH = -40.0, 52.0, -35.5, 38.0  # the Atlantic on the left holds the lens and the card

# Where each language is most spoken; approximate, for the map only.
NIGERIA_STATES = {
    "yo": ["Lagos", "Ogun", "Oyo", "Osun", "Ondo", "Ekiti", "Kwara"],
    "ig": ["Abia", "Anambra", "Ebonyi", "Enugu", "Imo"],
    "ha": ["Kano", "Katsina", "Jigawa", "Kaduna", "Zamfara", "Sokoto", "Kebbi", "Bauchi"],
    "pcm": ["Delta", "Edo", "Rivers", "Bayelsa", "Akwa Ibom", "Cross River"],
}
SWAHILI_COUNTRIES = ["KEN", "TZA", "UGA", "RWA", "BDI"]
# Pins where the area's centre falls badly: Pidgin's band wraps round the Igbo states.
PINS = {"pcm": (6.3, 5.0)}
NIGERIA_CENTRE = (8.7, 9.1)


def project(lon: float, lat: float) -> tuple[float, float]:
    return round((lon - WEST) * SCALE, 1), round((NORTH - lat) * SCALE, 1)


def simplify(points: list, tol: float) -> list:
    if len(points) < 3:
        return points
    (x1, y1), (x2, y2) = points[0], points[-1]
    dx, dy = x2 - x1, y2 - y1
    norm = (dx * dx + dy * dy) ** 0.5 or 1e-9
    far, index = 0.0, 0
    for i in range(1, len(points) - 1):
        px, py = points[i]
        d = abs(dy * px - dx * py + x2 * y1 - y2 * x1) / norm
        if d > far:
            far, index = d, i
    if far <= tol:
        return [points[0], points[-1]]
    return simplify(points[: index + 1], tol)[:-1] + simplify(points[index:], tol)


def simplify_ring(points: list, tol: float) -> list:
    """A closed ring starts and ends on one point, so split it at the point farthest from the start."""
    x0, y0 = points[0]
    far = max(range(len(points)), key=lambda i: (points[i][0] - x0) ** 2 + (points[i][1] - y0) ** 2)
    return simplify(points[: far + 1], tol)[:-1] + simplify(points[far:], tol)


def rings(geometry: dict) -> list:
    polys = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
    return [poly[0] for poly in polys]


def path(geometries: list) -> tuple[str, list]:
    parts, kept = [], []
    for geometry in geometries:
        for ring in rings(geometry):
            pts = simplify_ring([tuple(p[:2]) for p in ring], TOLERANCE)
            if len(pts) < 4:
                continue
            xy = [project(*p) for p in pts]
            parts.append("M" + "L".join(f"{x:g} {y:g}" for x, y in xy) + "Z")
            kept.append(pts)
    return "".join(parts), kept


def centroid(rings_: list) -> list:
    area_sum = cx = cy = 0.0
    for ring in rings_:
        for (x0, y0), (x1, y1) in zip(ring, ring[1:] + ring[:1]):
            cross = x0 * y1 - x1 * y0
            area_sum += cross
            cx += (x0 + x1) * cross
            cy += (y0 + y1) * cross
    area_sum *= 0.5
    return list(project(cx / (6 * area_sum), cy / (6 * area_sum)))


def main(countries_file: str, states_file: str) -> None:
    countries = [f for f in json.load(open(countries_file))["features"] if f["properties"].get("CONTINENT") == "Africa"]
    states = [f for f in json.load(open(states_file))["features"] if f["properties"].get("adm0_a3") == "NGA"]
    out = {
        "viewBox": f"0 0 {round((EAST - WEST) * SCALE)} {round((NORTH - SOUTH) * SCALE)}",
        "countries": [{"id": f["properties"]["ADM0_A3"], "d": path([f["geometry"]])[0]} for f in countries],
        "nigeria": list(project(*NIGERIA_CENTRE)),
        "regions": {},
    }
    for code, names in NIGERIA_STATES.items():
        d, kept = path([f["geometry"] for f in states if f["properties"]["name"] in names])
        out["regions"][code] = {"d": d, "centre": list(project(*PINS[code])) if code in PINS else centroid(kept)}
    d, kept = path([f["geometry"] for f in countries if f["properties"]["ADM0_A3"] in SWAHILI_COUNTRIES])
    out["regions"]["sw"] = {"d": d, "centre": centroid([max(kept, key=len)])}
    target = Path(__file__).resolve().parents[1] / "src" / "data" / "africa-map.json"
    target.write_text(json.dumps(out, separators=(",", ":")))
    print(f"wrote {target} ({target.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main(*sys.argv[1:3])
