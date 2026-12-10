import { Buffer } from "node:buffer";
import sharp from "sharp";
import { askGroq } from "./groqService.js";
import { CIRCUIT_GEOMETRY_PROMPT } from "../agents/prompts/circuitGeometryPrompt.js";

const OFFICIAL_TRACK_DATA = [
  {
  aliases: [
    "Circuito Spa-Francorchamps",
    "Circuit de Spa-Francorchamps",
    "Spa-Francorchamps",
    "Circuito de Spa-Francorchamps",
    "Spa",
    "Belgian Grand Prix Circuit"
  ],
  cornerCount: 19,
  sourceUrl: "https://www.formula1.com/en/racing/2025/belgium/circuit",
  points: "158,87 125,91 99,111 89,139 93,170 112,194 148,213 180,236 199,268 215,310 241,340 272,351 301,339 322,310 342,270 373,225 412,182 463,151 526,129 603,112 681,97 756,89 799,101 821,127 818,157 799,181 779,194 795,215 829,230 881,240 933,259 969,282 985,312 978,342 957,365 925,378 891,373 856,354 825,337 790,341 758,359 731,390 696,421 654,445 604,457 550,455 506,441 466,418 429,398 389,389 353,399 318,423 278,441 235,443 195,425 161,397 136,363 119,327 104,290 94,250 96,216 115,194 148,213"
},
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

const MINIMUM_TRACK_DATA_YEAR = 2023;
const MINIMUM_TRACK_GEOMETRY_YEAR = 2019;
const OPEN_F1_MEETINGS_URL = "https://api.openf1.org/v1/meetings";
const MULTIVIEWER_CIRCUIT_URL = "https://api.multiviewer.app/api/v1/circuits";
const FORMULA1_CALENDAR_URL = "https://www.formula1.com/en/racing";
const FORMULA1_MEDIA_ORIGIN = "https://media.formula1.com";
const MEETINGS_CACHE_TTL = 12 * 60 * 60 * 1000;
const MIN_APPROXIMATE_POINTS = 24;
const MAX_APPROXIMATE_POINTS = 180;
const meetingsCache = { expiresAt: 0, promise: null, meetings: [] };
const trackDataCache = new Map();
const calendarCache = new Map();
const officialMapCache = new Map();
const COUNTRY_ALIASES = new Map([
  ["alemania", "germany"],
  ["arabia saudita", "saudi arabia"],
  ["bahrein", "bahrain"],
  ["belgica", "belgium"],
  ["brasil", "brazil"],
  ["corea del sur", "south korea"],
  ["eeuu", "united states"],
  ["emiratos arabes unidos", "united arab emirates"],
  ["espana", "spain"],
  ["estados unidos", "united states"],
  ["hungria", "hungary"],
  ["japon", "japan"],
  ["mexico", "mexico"],
  ["monaco", "monaco"],
  ["paises bajos", "netherlands"],
  ["reino unido", "united kingdom"],
  ["singapur", "singapore"],
  ["turquia", "turkey"],
]);
const GENERIC_CIRCUIT_WORDS = new Set([
  "circuit",
  "circuito",
  "circuito internacional",
  "de",
  "del",
  "el",
  "grand",
  "international",
  "la",
  "park",
  "prix",
  "ring",
  "the",
  "track",
]);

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
  hasValidCoordinates(circuit?.coordinates)
  || Boolean(circuit?.officialMap)
  || Boolean(getOfficialTrack(circuit))
);

const generateUnverifiedCircuitSVG = (name, circuit = {}) => {
  const details = getOfficialMapDetails(circuit);
  const detailsMarkup = details.map((line, index) => `
    <text x="35" y="${370 + index * 22}" fill="#d1d5db" font-size="14">
      ${escapeXml(line)}
    </text>
  `).join("");
  const height = Math.max(600, 400 + details.length * 22);

  return `
  <svg xmlns="http://www.w3.org/2000/svg"
       viewBox="0 0 900 ${height}"
       role="img"
       aria-label="Geometría no verificada para el circuito ${escapeXml(name)}">
    <title>${escapeXml(name)}</title>
    <desc>SVG del circuito sin geometría verificada. No representa un trazado oficial.</desc>
    <metadata>Geometría no disponible; no se ha inventado un trazado.</metadata>
    <rect width="100%" height="100%" fill="#10151f"/>
    <text x="35" y="46" fill="#ffffff" font-size="22" font-weight="bold">${escapeXml(name)}</text>
    <text x="35" y="286" fill="#ffb4b4" font-size="20" font-weight="bold">GEOMETRÍA NO VERIFICADA</text>
    <text x="35" y="318" fill="#9ca3af" font-size="14">
      No se pudo obtener una geometría específica. Este SVG no inventa el trazado.
    </text>
    ${detailsMarkup}
  </svg>
  `;
};

const wrapSvgText = (value, maxLength = 110) => {
  const words = String(value).trim().split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    if (line && `${line} ${word}`.length > maxLength) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }

  if (line) lines.push(line);
  return lines;
};

const getOfficialMapDetails = (circuit) => {
  const details = [];
  const description = circuit.description ?? circuit.descripcion;
  const corners = Array.isArray(circuit.corners) ? circuit.corners : [];
  const cornerCount = circuit.geometryCornerCount ?? corners.length;
  const sectors = Array.isArray(circuit.sectors) ? circuit.sectors : [];
  const drsZones = Array.isArray(circuit.drsZones) ? circuit.drsZones : [];

  if (description) details.push(`Descripción: ${description}`);
  if (cornerCount) {
    const cornerNumbers = corners
      .map((corner, index) => corner?.number ?? index + 1)
      .join(", ");
    details.push(
      `Curvas${cornerCount ? ` (${cornerCount})` : ""}${cornerNumbers ? `: ${cornerNumbers}` : ""}`
    );
  }
  if (sectors.length) {
    details.push(`Sectores: ${sectors.map((sector, index) => (
      typeof sector === "string" ? sector : sector?.name ?? sector?.label ?? `S${index + 1}`
    )).join(", ")}`);
  }
  if (drsZones.length) {
    details.push(`Zonas DRS: ${drsZones.map((zone, index) => (
      typeof zone === "string" ? zone : zone?.name ?? zone?.label ?? `Zona ${index + 1}`
    )).join(", ")}`);
  }

  return details.flatMap((detail) => wrapSvgText(detail));
};

const generateOfficialMapSVG = (name, officialMap, circuit) => {
  const description = circuit.description ?? circuit.descripcion ?? "";
  const details = getOfficialMapDetails(circuit);
  const detailStartY = 538;
  const height = Math.max(600, detailStartY + details.length * 22 + 48);
  const detailLines = details.map((line, index) => `
    <text x="70" y="${detailStartY + index * 22}" fill="#d1d5db" font-size="14">
      ${escapeXml(line)}
    </text>
  `).join("");
  const detailsHeading = details.length
    ? '<text x="70" y="515" fill="#ffffff" font-size="16" font-weight="bold">Información del circuito</text>'
    : "";

  return `
  <svg xmlns="http://www.w3.org/2000/svg"
       viewBox="0 0 900 ${height}"
       role="img"
       aria-label="Mapa oficial del circuito ${escapeXml(name)}">
    <title>${escapeXml(name)}</title>
    <desc>${escapeXml(description)}</desc>
    <metadata>${escapeXml(officialMap.source)}</metadata>
    <rect width="100%" height="100%" fill="#10151f"/>
    <image href="${officialMap.dataUrl}" x="70" y="65" width="760" height="430"
      preserveAspectRatio="xMidYMid meet"/>
    <text x="35" y="40" fill="#ffffff" font-size="22" font-weight="bold">${escapeXml(name)}</text>
    ${detailsHeading}
    ${detailLines}
    <text x="35" y="${height - 18}" fill="#9ca3af" font-size="13">
      MAPA OFICIAL FORMULA1.COM · ${officialMap.year}
    </text>
  </svg>
  `;
};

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
  const normalizePoint = (point) => ({
    x: (point.x - minX) * scale + offsetX,
    y: (point.y - minY) * scale + offsetY,
  });

  return {
    points: coordinates.map(normalizePoint),
    normalizePoint,
  };
};

const createPath = (points) => points
  .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
  .join(" ") + " Z";

const createCornerMarkers = (corners, points, normalizePoint) => corners.map((corner, index) => {
  const point = Number.isInteger(corner.coordinateIndex)
    ? points[corner.coordinateIndex]
    : Number.isFinite(corner.trackPosition?.x) && Number.isFinite(corner.trackPosition?.y)
      ? normalizePoint(corner.trackPosition)
      : Number.isFinite(corner.x) && Number.isFinite(corner.y)
        ? normalizePoint(corner)
        : null;

  if (!point) return "";

  return `
    <g>
      <circle cx="${point.x}" cy="${point.y}" r="13" fill="#e10600"/>
      <text x="${point.x}" y="${point.y + 4}" text-anchor="middle" fill="#fff"
        font-size="11" font-weight="bold">${escapeXml(corner.number ?? index + 1)}</text>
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
  const vectorizedPath = typeof circuit.geometryPath === "string" ? circuit.geometryPath : null;
  const coordinates = vectorizedPath
    ? null
    : hasValidCoordinates(circuit.coordinates)
      ? circuit.coordinates
      : officialTrack?.coordinates;

  if (!coordinates && !vectorizedPath) {
    if (circuit.officialMap) {
      return generateOfficialMapSVG(
        name,
        circuit.officialMap,
        circuit
      );
    }
    return generateUnverifiedCircuitSVG(name, circuit);
  }

  const width = 900;
  const height = 600;
  const padding = 70;
  const { points, normalizePoint } = coordinates
    ? normalizeCoordinates(coordinates, width, height, padding)
    : { points: [], normalizePoint: () => null };
  const path = vectorizedPath ?? createPath(points);
  const corners = Array.isArray(circuit.corners) ? circuit.corners : [];
  const sectors = Array.isArray(circuit.sectors) ? circuit.sectors : [];
  const drsZones = Array.isArray(circuit.drsZones) ? circuit.drsZones : [];
  const description = circuit.description ?? circuit.descripcion ?? "";
  const cornerCount = circuit.geometryCornerCount ?? officialTrack?.cornerCount ?? corners.length;
  const details = getOfficialMapDetails(circuit);
  const detailStartY = 632;
  const svgHeight = details.length
    ? detailStartY + details.length * 22 + 46
    : height;
  const detailsHeading = details.length
    ? '<text x="35" y="610" fill="#ffffff" font-size="16" font-weight="bold">Información del circuito</text>'
    : "";
  const detailsMarkup = details.map((line, index) => `
    <text x="35" y="${detailStartY + index * 22}" fill="#d1d5db" font-size="14">
      ${escapeXml(line)}
    </text>
  `).join("");
  const isApproximate = circuit.geometryStatus === "approximate";
  const sourceMetadata = isApproximate
    ? circuit.geometrySource || "Geometría aproximada; no verificada ni oficial."
    : circuit.geometrySource
    ? `${circuit.geometrySource}${cornerCount ? ` Curvas numeradas: ${cornerCount}.` : ""}`
    : officialTrack
      ? `Fuente: ${officialTrack.sourceUrl}. Curvas oficiales: ${officialTrack.cornerCount}.`
      : "Geometría basada en las coordenadas del circuito.";
  const footer = isApproximate
    ? "GEOMETRÍA APROXIMADA · NO OFICIAL"
    : circuit.geometryStatus === "official-map"
      ? `TRAZADO DIGITALIZADO · MAPA F1 · ${cornerCount} CURVAS`
    : circuit.geometrySource
    ? `TRAZADO GPS · ${cornerCount} CURVAS · ${circuit.geometryYear}`
    : officialTrack
      ? `TRAZADO DIGITALIZADO · MAPA F1 · ${officialTrack.cornerCount} CURVAS`
      : "F1 CIRCUIT VISUALIZER";

  return `
  <svg xmlns="http://www.w3.org/2000/svg"
       viewBox="0 0 ${width} ${svgHeight}"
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
    ${vectorizedPath
      ? `<path d="${path}" fill="#e10600" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>`
      : `<path d="${path}" fill="none" stroke="#ffffff" stroke-width="25"
        stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${path}" fill="none" stroke="#e10600" stroke-width="14"
        stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>`}
    ${createCornerMarkers(corners, points, normalizePoint)}
    ${createSectorMarkers(sectors, points)}
    ${createDrsMarkers(drsZones, points)}
    <text x="35" y="40" fill="#ffffff" font-size="22" font-weight="bold">${escapeXml(name)}</text>
    ${detailsHeading}
    ${detailsMarkup}
    <text x="35" y="${svgHeight - 18}" fill="#9ca3af" font-size="13">${footer}</text>
  </svg>
  `;
}

const normalizeCountry = (value) => {
  const country = normalizeCircuitName(value);
  return COUNTRY_ALIASES.get(country) || country;
};

const getCircuitLocation = (circuit) => (
  typeof circuit?.location === "object" && circuit.location !== null
    ? circuit.location
    : {}
);

const getSignificantWords = (value) => normalizeCircuitName(value)
  .split(" ")
  .filter((word) => word && !GENERIC_CIRCUIT_WORDS.has(word));

const getLevenshteinDistance = (left, right) => {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);

  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    let diagonal = previous[0];
    previous[0] = leftIndex;

    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const previousValue = previous[rightIndex];
      previous[rightIndex] = Math.min(
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + 1,
        diagonal + (left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1)
      );
      diagonal = previousValue;
    }
  }

  return previous[right.length];
};

const getMeetingMatchScore = (circuit, meeting) => {
  const location = getCircuitLocation(circuit);
  const city = normalizeCircuitName(location.ciudad ?? location.city ?? circuit.city);
  const country = normalizeCountry(location.pais ?? location.country ?? circuit.country);
  const meetingCountry = normalizeCountry(meeting.country_name);

  if (!city || !country || country !== meetingCountry) return 0;

  const meetingLocations = [meeting.location, meeting.circuit_short_name]
    .map(normalizeCircuitName)
    .filter(Boolean);

  if (meetingLocations.some((candidate) => candidate === city)) return 3;
  if (meetingLocations.some((candidate) => {
    const cityWords = city.split(" ");
    const candidateWords = candidate.split(" ");
    return cityWords.every((word) => candidateWords.includes(word))
      || candidateWords.every((word) => cityWords.includes(word));
  })) return 2;

  if (city.split(" ").length === 1 && meetingLocations.some((candidate) => (
    candidate.split(" ").length === 1
    && getLevenshteinDistance(city, candidate) === 1
  ))) return 1;

  const circuitWords = new Set(getSignificantWords(getCircuitName(circuit)));
  const meetingWords = new Set(getSignificantWords(meeting.circuit_short_name));
  const sharedWords = [...circuitWords].filter((word) => meetingWords.has(word));

  return sharedWords.length > 0 && [...meetingWords].every((word) => circuitWords.has(word))
    ? 2
    : 0;
};

const fetchJson = async (url) => {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Solicitud a ${new URL(url).hostname} falló con HTTP ${response.status}`);
  }

  return response.json();
};

const fetchText = async (url) => {
  const response = await fetch(url, {
    headers: { Accept: "text/html" },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Solicitud a ${new URL(url).hostname} falló con HTTP ${response.status}`);
  }

  return response.text();
};

const fetchImageAsset = async (url) => {
  const response = await fetch(url, {
    headers: { Accept: "image/webp,image/*;q=0.8" },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Solicitud a ${new URL(url).hostname} falló con HTTP ${response.status}`);
  }

  const image = Buffer.from(await response.arrayBuffer());
  if (image.length === 0 || image.length > 5 * 1024 * 1024) {
    throw new Error("Formula1.com devolvió una imagen de circuito no válida");
  }

  const contentType = image.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))
    ? "image/png"
    : image.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
      ? "image/jpeg"
      : image.subarray(0, 4).toString("ascii") === "RIFF"
        && image.subarray(8, 12).toString("ascii") === "WEBP"
        ? "image/webp"
        : image.subarray(4, 12).toString("ascii") === "ftypavif"
          ? "image/avif"
          : null;
  if (!contentType) {
    throw new Error("Formula1.com devolvió una imagen de circuito no compatible");
  }

  return {
    buffer: image,
    dataUrl: `data:${contentType};base64,${image.toString("base64")}`,
  };
};

const isCircuitTrackPixel = (red, green, blue) => (
  (red > 130 && blue > 70 && green < 155 && red > green * 1.25 && blue > green * 1.05)
  || (red > 170 && green > 100 && green < 215 && blue < 120
    && red > green * 1.08 && blue < green * 0.6)
  || (blue > 110 && green > 50 && green < 180 && red < 100
    && blue > red * 1.3 && blue > green * 1.1)
);

const getPixelNeighbors = (index, pixels, width, height) => {
  const x = index % width;
  const y = Math.floor(index / width);
  const neighbors = [];

  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (dx === 0 && dy === 0) continue;
      const neighborX = x + dx;
      const neighborY = y + dy;
      if (
        neighborX < 0 || neighborX >= width
        || neighborY < 0 || neighborY >= height
      ) continue;

      const neighbor = neighborY * width + neighborX;
      if (!pixels[neighbor]) continue;
      if (
        dx !== 0 && dy !== 0
        && (pixels[y * width + neighborX] || pixels[neighborY * width + x])
      ) continue;
      neighbors.push(neighbor);
    }
  }

  return neighbors;
};

const getMaskComponents = (mask, width, height, minimumSize = 30) => {
  const visited = new Uint8Array(mask.length);
  const components = [];

  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || visited[start]) continue;
    const component = [start];
    visited[start] = 1;

    for (let cursor = 0; cursor < component.length; cursor += 1) {
      for (const neighbor of getPixelNeighbors(component[cursor], mask, width, height)) {
        if (visited[neighbor]) continue;
        visited[neighbor] = 1;
        component.push(neighbor);
      }
    }

    if (component.length >= minimumSize) components.push(component);
  }

  return components;
};

const getCircuitMaskPath = async (imageBuffer) => {
  const { data: pixels, info: dimensions } = await sharp(imageBuffer)
    .resize({ width: 800, withoutEnlargement: true })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const mask = new Uint8Array(dimensions.width * dimensions.height);
  for (let index = 0; index < mask.length; index += 1) {
    const offset = index * dimensions.channels;
    mask[index] = isCircuitTrackPixel(
      pixels[offset],
      pixels[offset + 1],
      pixels[offset + 2]
    ) ? 1 : 0;
  }

  const components = getMaskComponents(mask, dimensions.width, dimensions.height, 100);
  if (components.length !== 1) {
    console.warn(`[circuitSvgService] El mapa oficial contiene ${components.length} segmentos y no se puede vectorizar sin reconstruir geometría.`);
    return null;
  }

  const [track] = components;
  if (track.length < 300) {
    console.warn(`[circuitSvgService] El trazado vectorizado no supera el mínimo de píxeles (${track.length}).`);
    return null;
  }

  const trackMask = new Uint8Array(mask.length);
  for (const index of track) trackMask[index] = 1;

  const bounds = track.reduce((result, index) => {
    const x = index % dimensions.width;
    const y = Math.floor(index / dimensions.width);
    return {
      minX: Math.min(result.minX, x),
      maxX: Math.max(result.maxX, x + 1),
      minY: Math.min(result.minY, y),
      maxY: Math.max(result.maxY, y + 1),
    };
  }, {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
  });
  const width = 900;
  const height = 600;
  const padding = 70;
  const scale = Math.min(
    (width - padding * 2) / (bounds.maxX - bounds.minX),
    (height - padding * 2) / (bounds.maxY - bounds.minY)
  );
  const offsetX = (width - (bounds.maxX - bounds.minX) * scale) / 2;
  const offsetY = (height - (bounds.maxY - bounds.minY) * scale) / 2;
  const path = [];

  for (let y = bounds.minY; y < bounds.maxY; y += 1) {
    for (let x = bounds.minX; x < bounds.maxX;) {
      if (!trackMask[y * dimensions.width + x]) {
        x += 1;
        continue;
      }

      const start = x;
      while (x < bounds.maxX && trackMask[y * dimensions.width + x]) x += 1;
      const runWidth = x - start;
      const pathX = (start - bounds.minX) * scale + offsetX;
      const pathY = (y - bounds.minY) * scale + offsetY;
      const svgWidth = runWidth * scale;
      path.push(`M ${pathX} ${pathY} h ${svgWidth} v ${scale} h -${svgWidth} Z`);
    }
  }

  return path.join(" ");
};

const getMeetings = async () => {
  if (meetingsCache.expiresAt > Date.now()) return meetingsCache.meetings;
  if (meetingsCache.promise) return meetingsCache.promise;

  const currentYear = new Date().getUTCFullYear();
  const url = new URL(OPEN_F1_MEETINGS_URL);
  url.searchParams.append("year>", String(MINIMUM_TRACK_DATA_YEAR));
  url.searchParams.append("year<", String(currentYear));

  meetingsCache.promise = fetchJson(url)
    .then((meetings) => {
      if (!Array.isArray(meetings)) {
        throw new Error("OpenF1 devolvió un calendario de circuitos no válido");
      }

      meetingsCache.meetings = meetings
        .filter((meeting) => (
          Number.isInteger(meeting.year)
          && meeting.year >= MINIMUM_TRACK_DATA_YEAR
          && meeting.year <= currentYear
          && Number.isInteger(meeting.circuit_key)
        ))
        .sort((left, right) => right.year - left.year);
      meetingsCache.expiresAt = Date.now() + MEETINGS_CACHE_TTL;
      return meetingsCache.meetings;
    })
    .finally(() => {
      meetingsCache.promise = null;
    });

  return meetingsCache.promise;
};

const getF1Calendar = async (year) => {
  if (!calendarCache.has(year)) {
    const url = `${FORMULA1_CALENDAR_URL}/${year}`;
    const pendingRequest = fetchText(url);
    calendarCache.set(year, pendingRequest);
    pendingRequest.catch(() => calendarCache.delete(year));
  }

  return calendarCache.get(year);
};

const getF1Events = (calendar, year) => {
  const events = [];

  for (const [, attributes] of calendar.matchAll(/<a\b([^>]*)>/g)) {
    const path = attributes.match(/\bhref="([^"]+)"/)?.[1];
    const encodedContext = attributes.match(/\bdata-f1rd-a7s-context="([^"]+)"/)?.[1];
    if (!path || !encodedContext) continue;

    try {
      const context = JSON.parse(Buffer.from(encodedContext, "base64").toString("utf8"));
      if (
        context.path === path
        && new RegExp(`^/en/racing/${year}/[a-z0-9-]+$`).test(path)
        && context.raceName
        && context.trackName
        && context.trackCountry
      ) {
        events.push({ ...context, path });
      }
    } catch {
      continue;
    }
  }

  return events;
};

const getOfficialEventMatch = (meeting, event) => {
  if (normalizeCountry(meeting.country_name) !== normalizeCountry(event.trackCountry)) {
    return false;
  }

  const raceNameMatch = normalizeCircuitName(meeting.meeting_official_name)
    === normalizeCircuitName(event.raceName);
  if (raceNameMatch) return true;

  const eventTrack = normalizeCircuitName(event.trackName);
  return [meeting.location, meeting.circuit_short_name]
    .map(normalizeCircuitName)
    .some((trackName) => {
      const eventWords = eventTrack.split(" ");
      const trackWords = trackName.split(" ");
      return eventTrack === trackName
        || eventWords.every((word) => trackWords.includes(word))
        || trackWords.every((word) => eventWords.includes(word));
    });
};

const getOfficialCircuitMap = async (meeting) => {
  const cacheKey = `${meeting.circuit_key}:${meeting.year}`;
  if (officialMapCache.has(cacheKey)) return officialMapCache.get(cacheKey);

  const pendingRequest = (async () => {
    const calendar = await getF1Calendar(meeting.year);
    const event = getF1Events(calendar, meeting.year)
      .find((candidate) => getOfficialEventMatch(meeting, candidate));
    if (!event) return null;

    const pageUrl = `https://www.formula1.com${event.path}`;
    const page = await fetchText(pageUrl);
    const mapUrl = page.match(
      /https:\/\/media\.formula1\.com\/image\/upload\/[^"'\\\s<>]*\/common\/f1\/\d{4}\/track\/[^"'\\\s<>]*detailed\.webp/i
    )?.[0];
    if (!mapUrl || !mapUrl.startsWith(`${FORMULA1_MEDIA_ORIGIN}/image/upload/`)) {
      return null;
    }

    const image = await fetchImageAsset(mapUrl);
    const vectorizedPath = await getCircuitMaskPath(image.buffer);
    return {
      ...image,
      vectorizedPath,
      source: `Mapa oficial Formula1.com: ${pageUrl} (${mapUrl}).`,
      year: meeting.year,
    };
  })();

  officialMapCache.set(cacheKey, pendingRequest);
  try {
    return await pendingRequest;
  } catch (error) {
    officialMapCache.delete(cacheKey);
    throw error;
  }
};

const findMatchingMeetings = (circuit, meetings) => {
  const bestByCircuitAndYear = new Map();

  for (const meeting of meetings) {
    const score = getMeetingMatchScore(circuit, meeting);
    if (!score) continue;

    const key = `${meeting.circuit_key}:${meeting.year}`;
    const previous = bestByCircuitAndYear.get(key);
    if (!previous || score > previous.score) {
      bestByCircuitAndYear.set(key, { meeting, score });
    }
  }

  return [...bestByCircuitAndYear.values()]
    .sort((left, right) => right.score - left.score || right.meeting.year - left.meeting.year)
    .map(({ meeting }) => meeting);
};

const getTrackData = async (meeting) => {
  const key = `${meeting.circuit_key}:${meeting.year}`;
  if (trackDataCache.has(key)) return trackDataCache.get(key);

  const url = `${MULTIVIEWER_CIRCUIT_URL}/${meeting.circuit_key}/${meeting.year}`;
  const pendingRequest = fetchJson(url).then((track) => {
    if (
      track.circuitKey !== meeting.circuit_key
      || !Number.isInteger(track.year)
      || track.year < MINIMUM_TRACK_GEOMETRY_YEAR
      || track.year > meeting.year
      || !Array.isArray(track.x)
      || !Array.isArray(track.y)
      || track.x.length !== track.y.length
      || track.x.length < 3
      || !track.x.every(Number.isFinite)
      || !track.y.every(Number.isFinite)
      || new Set(track.x.map((x, index) => `${x},${track.y[index]}`)).size < 3
      || !Array.isArray(track.corners)
      || track.corners.length < 3
      || !track.corners.every((corner, index) => (
        corner.number === index + 1
        && Number.isFinite(corner.trackPosition?.x)
        && Number.isFinite(corner.trackPosition?.y)
      ))
    ) {
      throw new Error("La geometría GPS o su numeración de curvas no pudo verificarse");
    }

    const first = { x: track.x[0], y: track.y[0] };
    const last = { x: track.x.at(-1), y: track.y.at(-1) };
    const rangeX = Math.max(...track.x) - Math.min(...track.x);
    const rangeY = Math.max(...track.y) - Math.min(...track.y);
    const trackDiagonal = Math.hypot(rangeX, rangeY);

    if (trackDiagonal === 0 || Math.hypot(first.x - last.x, first.y - last.y) > trackDiagonal * 0.02) {
      throw new Error("El recorrido GPS no forma un trazado cerrado verificable");
    }

    return track;
  });

  trackDataCache.set(key, pendingRequest);
  try {
    return await pendingRequest;
  } catch (error) {
    trackDataCache.delete(key);
    throw error;
  }
};

const APPROXIMATE_GEOMETRY_INSTRUCTIONS = `
Si no encuentras coordenadas GPS verificadas ni un mapa oficial utilizable,
genera una geometría APROXIMADA basada únicamente en la configuración real
que puedas identificar para este circuito: orden y disposición de curvas,
horquillas, chicanes y rectas. No reutilices otro trazado ni una plantilla.
No afirmes que la aproximación es oficial o verificada. Si no puedes inferir
una disposición específica, devuelve geometryStatus "unavailable" y puntos
vacíos en lugar de inventar una silueta.

Devuelve exclusivamente un objeto JSON con esta forma:
{
  "geometryStatus": "approximate" | "unavailable",
  "source": "fuente verificable o 'Conocimiento general; geometría aproximada'",
  "confidence": "low" | "medium",
  "limitations": ["limitaciones explícitas"],
  "track": {
    "points": [{"x": 0, "y": 0}]
  }
}

Para una aproximación, genera entre 24 y 100 puntos ordenados y distintos
en un recorrido continuo, cerrado y específico del circuito, dentro de un
canvas de 0 a 1000. En unavailable devuelve track.points vacío.
`;

const parseGeometryResponse = (response) => {
  const start = response.indexOf("{");
  const end = response.lastIndexOf("}");
  if (start < 0 || end <= start) return null;

  try {
    return JSON.parse(response.slice(start, end + 1));
  } catch {
    return null;
  }
};

const getApproximateCoordinates = async (circuit) => {
  const location = getCircuitLocation(circuit);
  const response = await askGroq({
    system: `${CIRCUIT_GEOMETRY_PROMPT}\n${APPROXIMATE_GEOMETRY_INSTRUCTIONS}`,
    message: JSON.stringify({
      circuitName: getCircuitName(circuit),
      country: location.pais ?? location.country,
      city: location.ciudad ?? location.city,
      lengthKm: circuit.longitud ?? circuit.lengthKm,
      corners: circuit.corners,
      sectors: circuit.sectors,
      drsZones: circuit.drsZones,
    }),
    maxTokens: 3000,
    responseFormat: { type: "json_object" },
  });
  const geometry = parseGeometryResponse(response);
  const points = geometry?.track?.points;

  if (
    geometry?.geometryStatus !== "approximate"
    || !Array.isArray(points)
    || points.length < MIN_APPROXIMATE_POINTS
    || points.length > MAX_APPROXIMATE_POINTS
  ) {
    return null;
  }

  const coordinates = points.map((point) => (
    Array.isArray(point)
      ? { x: point[0], y: point[1] }
      : { x: point?.x, y: point?.y }
  ));
  if (
    !coordinates.every(({ x, y }) => Number.isFinite(x) && Number.isFinite(y))
    || new Set(coordinates.map(({ x, y }) => `${x},${y}`)).size < MIN_APPROXIMATE_POINTS
  ) {
    return null;
  }

  const rangeX = Math.max(...coordinates.map(({ x }) => x)) - Math.min(...coordinates.map(({ x }) => x));
  const rangeY = Math.max(...coordinates.map(({ y }) => y)) - Math.min(...coordinates.map(({ y }) => y));
  const diagonal = Math.hypot(rangeX, rangeY);
  const first = coordinates[0];
  const last = coordinates.at(-1);
  if (
    diagonal === 0
    || Math.hypot(first.x - last.x, first.y - last.y) > diagonal * 0.35
  ) {
    return null;
  }

  return {
    coordinates,
    confidence: geometry.confidence === "medium" ? "medium" : "low",
    limitations: Array.isArray(geometry.limitations)
      ? geometry.limitations.filter((item) => typeof item === "string")
      : [],
  };
};

export async function generateCircuitSVGForCircuit(circuit = {}) {
  const hasProvidedCoordinates = hasValidCoordinates(circuit.coordinates);
  const hasVerifiedGps = circuit.geometryStatus === "verified"
    && typeof circuit.geometrySource === "string"
    && circuit.geometrySource.includes("OpenF1/MultiViewer");

  if (hasProvidedCoordinates && hasVerifiedGps) {
    return {
      svg: generateCircuitSVG(circuit),
      hasCoordinates: true,
      geometryStatus: "verified",
      geometrySource: circuit.geometrySource,
    };
  }

  try {
    const meetings = await getMeetings();
    const matches = findMatchingMeetings(circuit, meetings);

    for (const meeting of matches.slice(0, 3)) {
      try {
        const track = await getTrackData(meeting);
        const coordinates = track.x.map((x, index) => ({ x, y: track.y[index] }));
        const circuitWithVerifiedTrack = {
          ...circuit,
          coordinates,
          corners: track.corners,
          geometryCornerCount: track.corners.length,
          geometryYear: track.year,
          geometryStatus: "verified",
          geometrySource: [
            "Geometría GPS verificada por OpenF1/MultiViewer.",
            `Fuente: ${meeting.circuit_info_url || `${MULTIVIEWER_CIRCUIT_URL}/${meeting.circuit_key}/${meeting.year}`}.`,
            `Evento: ${meeting.meeting_official_name || meeting.meeting_name}.`,
          ].join(" "),
        };

        return {
          svg: generateCircuitSVG(circuitWithVerifiedTrack),
          hasCoordinates: true,
          geometryStatus: "verified",
          geometrySource: circuitWithVerifiedTrack.geometrySource,
        };
      } catch (error) {
        console.warn(
          `[circuitSvgService] No se pudo verificar el trazado ${meeting.circuit_short_name} (${meeting.year}): ${error.message}`
        );
      }

      try {
        const officialMap = await getOfficialCircuitMap(meeting);
        if (officialMap) {
          const circuitWithOfficialMap = {
            ...circuit,
            ...(officialMap.vectorizedPath ? { geometryPath: officialMap.vectorizedPath } : {}),
            geometryStatus: "official-map",
            geometrySource: officialMap.source,
            geometryYear: officialMap.year,
            geometryCornerCount: circuit.geometryCornerCount
              ?? circuit.corners?.length
              ?? getOfficialTrack(circuit)?.cornerCount
              ?? 0,
          };
          return {
            svg: officialMap.vectorizedPath
              ? generateCircuitSVG(circuitWithOfficialMap)
              : generateCircuitSVG({ ...circuitWithOfficialMap, officialMap }),
            hasCoordinates: true,
            geometryStatus: "official-map",
            geometrySource: officialMap.source,
          };
        }
      } catch (error) {
        console.warn(
          `[circuitSvgService] No se pudo recuperar el mapa oficial de ${meeting.circuit_short_name} (${meeting.year}): ${error.message}`
        );
      }
    }
  } catch (error) {
    console.warn(`[circuitSvgService] No se pudo consultar el catálogo GPS: ${error.message}`);
  }

  const staticTrack = getOfficialTrack(circuit);
  if (staticTrack) {
    return {
      svg: generateCircuitSVG(circuit),
      hasCoordinates: true,
      geometryStatus: "official-map",
      geometrySource: staticTrack.sourceUrl,
    };
  }

  if (hasProvidedCoordinates) {
    const approximateCircuit = {
      ...circuit,
      geometryStatus: "approximate",
      geometrySource: "Coordenadas proporcionadas sin fuente GPS verificada.",
    };
    return {
      svg: generateCircuitSVG(approximateCircuit),
      hasCoordinates: true,
      geometryStatus: "approximate",
      geometrySource: approximateCircuit.geometrySource,
    };
  }

  try {
    const approximate = await getApproximateCoordinates(circuit);
    if (approximate) {
      const approximateCircuit = {
        ...circuit,
        coordinates: approximate.coordinates,
        geometryStatus: "approximate",
        geometrySource: [
          "Geometría aproximada a partir de la configuración conocida.",
          `Confianza: ${approximate.confidence}.`,
          approximate.limitations.length
            ? `Limitaciones: ${approximate.limitations.join(" ")}.`
            : "",
          "No verificada ni oficial.",
        ].filter(Boolean).join(" "),
      };
      return {
        svg: generateCircuitSVG(approximateCircuit),
        hasCoordinates: true,
        geometryStatus: "approximate",
        geometrySource: approximateCircuit.geometrySource,
      };
    }
  } catch (error) {
    console.warn(`[circuitSvgService] No se pudo generar una aproximación para ${getCircuitName(circuit)}: ${error.message}`);
  }

  return {
    svg: generateUnverifiedCircuitSVG(getCircuitName(circuit), circuit),
    hasCoordinates: false,
    geometryStatus: "unavailable",
    geometrySource: "No se pudo verificar ni generar una geometría específica.",
  };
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
