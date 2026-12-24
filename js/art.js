// Eight original flash designs, drawn in a box 100 units wide. Line art uses currentColor so it can be stencil violet or finished black.
const f = (n) => +n.toFixed(2);
const bez = (p, u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]); };
/** A stroke that swells and thins like a needle line: from width a, through b, to c. */
function taper(p, a, b, c, n = 22) { const L = [], R = []; for (let i = 0; i <= n; i++) { const u = i / n, q = bez(p, u), z = bez(p, Math.min(1, u + .01)), y = bez(p, Math.max(0, u - .01)), dx = z[0] - y[0], dy = z[1] - y[1], m = Math.hypot(dx, dy) || 1, w = (u < .4 ? a + (b - a) * Math.sin(u / .4 * Math.PI / 2) : c + (b - c) * Math.cos((u - .4) / .6 * Math.PI / 2)) / 2; L.push([q[0] - dy / m * w, q[1] + dx / m * w]); R.unshift([q[0] + dy / m * w, q[1] - dx / m * w]); } return 'M' + [...L, ...R].map((q) => q.map(f).join(' ')).join('L') + 'Z'; }
const line = (d, w = .7) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, c = 'currentColor') => `<path d="${d}" fill="${c}"/>`;
const ink = (d, c, w = 1.5) => `<path d="${d}" class="col" fill="${c}" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const at = (x, y, r, s, body) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${s})">${body}</g>`;
const mirror = (body) => body + `<g transform="matrix(-1 0 0 1 100 0)">${body}</g>`;
const dots = (list) => `<path d="${list.map(([x, y]) => `M${f(x)} ${f(y)}h.01`).join('')}" stroke="currentColor" stroke-width=".8" stroke-linecap="round"/>`;

function lavender() {
  let s = '';
  const stem = (p, buds, k) => { s += fill(taper(p, .5, .9, .3)); for (let i = 0; i < buds; i++) { const u = .42 + .56 * (i / (buds - 1)), q = bez(p, u), z = bez(p, Math.min(1, u + .01)), a = Math.atan2(z[1] - q[1], z[0] - q[0]) * 57.3 + 90, m = k * (1.05 - .5 * (i / buds)); for (const [r, d] of [[-52, 1], [52, 1], [-20, .9], [20, .9]]) s += at(q[0], q[1], a + r, m * d, line('M0 0C-2.300 -2 -2.100 -5.500 0 -7.500C2.100 -5.500 2.300 -2 0 0M0 -2V-5.200', .62)); } };
  stem([[52, 236], [47, 170], [58, 90], [49, 10]], 13, 1.5); stem([[52, 226], [42, 180], [26, 130], [23, 62]], 10, 1.25); stem([[53, 230], [60, 185], [74, 140], [80, 88]], 9, 1.2);
  for (const [x, y, r, k] of [[50, 190, -58, 1], [53, 178, 50, 1.1], [51, 208, 64, .9]]) s += at(x, y, r, k, line('M0 0C-4 -8 -3 -20 0 -27C3 -20 4 -8 0 0M0 0V-24', .65));
  return s;
}
function ginkgo() {
  const fan = () => { let d = line('M0 0C-3 -9 -14 -15 -23 -22C-20 -31 -10 -37 -2.500 -36C-1.500 -32 -1 -28 0 -24C1 -28 1.500 -32 2.500 -36C10 -37 20 -31 23 -22C14 -15 3 -9 0 0Z', .8); for (let i = 0; i < 9; i++) { const x = -20 + i * 5, k = Math.abs(i - 4); if (i !== 4) d += line(`M${f(x * .06)} -4Q${f(x * .4)} ${f(-15 + k * .7)} ${f(x * .93)} ${f(-32 + k * 2)}`, .42); } return d + line('M0 0C1 7 0 13 -3 20', .9); };
  return fill(taper([[8, 118], [34, 100], [52, 70], [92, 30]], 2, 1.7, .6)) + at(34, 62, -34, .95, fan()) + at(69, 34, 8, .82, fan()) + at(66, 92, 74, .8, fan()) + at(25, 90, -88, .52, fan()) + at(90, 20, 38, .45, fan());
}
function moth() {
  const R = '#b3202c', O = '#c98a2b', B = '#2f5d62', C = '#e6d9bd';
  const wing = ink('M50 30C56 12 78 2 97 6C99 20 90 38 74 45C66 48 57 45 51 40Z', R, 1.7) + ink('M57 31C64 18 78 11 91 11C90 21 83 31 72 37C66 39 60 37 57 31Z', O, 1.1) + ink('M76 21a6 6 0 1 0 .1 0Z', C, 1.2) + fill('M76 24.500a2.700 2.700 0 1 0 .1 0Z') + ink('M51 43C60 45 73 47 82 56C82 68 72 77 62 74C56 72 51 60 50 50Z', B, 1.7) + ink('M57 50C64 51 71 55 74 60C72 67 66 70 62 68C58 65 56 57 57 50Z', O, 1.1) + line('M64 55l3 8M69 57l1 6', .9) + line('M91 11l5 -3M84 26l6 3M88 20l6 1', .9) + fill(taper([[51, 24], [54, 14], [62, 6], [68, 9]], .5, 1.6, .4)) + [0, 1, 2, 3, 4].map((i) => line(`M${f(54 + i * 2.6)} ${f(17 - i * 2.2)}l${f(2.4 - i * .5)} ${f(3 - i * .1)}`, .6)).join('');
  return mirror(wing) + ink('M50 22C54 22 55.500 28 55 34C54.500 44 54 58 50 72C46 58 45.500 44 45 34C44.500 28 46 22 50 22Z', C, 1.7) + [38, 44, 50, 56, 62].map((y) => line(`M${46 + (y - 38) * .08} ${y}Q50 ${y + 2.5} ${54 - (y - 38) * .08} ${y}`, 1)).join('') + fill('M48 27a1 1.300 0 1 0 .1 0ZM52 27a1 1.300 0 1 0 .1 0Z');
}
function dagger() {
  const R = '#b3202c', G = '#c98a2b', S = '#d5dde0', B = '#2f5d62';
  return ink('M50 176L42.500 158V62H57.500V158Z', S, 1.7) + line('M50 66V170', 1) + ink('M50 150C18 126 8 106 14 90C19 77 38 76 50 92C62 76 81 77 86 90C92 106 82 126 50 150Z', R, 2) + line('M22 92C24 86 30 84 35 86M20 100v3', 1.4) + ink('M50 92L43.500 78V62H56.500V78Z', S, 1.6) + line('M50 64V88', 1) + ink('M26 58C24 52 28 47 34 49L50 53L66 49C72 47 76 52 74 58C71 63 65 61 61 60H39C35 61 29 63 26 58Z', G, 1.7) + ink('M44 50L43 24H57L56 50Z', B, 1.7) + [28, 33, 38, 43].map((y) => line(`M43.500 ${y + 3}L56.500 ${y}`, 1.1)).join('') + ink('M50 8a8.500 8.500 0 1 0 .1 0Z', G, 1.7) + ink('M50 13a3.500 3.500 0 1 0 .1 0Z', R, 1.2) + ink('M58 150C62 154 63 159 60 163C56 160 56 155 58 150Z', R, 1.3) + ink('M12 128C26 138 74 138 88 128L95 137C90 141 90 144 92 149C72 157 28 157 8 149C10 144 10 141 5 137Z', '#e6d9bd', 1.7) + line('M22 142C38 147 62 147 78 142', 1) + line('M30 138v2M70 138v2', 1);
}
function peak() {
  let s = line('M50 4a46 46 0 1 0 .1 0Z', .9) + line('M50 9a41 41 0 1 0 .1 0Z', .4) + line('M9.500 62L36 26L48 44L60 30L90.500 62', 1) + line('M36 26L31 40L37 46L33 56L39 62M60 30L57 42L63 48L60 62', .5) + line('M64 17a7 7 0 1 0 .1 0Z', .8) + line('M10 66H90M13 70.500H87M17.500 75H82.500M24 79.500H76M33 84H67', .55), d = [];
  for (let i = 0; i < 150; i++) { const x = 37 + (i * 7.31 % 12), y = 34 + (i * 3.77 % 27); if (y > 28 + (x - 36) * 1.45 && y < 61 && i % 5) d.push([x, y]); const X = 61 + (i * 5.13 % 24), Y = 36 + (i * 4.41 % 25); if (Y > 33 + (X - 60) * 1.02 && Y < 61 && i % 4) d.push([X, Y]); }
  s += dots(d) + line('M50 100V122M50 -0V-10', .6) + fill('M50 122l1.600 3.500l-1.600 3.500l-1.600 -3.500Z') + [0, 1, 2].map((i) => fill(`M${36 + i * 14} 108a.9 .9 0 1 0 .1 0Z`)).join(''); return s;
}
function mandala() {
  let s = ''; const ring = (n, body, off = 0) => { for (let i = 0; i < n; i++) s += `<g transform="rotate(${f(360 / n * (i + off))} 50 50)">${body}</g>`; };
  ring(8, line('M50 44C45 38 45 31 50 26C55 31 55 38 50 44Z', .8)); ring(8, line('M50 30C47 27 47.500 24 50 21C52.500 24 53 27 50 30', .5), .5);
  ring(16, line('M44.500 21C46 14 54 14 55.500 21', .7)); ring(16, line('M50 15.500C46 11 47 6 50 2C53 6 54 11 50 15.500ZM50 13V7', .7), .5); ring(16, fill('M50 11.500a1 1 0 1 0 .1 0Z')); ring(48, fill('M50 23.300a.35 .35 0 1 0 .1 0Z')); ring(8, dots([[50, 40], [50, 37], [50, 34], [50, 31]]));
  return s + line('M50 20.500a29.500 29.500 0 1 0 .1 0Z', .5) + line('M50 43.500a6.500 6.500 0 1 0 .1 0Z', .8) + fill('M50 47.500a2.500 2.500 0 1 0 .1 0Z');
}
function thorn() {
  const T = (p, w) => fill(taper(p, .2, w, .15, 26));
  return mirror(T([[50, 4], [54, 50], [46, 70], [72, 92]], 3.6) + T([[51, 40], [70, 56], [88, 44], [94, 16]], 4) + T([[60, 52], [68, 62], [84, 66], [97, 58]], 2.6) + T([[50, 74], [66, 92], [90, 96], [84, 128]], 4.6) + T([[74, 94], [84, 90], [92, 82], [96, 72]], 2.4) + T([[82, 108], [90, 110], [95, 118], [97, 130]], 2.2) + T([[72, 130], [56, 118], [44, 140], [50, 208]], 4) + T([[50, 108], [60, 128], [76, 142], [73, 172]], 3.4) + T([[66, 142], [76, 142], [86, 150], [88, 162]], 2) + T([[50, 150], [57, 162], [62, 178], [58, 194]], 2) + T([[52, 24], [58, 30], [64, 30], [68, 22]], 1.8)) + fill('M50 82L53.500 92L50 104L46.500 92Z') + fill('M50 0L51 16L50 34L49 16Z');
}
function wing() {
  const T = (p, w) => fill(taper(p, .2, w, .12, 26));
  return mirror(T([[50, 34], [64, 14], [82, 20], [99, 2]], 2.9) + T([[53, 30], [66, 28], [82, 34], [97, 18]], 2.2) + T([[52, 35], [64, 40], [78, 44], [92, 34]], 1.900) + T([[50, 36], [60, 48], [72, 52], [83, 47]], 1.600) + T([[70, 19], [73, 12], [80, 8], [86, 8]], 1.200) + T([[78, 31], [84, 28], [90, 27], [95, 29]], 1) + T([[50, 40], [56, 52], [60, 60], [54, 72]], 1.800) + T([[57, 26], [58, 16], [55, 8], [51, 2]], 1.500) + T([[62, 42], [66, 50], [66, 56], [62, 62]], 1)) + fill('M50 16L52 34L50 62L48 34Z');
}
// w and h are the drawing's own box. detail drives price and time.
export const DESIGNS = [
  { id: 'lavender', zh: '薰衣草', en: 'Lavender', style: 'fine', box: [8, 0, 86, 240], detail: 15, art: lavender() },
  { id: 'ginkgo', zh: '银杏枝', en: 'Ginkgo branch', style: 'fine', box: [2, 4, 98, 118], detail: 13, art: ginkgo() },
  { id: 'moth', zh: '夜蛾', en: 'Night moth', style: 'neo', box: [0, 2, 100, 78], detail: 21, art: moth() },
  { id: 'dagger', zh: '匕首与心', en: 'Dagger and heart', style: 'neo', box: [3, 5, 94, 173], detail: 20, art: dagger() },
  { id: 'peak', zh: '月下山', en: 'Moon over peaks', style: 'geo', box: [2, -12, 96, 143], detail: 14, art: peak() },
  { id: 'mandala', zh: '十六瓣', en: 'Sixteen petals', style: 'geo', box: [0, 0, 100, 100], detail: 18, art: mandala() },
  { id: 'thorn', zh: '荆棘符', en: 'Thorn sigil', style: 'cyber', box: [1, -2, 98, 212], detail: 16, art: thorn() },
  { id: 'wing', zh: '断翼符', en: 'Broken wing sigil', style: 'cyber', box: [0, 0, 100, 74], detail: 15, art: wing() },
];
export const STYLES = { fine: ['细线植物', 'Fine-line botanical'], neo: ['新传统', 'Neo-traditional'], geo: ['几何点刺', 'Geometric dotwork'], cyber: ['赛博符文', 'Cyber-sigilism'] };
export const design = (id) => DESIGNS.find((d) => d.id === id);
/** Real size in cm. `cm` is always the longer side. */
export const realSize = (d, cm) => { const [, , w, h] = d.box, k = cm / Math.max(w, h); return [w * k, h * k]; };
export const flash = (d) => `<svg viewBox="${d.box.join(' ')}" aria-hidden="true">${d.art}</svg>`;
