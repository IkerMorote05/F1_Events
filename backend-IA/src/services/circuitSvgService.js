const OFFICIAL_TRACK_DATA = [
  {
    aliases: ["Circuit de Montmeló", "Circuit de Barcelona-Catalunya", "Circuito de Barcelona-Catalunya", "Barcelona-Catalunya"],
    cornerCount: 14,
    sourceUrl: "https://www.formula1.com/en/racing/2025/spain/circuit",
    points: "39,283 46,257 69,222 100,198 143,179 194,170 412,173 438,197 442,227 430,257 403,281 356,295 197,295 176,309 172,330 192,355 316,432 365,444 459,445 476,439 487,427 496,358 592,216 623,193 660,188 694,199 1055,415 1073,417 1090,406 1096,392 1094,362 1084,336 1053,306 992,280 976,252 976,231 987,210 1006,196 1030,193 1158,235 1191,261 1202,300 1201,451 1194,472 1177,494 1151,509 1125,514 221,513 196,493 191,439 174,415 84,376 58,353 43,325",
  },
  {
    aliases: ["Circuito de Shakir", "Circuito de Sakhir", "Bahrain International Circuit", "Sakhir"],
    cornerCount: 15,
    sourceUrl: "https://www.formula1.com/en/racing/2025/bahrain/circuit",
    points: "297,48 313,40 332,46 418,139 485,176 496,195 493,251 502,273 619,363 615,378 589,383 387,361 357,379 338,405 338,414 427,425 812,422 822,407 823,381 805,337 773,310 698,279 681,261 668,234 667,195 697,123 717,94 744,82 761,91 775,108 1019,510 1024,532 982,555 960,558 229,554 226,543 263,500 241,427",
  },
  {
    aliases: ["Circuito Albert-Park", "Albert Park", "Albert Park Grand Prix Circuit"],
    cornerCount: 14,
    sourceUrl: "https://www.formula1.com/en/racing/2025/australia/circuit",
    points: "54,327 66,245 100,164 110,118 161,105 228,59 273,53 323,69 396,121 430,165 489,284 524,319 579,350 626,360 741,352 761,339 795,295 951,282 987,291 1140,370 1163,393 1104,502 1092,514 1065,520 957,497 955,563 936,585 482,598 461,561 427,539 264,539 189,528 113,508 105,500 106,489 139,442 141,428 59,351",
  },
  {
    aliases: ["Circuito de Shanghai", "Shanghai International Circuit", "Shanghai"],
    cornerCount: 16,
    sourceUrl: "https://www.formula1.com/en/racing/2025/china/circuit",
    points: "1014,176 1014,188 1007,195 959,211 802,205 757,224 734,254 727,291 736,324 771,382 772,423 741,455 710,458 666,451 647,462 645,474 660,518 673,530 959,539 981,533 973,500 983,479 1021,476 1044,488 1062,517 1054,560 1025,590 993,600 189,600 190,592 237,569 424,557 595,86 623,51 646,42 670,44 693,56 708,79 705,104 687,121 670,119 653,97 642,92 622,101 619,118 640,151 657,160 869,136",
  },
  {
    aliases: ["Circuito de Suzuka", "Suzuka International Racing Course", "Suzuka"],
    cornerCount: 18,
    sourceUrl: "https://www.formula1.com/en/racing/2025/japan/circuit",
    points: "105,113 139,97 179,101 190,113 217,179 241,219 286,252 348,272 394,272 432,260 457,236 504,167 514,169 518,182 497,228 495,250 512,351 519,360 560,360 616,334 721,245 744,260 795,234 850,248 885,278 1120,566 1131,594 1120,638 1098,653 1071,647 1011,557 964,549 947,538 928,482 916,466 896,457 856,454 834,440 824,422 824,406 840,362 840,344 833,327 811,310 772,295 719,299 678,322 613,398 531,404 523,396 519,360 512,351 268,266 186,222 110,161 99,137",
  },
  {
    aliases: ["Circuito Internacional de Miami", "Miami International Autodrome", "Miami"],
    cornerCount: 19,
    sourceUrl: "https://www.formula1.com/en/racing/2025/miami/circuit",
    points: "41,479 42,451 50,435 79,411 106,400 153,400 205,442 226,450 253,448 308,417 345,411 368,418 542,518 587,531 631,531 680,518 717,492 727,469 732,412 777,374 778,359 761,342 473,175 430,166 387,168 346,180 299,205 259,209 233,200 185,167 178,154 189,139 1182,177 1205,184 1193,247 1208,267 1194,291 1168,311 1109,314 1091,336 1093,361 1143,400 1146,411 1141,417 977,498 779,566 713,575 638,574 583,561 475,521 223,522 139,502 67,503 48,494",
  },
  {
    aliases: ["Circuito Gilles-Villenueve", "Circuit Gilles-Villeneuve", "Circuito Gilles-Villeneuve", "Montreal"],
    cornerCount: 14,
    sourceUrl: "https://www.formula1.com/en/racing/2025/canada/circuit",
    points: "53,97 68,89 131,107 228,107 364,118 756,205 769,229 1034,287 1086,309 1148,347 1158,345 1178,326 1192,324 1203,335 1204,350 1165,403 1143,420 1044,467 1031,464 1015,449 1000,448 929,467 892,487 860,489 747,444 736,454 730,478 717,489 700,494 670,491 566,456 466,403 365,321 371,292 364,275 272,198 175,140 59,110",
  },
  {
    aliases: ["Circuito Monte-Carlo", "Circuit de Monaco", "Monaco", "Monte Carlo"],
    cornerCount: 19,
    sourceUrl: "https://www.formula1.com/en/racing/2025/monaco/circuit",
    points: "63,538 78,513 88,467 108,416 189,281 280,186 368,132 464,200 558,256 589,284 686,324 762,379 785,388 822,389 849,377 874,335 881,271 899,258 936,248 1094,229 1106,237 1109,256 1095,280 1090,317 1080,325 1074,345 1084,352 1095,346 1090,317 1096,287 1112,282 1162,301 1184,324 1173,340 1093,409 1046,439 952,475 896,476 736,421 680,389 615,341 598,351 588,349 577,340 565,315 406,191 390,186 342,202 296,232 266,270 265,309 193,407 168,401 160,409 133,466 125,498 125,527 137,562 134,578 123,583 103,574",
  },
  {
    aliases: ["Circuito Red Bull Ring", "Red Bull Ring"],
    cornerCount: 10,
    sourceUrl: "https://www.formula1.com/en/racing/2025/austria/circuit",
    points: "1067,258 1048,288 1014,323 697,573 683,577 494,455 345,327 187,259 176,246 219,217 292,185 516,133 664,80 680,93 678,121 666,155 638,191 595,217 478,246 458,260 447,279 445,303 454,325 552,400 584,402 604,391 618,373 637,318 673,281 951,154 970,151 991,158 1064,242",
  },
].map((track) => ({
  ...track,
  coordinates: track.points.split(" ").map((point) => {
    const [x, y] = point.split(",").map(Number);
    return { x, y };
  }),
}));

const normalizeCircuitName = (name) => String(name ?? "")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim();

const OFFICIAL_TRACKS_BY_ALIAS = new Map(
  OFFICIAL_TRACK_DATA.flatMap((track) => track.aliases.map((alias) => [
    normalizeCircuitName(alias),
    track,
  ]))
);

const getCircuitName = (circuit) => circuit?.name ?? circuit?.nombre ?? "Circuito";

const getOfficialTrack = (circuit) => (
  OFFICIAL_TRACKS_BY_ALIAS.get(normalizeCircuitName(getCircuitName(circuit)))
);

const hasValidCoordinates = (coordinates) => (
  Array.isArray(coordinates)
  && coordinates.length >= 3
  && coordinates.every((point) => (
    Number.isFinite(point?.x) && Number.isFinite(point?.y)
  ))
);

export const hasCircuitCoordinates = (circuit) => (
  hasValidCoordinates(circuit?.coordinates) || Boolean(getOfficialTrack(circuit))
);

const generateUnverifiedCircuitSVG = (name) => `
  <svg xmlns="http://www.w3.org/2000/svg"
       viewBox="0 0 900 600"
       role="img"
       aria-label="Trazado no verificable para el circuito ${escapeXml(name)}">
    <rect width="100%" height="100%" fill="#10151f"/>
    <text x="35" y="46" fill="#ffffff" font-size="22" font-weight="bold">${escapeXml(name)}</text>
    <text x="35" y="286" fill="#ffb4b4" font-size="20" font-weight="bold">TRAZADO NO VERIFICABLE</text>
    <text x="35" y="318" fill="#9ca3af" font-size="14">No hay coordenadas fiables ni un mapa oficial disponible.</text>
  </svg>
`;

const normalizeCoordinates = (coordinates, width, height, padding) => {
  const xs = coordinates.map((point) => point.x);
  const ys = coordinates.map((point) => point.y);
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

  return coordinates.map((point) => ({
    x: (point.x - minX) * scale + offsetX,
    y: (point.y - minY) * scale + offsetY,
  }));
};

const createPath = (points) => points
  .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
  .join(" ") + " Z";

const createCornerMarkers = (corners, points) => corners.map((corner, index) => {
  const point = points[corner.coordinateIndex];

  if (!point) return "";

  return `
    <g>
      <circle cx="${point.x}" cy="${point.y}" r="13" fill="#e10600"/>
      <text x="${point.x}" y="${point.y + 4}" text-anchor="middle" fill="#fff"
        font-size="11" font-weight="bold">${index + 1}</text>
    </g>
  `;
}).join("");

const createSectorMarkers = (sectors, points) => sectors.map((sector, index) => {
  const point = points[sector.coordinateIndex];

  if (!point) return "";

  return `
    <text x="${point.x + 12}" y="${point.y - 15}"
      fill="${escapeXml(sector.color || "#00d4ff")}" font-size="17" font-weight="bold">
      ${escapeXml(sector.name || `S${index + 1}`)}
    </text>
  `;
}).join("");

const createDrsMarkers = (drsZones, points) => drsZones.map((zone) => {
  const point = points[zone.coordinateIndex];

  if (!point) return "";

  return `
    <circle cx="${point.x}" cy="${point.y}" r="8" fill="#00ff88"
      stroke="#ffffff" stroke-width="2"/>
  `;
}).join("");

export function generateCircuitSVG(circuit = {}) {
  const name = getCircuitName(circuit);
  const officialTrack = getOfficialTrack(circuit);
  const coordinates = hasValidCoordinates(circuit.coordinates)
    ? circuit.coordinates
    : officialTrack?.coordinates;

  if (!coordinates) {
    return generateUnverifiedCircuitSVG(name);
  }

  const width = 900;
  const height = 600;
  const padding = 70;
  const points = normalizeCoordinates(coordinates, width, height, padding);
  const path = createPath(points);
  const corners = Array.isArray(circuit.corners) ? circuit.corners : [];
  const sectors = Array.isArray(circuit.sectors) ? circuit.sectors : [];
  const drsZones = Array.isArray(circuit.drsZones) ? circuit.drsZones : [];
  const description = circuit.description ?? circuit.descripcion ?? "";
  const sourceMetadata = officialTrack
    ? `Fuente: ${officialTrack.sourceUrl}. Curvas oficiales: ${officialTrack.cornerCount}.`
    : "Geometría basada en las coordenadas del circuito.";
  const footer = officialTrack
    ? `TRAZADO DIGITALIZADO · MAPA F1 · ${officialTrack.cornerCount} CURVAS`
    : "F1 CIRCUIT VISUALIZER";

  return `
  <svg xmlns="http://www.w3.org/2000/svg"
       viewBox="0 0 ${width} ${height}"
       role="img"
       aria-label="Mapa del circuito ${escapeXml(name)}">
    <title>${escapeXml(name)}</title>
    <desc>${escapeXml(description)}</desc>
    <metadata>${escapeXml(sourceMetadata)}</metadata>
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
    <path d="${path}" fill="none" stroke="#ffffff" stroke-width="25"
      stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${path}" fill="none" stroke="#e10600" stroke-width="14"
      stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>
    ${createCornerMarkers(corners, points)}
    ${createSectorMarkers(sectors, points)}
    ${createDrsMarkers(drsZones, points)}
    <text x="35" y="40" fill="#ffffff" font-size="22" font-weight="bold">${escapeXml(name)}</text>
    <text x="35" y="570" fill="#9ca3af" font-size="13">${footer}</text>
  </svg>
  `;
}

function escapeXml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
  })[char]);
}
