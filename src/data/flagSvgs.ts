/**
 * Clean, 100% offline 3:2 (90x60) SVG flag builders for Matheus Henrique's 100-country Flag Quiz.
 */

export function svgWrap(inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60">${inner}</svg>`;
}

/** 5-pointed star polygon helper */
export function starSvg(cx: number, cy: number, rOuter: number, fill: string, rInner?: number): string {
  const ri = rInner ?? rOuter * 0.4;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (-90 + i * 36) * (Math.PI / 180);
    const r = i % 2 === 0 ? rOuter : ri;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}

/** Crescent moon helper (outer circle minus offset inner circle in bg color) */
export function crescentSvg(
  cx: number,
  cy: number,
  r: number,
  fill: string,
  cutFill: string,
  offsetX?: number
): string {
  const ox = offsetX ?? r * 0.34;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${(cx + ox).toFixed(2)}" cy="${cy}" r="${(r * 0.8).toFixed(2)}" fill="${cutFill}"/>`;
}

/** Equal horizontal bands (with optional overlay SVG) */
export function hStripes(colors: readonly string[], overlay = ''): string {
  const h = 60 / colors.length;
  const rects = colors
    .map((c, i) => `<rect y="${(i * h).toFixed(2)}" width="90" height="${(h + 0.3).toFixed(2)}" fill="${c}"/>`)
    .join('');
  return svgWrap(rects + overlay);
}

/** Custom-weight horizontal bands */
export function hWeightedStripes(bands: ReadonlyArray<[string, number]>, overlay = ''): string {
  const total = bands.reduce((sum, [, w]) => sum + w, 0);
  let y = 0;
  const rects = bands
    .map(([c, w]) => {
      const h = (w / total) * 60;
      const r = `<rect y="${y.toFixed(2)}" width="90" height="${(h + 0.3).toFixed(2)}" fill="${c}"/>`;
      y += h;
      return r;
    })
    .join('');
  return svgWrap(rects + overlay);
}

/** Equal vertical bands (with optional overlay SVG) */
export function vStripes(colors: readonly string[], overlay = ''): string {
  const w = 90 / colors.length;
  const rects = colors
    .map((c, i) => `<rect x="${(i * w).toFixed(2)}" width="${(w + 0.3).toFixed(2)}" height="60" fill="${c}"/>`)
    .join('');
  return svgWrap(rects + overlay);
}

/** Nordic cross (single or fimbriated two-color cross) */
export function nordicCross(bg: string, crossColor: string, innerColor?: string): string {
  const outer = `<rect width="90" height="60" fill="${bg}"/><rect x="24" width="13" height="60" fill="${crossColor}"/><rect y="23.5" width="90" height="13" fill="${crossColor}"/>`;
  const inner = innerColor
    ? `<rect x="27" width="7" height="60" fill="${innerColor}"/><rect y="26.5" width="90" height="7" fill="${innerColor}"/>`
    : '';
  return svgWrap(outer + inner);
}

/** Horizontal bands with a left hoist triangle */
export function hoistTriangle(
  stripes: readonly string[],
  triColor: string,
  triOverlay = '',
  triTipX = 38
): string {
  const h = 60 / stripes.length;
  const rects = stripes
    .map((c, i) => `<rect y="${(i * h).toFixed(2)}" width="90" height="${(h + 0.3).toFixed(2)}" fill="${c}"/>`)
    .join('');
  const tri = `<polygon points="0,0 ${triTipX},30 0,60" fill="${triColor}"/>`;
  return svgWrap(rects + tri + triOverlay);
}

/** Mini Union Jack canton at (0, 0, w, h) */
export function unionJackCanton(w = 42, h = 28): string {
  const cx = w / 2;
  const cy = h / 2;
  return `<rect width="${w}" height="${h}" fill="#012169"/><path d="M0,0 L${w},${h} M${w},0 L0,${h}" stroke="#FFFFFF" stroke-width="5"/><path d="M0,0 L${w},${h} M${w},0 L0,${h}" stroke="#C8102E" stroke-width="2.4"/><path d="M${cx},0 V${h} M0,${cy} H${w}" stroke="#FFFFFF" stroke-width="7.2"/><path d="M${cx},0 V${h} M0,${cy} H${w}" stroke="#C8102E" stroke-width="4"/>`;
}

/** Full Union Jack (United Kingdom) */
export function fullUnionJack(): string {
  return svgWrap(
    `<rect width="90" height="60" fill="#012169"/><path d="M0,0 L90,60 M90,0 L0,60" stroke="#FFFFFF" stroke-width="11"/><path d="M0,0 L90,60 M90,0 L0,60" stroke="#C8102E" stroke-width="5"/><path d="M45,0 V60 M0,30 H90" stroke="#FFFFFF" stroke-width="16"/><path d="M45,0 V60 M0,30 H90" stroke="#C8102E" stroke-width="9"/>`
  );
}

/** Small heraldic shield helper */
export function shieldEmblem(cx: number, cy: number, fill: string, stroke: string, inner = ''): string {
  const x = cx - 6;
  const y = cy - 7;
  return `<path d="M${x},${y} h12 v8 c0,4 -6,7 -6,7 c0,0 -6,-3 -6,-7 z" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>${inner}`;
}
