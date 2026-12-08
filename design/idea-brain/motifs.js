// Generated monochrome "sketch" faces (SVG data URIs). Zero network, never break.
// makeFace(motif, w, h, seed) -> data: URI sized to a tile's aspect ratio.
const INK = '#334155', SOFT = '#94A3B8', LINE = '#64748B', ACCENT = '#63B3ED';

function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const f = (n) => Math.round(n * 10) / 10;

// Each motif draws inside a (0,0)-(w,h) box already inset by the matte. `dark` selects the palette.
const M = {
  wireframe: (w, h, r) => {
    const pw = w * 0.34, ph = h * 0.74, px = w * 0.33, py = h * 0.13; let s = `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="14" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
    s += `<rect x="${px + 12}" y="${py + 22}" width="${pw - 24}" height="${ph * 0.28}" fill="none" stroke="${LINE}"/><path d="M${px + 12} ${py + 22}L${px + pw - 12} ${py + 22 + ph * 0.28}M${px + pw - 12} ${py + 22}L${px + 12} ${py + 22 + ph * 0.28}" stroke="${SOFT}"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${px + 12}" y="${py + ph * 0.42 + i * ph * 0.14}" width="${pw * (0.5 + r() * 0.4)}" height="${ph * 0.07}" rx="4" fill="none" stroke="${LINE}"/>`;
    for (let i = 0; i < 3; i++) { const y = h * (0.2 + i * 0.25); s += `<rect x="${w * 0.04}" y="${y}" width="${w * 0.2}" height="${h * 0.1}" fill="none" stroke="${SOFT}"/><path d="M${w * 0.24} ${y + h * 0.05}H${px}" stroke="${SOFT}" stroke-dasharray="4 4"/>`; s += `<rect x="${w * 0.76}" y="${y}" width="${w * 0.2}" height="${h * 0.1}" fill="none" stroke="${SOFT}"/><path d="M${px + pw} ${y + h * 0.05}H${w * 0.76}" stroke="${SOFT}" stroke-dasharray="4 4"/>`; }
    return s;
  },
  line: (w, h, r, d) => {
    let p = '', y = h * 0.6; const n = 14; const pts = [];
    for (let i = 0; i <= n; i++) { y = Math.max(h * 0.18, Math.min(h * 0.78, y + (r() - 0.55) * h * 0.2)); pts.push([w * 0.08 + (w * 0.84 * i) / n, y]); }
    p = pts.map((q, i) => (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1])).join('');
    let s = ''; for (let i = 0; i < 5; i++) s += `<path d="M${w * 0.08} ${h * (0.2 + i * 0.15)}H${w * 0.92}" stroke="${d ? '#334155' : '#E2E8F0'}"/>`;
    s += `<path d="${p}L${w * 0.92} ${h * 0.82}L${w * 0.08} ${h * 0.82}Z" fill="${d ? 'rgba(147,197,253,.14)' : 'rgba(100,116,139,.10)'}"/><path d="${p}" fill="none" stroke="${d ? '#DBEAFE' : INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
    pts.filter((_, i) => i % 3 === 0).forEach((q) => (s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="${d ? '#0A0E16' : '#fff'}" stroke="${d ? ACCENT : INK}" stroke-width="2"/>`));
    return s;
  },
  bars: (w, h, r, d) => {
    let s = '', n = 7; for (let i = 0; i < n; i++) { const bh = h * (0.2 + r() * 0.55), bw = (w * 0.76) / n; s += `<rect x="${f(w * 0.12 + i * bw + 3)}" y="${f(h * 0.82 - bh)}" width="${f(bw - 8)}" height="${f(bh)}" fill="${i === 4 ? (d ? ACCENT : INK) : 'none'}" stroke="${d ? '#CBD5E1' : INK}" stroke-width="2"/>`; }
    return s + `<path d="M${w * 0.1} ${h * 0.82}H${w * 0.92}M${w * 0.1} ${h * 0.14}V${h * 0.82}" stroke="${d ? '#94A3B8' : LINE}" stroke-width="2"/>`;
  },
  iso: (w, h, r, d) => {
    const u = Math.min(w, h) / 9, cx = w / 2, cy = h * 0.62; let s = '';
    for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) {
      const hh = u * (0.3 + r() * (gx + gy === 3 ? 3.2 : 1.6)), x = cx + (gx - gy) * u, y = cy + (gx + gy) * u * 0.5 - u * 1.6;
      const top = `${f(x)},${f(y - hh)} ${f(x + u)},${f(y - hh + u / 2)} ${f(x)},${f(y - hh + u)} ${f(x - u)},${f(y - hh + u / 2)}`;
      s += `<polygon points="${f(x - u)},${f(y - hh + u / 2)} ${f(x)},${f(y - hh + u)} ${f(x)},${f(y + u)} ${f(x - u)},${f(y + u / 2)}" fill="${d ? '#1E293B' : '#E2E8F0'}" stroke="${d ? '#CBD5E1' : INK}"/><polygon points="${f(x + u)},${f(y - hh + u / 2)} ${f(x)},${f(y - hh + u)} ${f(x)},${f(y + u)} ${f(x + u)},${f(y + u / 2)}" fill="${d ? '#0F172A' : '#CBD5E1'}" stroke="${d ? '#CBD5E1' : INK}"/><polygon points="${top}" fill="${d ? '#475569' : '#fff'}" stroke="${d ? '#CBD5E1' : INK}"/>`;
    }
    return s;
  },
  flow: (w, h, r, d) => {
    const c = d ? '#CBD5E1' : INK; const bw = w * 0.24, bh = h * 0.16; const nodes = [[0.06, 0.42], [0.38, 0.14], [0.38, 0.68], [0.7, 0.42]]; let s = '';
    [[0, 1], [0, 2], [1, 3], [2, 3]].forEach(([a, b]) => { const A = nodes[a], B = nodes[b]; s += `<path d="M${f(w * (A[0]) + bw)} ${f(h * A[1] + bh / 2)}C${f(w * (A[0] + 0.2))} ${f(h * A[1] + bh / 2)} ${f(w * (B[0] - 0.08))} ${f(h * B[1] + bh / 2)} ${f(w * B[0])} ${f(h * B[1] + bh / 2)}" fill="none" stroke="${c}" stroke-width="2" marker-end="url(#ar)"/>`; });
    nodes.forEach((n, i) => (s += `<rect x="${w * n[0]}" y="${h * n[1]}" width="${bw}" height="${bh}" rx="8" fill="${i === 3 ? (d ? ACCENT : '#fff') : 'none'}" stroke="${c}" stroke-width="2"/><path d="M${w * n[0] + 10} ${h * n[1] + bh * 0.4}h${bw * 0.5}M${w * n[0] + 10} ${h * n[1] + bh * 0.7}h${bw * 0.3}" stroke="${d && i === 3 ? '#0A0E16' : SOFT}" stroke-width="2"/>`));
    return `<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L7 4L0 8Z" fill="${c}"/></marker></defs>` + s;
  },
  funnel: (w, h, r, d) => {
    let s = '', n = 5, c = d ? '#CBD5E1' : INK; for (let i = 0; i < n; i++) { const t = i / n, bw = w * (0.78 - i * 0.13), y = h * (0.12 + i * 0.16); s += `<rect x="${f((w - bw) / 2)}" y="${f(y)}" width="${f(bw)}" height="${f(h * 0.12)}" rx="6" fill="${i === n - 1 ? (d ? ACCENT : INK) : 'none'}" stroke="${c}" stroke-width="2"/><path d="M${f(w / 2 - bw * 0.3)} ${f(y + h * 0.06)}h${f(bw * (0.3 - t * 0.2))}" stroke="${i === n - 1 ? '#fff' : SOFT}" stroke-width="2"/>`; }
    return s;
  },
  kanban: (w, h, r, d) => {
    let s = ''; const c = d ? '#CBD5E1' : INK; for (let i = 0; i < 3; i++) { const x = w * (0.06 + i * 0.31); s += `<rect x="${x}" y="${h * 0.1}" width="${w * 0.27}" height="${h * 0.8}" rx="8" fill="none" stroke="${c}" stroke-width="2"/><path d="M${x + 10} ${h * 0.18}h${w * 0.12}" stroke="${c}" stroke-width="3"/>`; const k = 2 + Math.floor(r() * 3); for (let j = 0; j < k; j++) s += `<rect x="${x + 8}" y="${h * (0.25 + j * 0.2)}" width="${w * 0.27 - 16}" height="${h * 0.15}" rx="5" fill="${j === 0 && i === 1 ? (d ? ACCENT : '#fff') : 'none'}" stroke="${SOFT}" stroke-width="1.5"/>`; }
    return s;
  },
  ab: (w, h, r, d) => {
    const c = d ? '#CBD5E1' : INK; let s = ''; ['A', 'B'].forEach((l, i) => { const x = w * (0.1 + i * 0.44), v = i ? 0.62 : 0.42; s += `<rect x="${x}" y="${h * 0.12}" width="${w * 0.36}" height="${h * 0.76}" rx="10" fill="none" stroke="${c}" stroke-width="2"/><text x="${x + 14}" y="${h * 0.24}" font-family="Inter,sans-serif" font-size="${h * 0.09}" font-weight="700" fill="${c}">${l}</text><rect x="${x + 14}" y="${h * (0.84 - v * 0.8)}" width="${w * 0.36 - 28}" height="${h * v * 0.8 - h * 0.1}" fill="${i ? (d ? ACCENT : INK) : 'none'}" stroke="${c}" stroke-width="2"/>`; });
    return s;
  },
  journey: (w, h, r, d) => {
    const c = d ? '#CBD5E1' : INK; let s = `<path d="M${w * 0.06} ${h * 0.7}C${w * 0.25} ${h * 0.1} ${w * 0.4} ${h * 0.95} ${w * 0.6} ${h * 0.45}S${w * 0.85} ${h * 0.25} ${w * 0.94} ${h * 0.5}" fill="none" stroke="${c}" stroke-width="2.5"/>`;
    [[0.06, 0.7], [0.33, 0.52], [0.6, 0.45], [0.94, 0.5]].forEach(([x, y], i) => (s += `<circle cx="${w * x}" cy="${h * y}" r="${h * 0.045}" fill="${i === 2 ? (d ? ACCENT : INK) : d ? '#0A0E16' : '#fff'}" stroke="${c}" stroke-width="2.5"/><path d="M${w * x} ${h * y + h * 0.07}v${h * 0.1}" stroke="${SOFT}"/>`));
    return s;
  },
  device: (w, h, r, d) => {
    const c = d ? '#CBD5E1' : INK, rw = w * 0.56, rh = h * 0.3, x = (w - rw) / 2, y = h * 0.36;
    return `<ellipse cx="${w / 2}" cy="${y + rh + 12}" rx="${rw * 0.55}" ry="9" fill="rgba(15,23,42,.12)"/><rect x="${x}" y="${y}" width="${rw}" height="${rh}" rx="${rh / 2}" fill="${d ? '#1E293B' : '#fff'}" stroke="${c}" stroke-width="3"/><rect x="${x + rw * 0.12}" y="${y + rh * 0.25}" width="${rw * 0.34}" height="${rh * 0.5}" rx="8" fill="${d ? '#0A0E16' : '#E2E8F0'}" stroke="${c}"/><circle cx="${x + rw * 0.74}" cy="${y + rh / 2}" r="${rh * 0.2}" fill="none" stroke="${c}" stroke-width="2"/><path d="M${x + rw * 0.2} ${y - 18}h${rw * 0.6}M${x} ${y + rh + 26}h${rw}" stroke="${SOFT}" stroke-dasharray="3 5"/>`;
  },
  radar: (w, h, r, d) => {
    const c = d ? '#CBD5E1' : INK, cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36; let s = '';
    for (let k = 1; k <= 3; k++) s += `<polygon points="${[0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 3) * i - Math.PI / 2; return f(cx + (R * k / 3) * Math.cos(a)) + ',' + f(cy + (R * k / 3) * Math.sin(a)); }).join(' ')}" fill="none" stroke="${d ? '#334155' : '#CBD5E1'}"/>`;
    const pts = [0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 3) * i - Math.PI / 2, v = 0.4 + r() * 0.6; return f(cx + R * v * Math.cos(a)) + ',' + f(cy + R * v * Math.sin(a)); }).join(' ');
    return s + `<polygon points="${pts}" fill="${d ? 'rgba(99,179,237,.25)' : 'rgba(51,65,85,.12)'}" stroke="${d ? ACCENT : c}" stroke-width="2.5"/>`;
  },
  heat: (w, h, r, d) => {
    let s = '', cols = 7, rows = 5, cw = (w * 0.8) / cols, ch = (h * 0.7) / rows; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const v = Math.max(0.08, 1 - x * 0.13 - y * 0.04 + (r() - 0.5) * 0.3); s += `<rect x="${f(w * 0.1 + x * cw + 1.5)}" y="${f(h * 0.15 + y * ch + 1.5)}" width="${f(cw - 3)}" height="${f(ch - 3)}" rx="3" fill="${d ? ACCENT : INK}" opacity="${f(v) * 0.9}"/>`; }
    return s;
  },
};
const DARK = new Set(['line', 'radar', 'heat', 'flow']);

export const MOTIFS = Object.keys(M);

export function makeFace(motif, w, h, seed = 1, dark = DARK.has(motif) && seed % 2 === 0) {
  const W = 400, H = Math.round((400 * h) / w), m = Math.round(W * 0.05), draw = M[motif] || M.line;
  const body = draw(W - m * 2, H - m * 2, rng(seed * 7919 + motif.length), dark);
  const bg = dark ? '#0A0E16' : '#F1F5F9';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="g" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="${dark ? '#1E293B' : '#FFFFFF'}"/><stop offset="1" stop-color="${dark ? '#0A0E16' : '#E2E8F0'}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="${bg}"/><rect x="${m / 2}" y="${m / 2}" width="${W - m}" height="${H - m}" fill="url(#g)" stroke="${dark ? '#334155' : '#CBD5E1'}"/><g transform="translate(${m} ${m})" fill="none" stroke-linecap="round">${body}</g></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
