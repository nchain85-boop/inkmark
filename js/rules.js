// Price, time and diary. No page code, so the tests can run it directly.
import { design, realSize } from './art.js';
import { ZONES } from './body.js';
import { pick, parse } from './kit.js';
export const MIN = 4, MAX = 18, SLOTS = ['11:00', '13:30', '16:00', '18:30'], CLOSE = 21.5;
export const ARTISTS = [
  { id: 'mo', zh: '阿墨', en: 'Amo', rate: 1, styles: ['fine', 'geo'], face: 'ginkgo', about: ['线条细，慢工', 'Thin lines, unhurried'] },
  { id: 'jiu', zh: '陈九', en: 'Chen Jiu', rate: 1.15, styles: ['neo'], face: 'moth', about: ['上色饱满，十年老师傅', 'Solid colour, ten years in'] },
  { id: 'vee', zh: '小薇', en: 'Vee', rate: 1.1, styles: ['cyber', 'geo'], face: 'wing', about: ['符文自己起稿', 'Draws every sigil by hand'] },
];
export const artist = (id) => ARTISTS.find((a) => a.id === id);
export const PREP = [['first', '第一次纹身', 'First tattoo'], ['sensitive', '敏感肌', 'Sensitive skin'], ['tape', '胶布过敏', 'Allergic to tape'], ['scar', '有疤痕要遮', 'Covering a scar'], ['faint', '容易晕针', 'Faints with needles']];
export function quote(d, who) {
  const a = design(d.design), [w, h] = realSize(a, d.cm), area = w * h, rate = who ? artist(who).rate : 1;
  const price = Math.round(Math.max(480, (260 + area * a.detail) * ZONES[d.zone].factor * rate) / 10) * 10;
  const hours = Math.max(1, Math.round((0.6 + area * a.detail / 420) * 2) / 2);
  return { w, h, price, hours, deposit: Math.max(200, Math.round(price * 0.2 / 50) * 50) };
}
/** Gap from the nearer edge of the design to the landmark an artist would measure from. */
export function fromMark(d) { const z = ZONES[d.zone], { h } = quote(d), top = d.y - h * z.ppc / 2, bottom = d.y + h * z.ppc / 2, m = z.mark.y; return top >= m ? { cm: (top - m) / z.ppc, side: 'below' } : bottom <= m ? { cm: (m - bottom) / z.ppc, side: 'above' } : { cm: 0, side: 'over' }; }
export const tooBig = (d) => d.cm > ZONES[d.zone].max;
export const free = (who, date, time, hours, orders = []) => parse(date).getDay() !== 1 && Number(time.slice(0, 2)) + Number(time.slice(3)) / 60 + hours <= CLOSE && pick(who + date + time) > 0.38 && !orders.some((o) => o.artist === who && o.date === date && o.time === time);
