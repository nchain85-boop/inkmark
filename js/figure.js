// The body with the design on it, at true scale.
import { design } from './art.js';
import { ZONES, SKINS } from './body.js';
import { quote } from './rules.js';
let uid = 0;
export const tattoo = (d) => { const a = design(d.design), z = ZONES[d.zone], { w, h } = quote(d), K = z.ppc; return `<g class="tat" transform="translate(${d.x} ${d.y}) rotate(${d.rot})"><svg x="${-w * K / 2}" y="${-h * K / 2}" width="${w * K}" height="${h * K}" viewBox="${a.box.join(' ')}" preserveAspectRatio="none" overflow="visible" color="${d.inked ? '#17171f' : '#4a2fa8'}" class="${d.inked ? 'inked' : 'stencil'}">${a.art}</svg></g>`; };
export function bodySvg(d, { view = '0 0 390 440', extra = '', label = '' } = {}) {
  const z = ZONES[d.zone], s = SKINS[d.skin], id = 'c' + ++uid;
  return `<svg class="body ${d.light}" viewBox="${view}" preserveAspectRatio="xMidYMid slice" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} style="--shade:${s[1]};--light:${s[2]};--line:${s[3]};--cloth:#2b2e33;--cloth2:#474b53;--shoe:#f6f6f4;--shoe2:#d9d9d3;--sole:#c3122f"><defs>${[6, 8, 10, 12, 14, 18, 20, 24].map((b) => `<filter id="b${b}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('')}<radialGradient id="g${id}" gradientUnits="userSpaceOnUse" cx="${d.x}" cy="${d.y}" r="250"><stop offset=".3" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#0c1016" stop-opacity="0"/><stop offset="1" stop-color="#0c1016" stop-opacity=".62"/></radialGradient><clipPath id="${id}"><path d="${z.skin}"/></clipPath></defs><path d="${z.skin}" fill="${s[0]}"/><g clip-path="url(#${id})">${z.form}${z.lines}${tattoo(d)}</g><path d="${z.skin}" fill="none" stroke="${s[3]}" stroke-width="2" opacity=".6"/>${z.over}${d.light === 'lamp' ? `<rect class="lampglow" x="-10" y="-10" width="410" height="470" fill="url(#g${id})"/>` : ''}${extra}</svg>`;
}
