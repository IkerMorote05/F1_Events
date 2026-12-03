
export const hasCircuitCoordinates = (circuit) => (
  Array.isArray(circuit?.coordinates)
  && circuit.coordinates.length >= 3
  && circuit.coordinates.every((point) => (
    Number.isFinite(point?.x) && Number.isFinite(point?.y)
  ))
);

const generateIllustrativeCircuitSVG = (name) => `
  <svg xmlns="http://www.w3.org/2000/svg"
       viewBox="0 0 900 600"
       role="img"
       aria-label="Esquema conceptual del circuito ${escapeXml(name)}">
    <defs>
      <filter id="glow">
        <feGaussianBlur stdDeviation="5" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect width="100%" height="100%" fill="#10151f"/>
    <path d="M 214 383 C 126 339 157 235 244 222 C 315 211 328 277 392 273 C 472 269 480 175 567 185 C 672 197 757 267 717 345 C 678 421 579 412 515 374 C 451 336 422 432 343 432 C 286 432 255 404 214 383 Z"
      fill="none" stroke="#ffffff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 214 383 C 126 339 157 235 244 222 C 315 211 328 277 392 273 C 472 269 480 175 567 185 C 672 197 757 267 717 345 C 678 421 579 412 515 374 C 451 336 422 432 343 432 C 286 432 255 404 214 383 Z"
      fill="none" stroke="#e10600" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>
    <circle cx="214" cy="383" r="9" fill="#ffffff"/>
    <text x="35" y="46" fill="#ffffff" font-size="22" font-weight="bold">${escapeXml(name)}</text>
    <text x="35" y="548" fill="#ffb4b4" font-size="16" font-weight="bold">ESQUEMA CONCEPTUAL</text>
    <text x="35" y="574" fill="#9ca3af" font-size="13">No representa la geometría real: no hay coordenadas disponibles.</text>
  </svg>
`;

export function generateCircuitSVG(circuit) {
  const {
    name = "Circuito",
    coordinates,
    sectors = [],
    corners = [],
    drsZones = [],
  } = circuit;

  if (!hasCircuitCoordinates(circuit)) {
    return generateIllustrativeCircuitSVG(name);
  }

  const width = 900;
  const height = 600;
  const padding = 70;

  const xs = coordinates.map(point => point.x);
  const ys = coordinates.map(point => point.y);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  const scale = Math.min(
    (width - padding * 2) / rangeX,
    (height - padding * 2) / rangeY
  );

  const offsetX = (width - rangeX * scale) / 2;
  const offsetY = (height - rangeY * scale) / 2;

  const points = coordinates.map(point => ({
    x: (point.x - minX) * scale + offsetX,
    y: (point.y - minY) * scale + offsetY,
  }));

  const path = points
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ") + " Z";

  const cornerMarkers = corners.map((corner, index) => {
    const point = points[corner.coordinateIndex];

    if (!point) return "";

    return `
      <g>
        <circle cx="${point.x}" cy="${point.y}"
          r="13" fill="#e10600"/>
        <text x="${point.x}" y="${point.y + 4}"
          text-anchor="middle" fill="#fff"
          font-size="11" font-weight="bold">
          ${index + 1}
        </text>
      </g>
    `;
  }).join("");

  const sectorMarkers = sectors.map((sector, index) => {
    const point = points[sector.coordinateIndex];

    if (!point) return "";

    return `
      <text x="${point.x + 12}" y="${point.y - 15}"
        fill="${sector.color || "#00d4ff"}"
        font-size="17" font-weight="bold">
        ${escapeXml(sector.name || `S${index + 1}`)}
      </text>
    `;
  }).join("");

  const drsMarkers = drsZones.map(zone => {
    const point = points[zone.coordinateIndex];

    if (!point) return "";

    return `
      <circle cx="${point.x}" cy="${point.y}"
        r="8" fill="#00ff88" stroke="#ffffff"
        stroke-width="2"/>
    `;
  }).join("");

  return `
  <svg xmlns="http://www.w3.org/2000/svg"
       viewBox="0 0 ${width} ${height}"
       role="img"
       aria-label="Mapa del circuito ${escapeXml(name)}">

    <defs>
      <filter id="glow">
        <feGaussianBlur stdDeviation="5" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>

    <rect width="100%" height="100%" fill="#10151f"/>

    <path d="${path}"
      fill="none"
      stroke="#ffffff"
      stroke-width="25"
      stroke-linecap="round"
      stroke-linejoin="round"/>

    <path d="${path}"
      fill="none"
      stroke="#e10600"
      stroke-width="14"
      stroke-linecap="round"
      stroke-linejoin="round"
      filter="url(#glow)"/>

    ${cornerMarkers}
    ${sectorMarkers}
    ${drsMarkers}

    <text x="35" y="40"
      fill="#ffffff"
      font-size="22"
      font-weight="bold">
      ${escapeXml(name)}
    </text>

    <text x="35" y="570"
      fill="#9ca3af"
      font-size="13">
      F1 CIRCUIT VISUALIZER
    </text>

  </svg>
  `;
}

function escapeXml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
  })[char]);
}
