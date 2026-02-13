const SUITS = Object.freeze(["heart", "diamond", "club", "spade"]);
const RANKS = Object.freeze(["A", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
const THEMES = Object.freeze([
  Object.freeze({
    name: "mint",
    bg: "#BDEEE6",
    stripe: "#F9C8DE",
    stroke: "#5B57A6",
    symbol: "#6AC4B8",
    accent: "#FA7FB0"
  }),
  Object.freeze({
    name: "peach",
    bg: "#FBE7C8",
    stripe: "#FFD9E8",
    stroke: "#5B57A6",
    symbol: "#F29BAC",
    accent: "#66CDE4"
  }),
  Object.freeze({
    name: "sky",
    bg: "#CDEBFF",
    stripe: "#E3D6FF",
    stroke: "#5B57A6",
    symbol: "#7DC9F0",
    accent: "#FF9FBF"
  }),
  Object.freeze({
    name: "cream",
    bg: "#FFF5D7",
    stripe: "#CFF4E8",
    stroke: "#5B57A6",
    symbol: "#9CC8A3",
    accent: "#F58EAB"
  })
]);

const uriCache = new Map();

function parsePairIndex(pairId) {
  const match = /^pair-(\d+)$/.exec(pairId ?? "");
  return match ? Number(match[1]) : NaN;
}

function getSuitMarkup(suit, color) {
  switch (suit) {
    case "heart":
      return `<path d="M60 82 C84 66, 96 52, 96 38 C96 24, 85 14, 72 14 C66 14, 62 17, 60 22 C58 17, 54 14, 48 14 C35 14, 24 24, 24 38 C24 52, 36 66, 60 82 Z" fill="${color}" stroke="#5B57A6" stroke-width="3" stroke-linejoin="round"/>`;
    case "diamond":
      return `<path d="M60 12 L95 48 L60 84 L25 48 Z" fill="${color}" stroke="#5B57A6" stroke-width="3" stroke-linejoin="round"/>`;
    case "club":
      return `<circle cx="60" cy="30" r="16" fill="${color}" stroke="#5B57A6" stroke-width="3"/><circle cx="42" cy="50" r="16" fill="${color}" stroke="#5B57A6" stroke-width="3"/><circle cx="78" cy="50" r="16" fill="${color}" stroke="#5B57A6" stroke-width="3"/><path d="M60 54 L72 84 H48 Z" fill="${color}" stroke="#5B57A6" stroke-width="3" stroke-linejoin="round"/>`;
    case "spade":
      return `<path d="M60 12 C36 28, 24 42, 24 56 C24 69, 34 78, 46 78 C53 78, 57 75, 60 69 C63 75, 67 78, 74 78 C86 78, 96 69, 96 56 C96 42, 84 28, 60 12 Z" fill="${color}" stroke="#5B57A6" stroke-width="3" stroke-linejoin="round"/><path d="M60 68 L72 92 H48 Z" fill="${color}" stroke="#5B57A6" stroke-width="3" stroke-linejoin="round"/>`;
    default:
      return `<circle cx="60" cy="48" r="20" fill="${color}" stroke="#5B57A6" stroke-width="3"/>`;
  }
}

function getDoodleLines(stroke) {
  return `<path d="M16 18 Q22 12, 30 16" stroke="${stroke}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M90 16 Q98 22, 94 30" stroke="${stroke}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M14 142 Q22 150, 32 146" stroke="${stroke}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M90 146 Q98 140, 94 132" stroke="${stroke}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}

function getCornerBadge(rank, suitMarkup, theme) {
  return `<g transform="translate(16 26)"><text x="0" y="0" fill="${theme.stroke}" font-family="'Trebuchet MS', 'Comic Sans MS', sans-serif" font-size="18" font-weight="800">${rank}</text><g transform="translate(-7 9) scale(0.16)">${suitMarkup}</g></g>`;
}

function getCenterRankBadge(rank, suitMarkup, theme) {
  return `<g transform="translate(24 60)"><rect x="0" y="0" width="72" height="42" rx="13" fill="#FFFFFF" fill-opacity="0.84" stroke="${theme.stroke}" stroke-opacity="0.56" stroke-width="2"/><text x="36" y="29" text-anchor="middle" fill="${theme.stroke}" font-family="'Trebuchet MS', 'Comic Sans MS', sans-serif" font-size="32" font-weight="800">${rank}</text><g transform="translate(25 23) scale(0.12)">${suitMarkup}</g></g>`;
}

export function getCardArtSpec(pairId) {
  const index = parsePairIndex(pairId);
  if (!Number.isInteger(index) || index < 0) {
    return {
      suit: SUITS[0],
      rank: RANKS[0],
      theme: THEMES[0]
    };
  }
  return {
    suit: SUITS[index % SUITS.length],
    rank: RANKS[index % RANKS.length],
    theme: THEMES[index % THEMES.length]
  };
}

function buildSvg(spec) {
  const suitCenter = getSuitMarkup(spec.suit, spec.theme.symbol);
  const suitCorner = getSuitMarkup(spec.suit, spec.theme.accent);
  const cornerTop = getCornerBadge(spec.rank, suitCorner, spec.theme);
  const cornerBottom = `<g transform="translate(120 160) rotate(180)">${cornerTop}</g>`;
  const centerRank = getCenterRankBadge(spec.rank, suitCorner, spec.theme);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" role="img" aria-label="card-art"><rect x="7" y="7" width="106" height="146" rx="18" fill="#FCFCFD" stroke="${spec.theme.stroke}" stroke-width="5"/><rect x="14" y="14" width="92" height="132" rx="14" fill="${spec.theme.bg}" opacity="0.75"/><path d="M14 14 H106 V80 H14 Z" fill="${spec.theme.stripe}" opacity="0.52"/><path d="M22 24 H98 V136 H22 Z" fill="none" stroke="${spec.theme.stroke}" stroke-opacity="0.4" stroke-width="2" stroke-dasharray="5 5"/><g transform="translate(0 30)" opacity="0.24">${suitCenter}</g>${centerRank}${cornerTop}${cornerBottom}${getDoodleLines(spec.theme.stroke)}<circle cx="96" cy="34" r="4" fill="${spec.theme.accent}"/><circle cx="24" cy="126" r="4" fill="${spec.theme.accent}"/></svg>`;
}

export function getCardArtDataUri(pairId) {
  if (uriCache.has(pairId)) {
    return uriCache.get(pairId);
  }
  const spec = getCardArtSpec(pairId);
  const svg = buildSvg(spec);
  const uri = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  uriCache.set(pairId, uri);
  return uri;
}
