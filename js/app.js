import { Q, $, $$, esc, clamp, t, langSwitch, createStore, iso, addDays, weekday, dateLabel, yuan, toast, paint, getLang } from './kit.js';
import { DESIGNS, STYLES, design, flash } from './art.js';
import { ZONES, SKINS } from './body.js';
import { tattoo, bodySvg } from './figure.js';
import { ARTISTS, PREP, SLOTS, MIN, MAX, artist, quote, fromMark, tooBig, free } from './rules.js';

const START = { design: 'lavender', zone: 'forearm', cm: 10, x: 196, y: 206, rot: 0, skin: 1, light: 'day', inked: true };
const openDays = () => Array.from({ length: 21 }, (_, i) => addDays(i + 1)).filter((d) => d.getDay() !== 1).map(iso);
function seed() {
  const D = openDays(), o = [
    { id: 'A108', name: '小满', draft: { ...START, design: 'moth', zone: 'shoulder', cm: 9, x: 222, y: 222, skin: 2 }, artist: 'jiu', date: D[0], time: '13:30', prep: ['sensitive'], ok: true },
    { id: 'A109', name: 'Kit', draft: { ...START, design: 'thorn', zone: 'ankle', cm: 8, x: 186, y: 190, skin: 3 }, artist: 'vee', date: D[1], time: '11:00', prep: ['first', 'faint'], ok: false }];
  if (Q.get('ns') === 'slides') o.unshift({ id: 'A110', name: '阿禾', draft: { ...START }, artist: 'mo', date: D[2], time: '16:00', prep: ['first', 'sensitive'], ok: false });
  return { v: 1, draft: { ...START }, book: { artist: 'mo', date: null, time: null, prep: [], name: '', adult: false }, orders: o, mine: null, next: 111 };
}
const store = createStore('inkmark', seed), get = store.get;
if (Q.has('d')) { try { Object.assign(get().draft, JSON.parse(Q.get('d'))); } catch { /* ignore a broken link */ } }
let page = 'place', held = !Q.has('still'), open = null;
const lab = (o) => t(o.zh, o.en), cm = (n) => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, ''), hrs = (h) => t(`${h} 小时`, `${h} hour${h === 1 ? '' : 's'}`);

/* ---------- the body, used by the canvas, the booking page and the artist's ticket ---------- */
const frame = (d) => { const z = ZONES[d.zone], { w, h } = quote(d), W = w * z.ppc / 2 + 7, H = h * z.ppc / 2 + 7; return `<g class="frame" transform="translate(${d.x} ${d.y}) rotate(${d.rot})"><rect class="grab" x="${-W}" y="${-H}" width="${W * 2}" height="${H * 2}" tabindex="0" role="application" aria-label="${t('图案，方向键移动', 'Design, move with the arrow keys')}" data-k="grab"/><g class="handle" transform="translate(${W} ${H})"><circle r="26" fill="transparent"/><rect x="-11" y="-11" width="22" height="22"/><path d="M-4.500 -4.500L4.500 4.500M4.500 0V4.500H0M-4.500 0V-4.500H0"/></g></g>`; };

/* ---------- customer: place the design ---------- */
const ruler = () => { let s = ''; for (let i = MIN; i <= MAX; i++) { const x = (i - MIN) / (MAX - MIN) * 336 + 12; s += `<path d="M${x} 0V${i % 2 ? 13 : 20}"/>` + (i < MAX ? [1, 2, 3].map((k) => `<path d="M${x + k * 6} 0V7" opacity=".6"/>`).join('') : '') + (i % 2 ? '' : `<text x="${x}" y="34">${i}</text>`); } return `<svg viewBox="0 0 360 40" aria-hidden="true">${s}</svg>`; };
function placePage() {
  const d = get().draft;
  return `<div class="stage ${d.light}">${bodySvg(d, { extra: held ? frame(d) : '' })}
    <ul class="zones" aria-label="${t('部位', 'Body zone')}">${Object.entries(ZONES).map(([k, z]) => `<li><button type="button" data-zone="${k}" data-k="z${k}" aria-pressed="${k === d.zone}">${lab(z)}</button></li>`).join('')}</ul>
    <div class="looks"><div class="skins" role="group" aria-label="${t('肤色', 'Skin tone')}">${SKINS.map((s, i) => `<button type="button" data-skin="${i}" data-k="s${i}" aria-pressed="${i === d.skin}" aria-label="${t('肤色', 'Skin tone')} ${i + 1}" style="background:${s[0]}"></button>`).join('')}</div>
    <button type="button" class="flip" data-act="light" data-k="light">${d.light === 'day' ? t('日光', 'Daylight') : t('工作灯', 'Studio lamp')}</button><button type="button" class="flip" data-act="ink" data-k="ink">${d.inked ? t('成品', 'Finished') : t('转印稿', 'Stencil')}</button></div></div>
    <div class="sheet row" data-scroll="flash" role="group" aria-label="${t('图案', 'Flash designs')}">${DESIGNS.map((x) => `<button type="button" data-design="${x.id}" data-k="d${x.id}" aria-pressed="${x.id === d.design}">${flash(x)}<b>${lab(x)}</b><small>${t(...STYLES[x.style])}</small></button>`).join('')}</div>
    <div class="size"><label for="cm">${t('最长边', 'Longest side')} <output id="cmout"></output></label><div class="rule">${ruler()}<input id="cm" type="range" min="${MIN}" max="${MAX}" step="0.5" value="${d.cm}" data-k="cm"></div><p id="fit"></p></div>
    <div class="buy"><p><b id="price"></b><span id="time"></span></p><button type="button" class="go" data-page="book" data-k="book">${t('约时间', 'Book a time')}</button></div>`;
}
/** Update only what moves while a finger is down. */
function sync() {
  const d = get().draft, z = ZONES[d.zone], q = quote(d), v = $('#cust');
  const a = $('.tat', v), f = $('.stage .frame', v); if (!$('.stage', v)) return;
  a.outerHTML = tattoo(d);
  if (f && !drag) f.outerHTML = frame(d); else if (f) { const n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.innerHTML = frame(d); const g = n.firstChild; f.setAttribute('transform', g.getAttribute('transform')); for (const [k, x] of Object.entries({ x: 0, y: 0, width: 0, height: 0 })) $('.grab', f).setAttribute(k, $('.grab', g).getAttribute(k) ?? x); $('.handle', f).setAttribute('transform', $('.handle', g).getAttribute('transform')); }
  $('#cm').value = d.cm; $('#cmout').textContent = `${cm(d.cm)} cm`; $('#price').textContent = yuan(q.price); $('#time').textContent = t(`约 ${hrs(q.hours)}`, `about ${hrs(q.hours)}`);
  const big = tooBig(d); $('#fit').textContent = big ? t(`${z.zh}放 ${z.max} cm 以内更服帖，再大会绕到侧面`, `Over ${z.max} cm it starts to wrap round the ${z.en.toLowerCase()}`) : t(`实际 ${cm(q.w)} × ${cm(q.h)} cm`, `Actual size ${cm(q.w)} × ${cm(q.h)} cm`); $('#fit').classList.toggle('warn', big);
}
const change = (p) => { store.set((S) => Object.assign(S.draft, p)); };

/* ---------- customer: book ---------- */
const snap = (d, r = 118) => bodySvg(d, { view: `${clamp(d.x - r, 0, 390 - 2 * r)} ${clamp(d.y - r, 0, 440 - 2 * r)} ${2 * r} ${2 * r}`, label: `${lab(design(d.design))}, ${lab(ZONES[d.zone])}` });
function bookPage() {
  const S = get(), d = S.draft, b = S.book, q = quote(d, b.artist), days = openDays().slice(0, 12), date = days.includes(b.date) ? b.date : null, ready = date && b.time && b.adult && b.name.trim();
  return `<div class="book"><button type="button" class="back" data-page="place" data-k="back">${t('改图案', 'Change the design')}</button>
    <div class="recap"><div class="pic">${snap(d)}</div><p><b>${lab(design(d.design))}</b>${lab(ZONES[d.zone])}<br>${cm(q.w)} × ${cm(q.h)} cm<br>${hrs(q.hours)}</p></div>
    <h2>${t('选纹身师', 'Pick your artist')}</h2><ul class="artists">${ARTISTS.map((a) => `<li><button type="button" data-artist="${a.id}" data-k="a${a.id}" aria-pressed="${a.id === b.artist}">${flash(design(a.face))}<span><b>${lab(a)}</b>${t(...a.about)}${a.styles.includes(design(d.design).style) ? `<em>${t('擅长这类图', 'Does this style best')}</em>` : ''}</span><strong>${yuan(quote(d, a.id).price)}</strong></button></li>`).join('')}</ul>
    <h2>${t('选日子', 'Pick a day')}</h2><div class="days row" data-scroll="days">${days.map((x) => { const dt = new Date(x + 'T12:00'), any = SLOTS.some((s) => free(b.artist, x, s, q.hours, S.orders)); return `<button type="button" data-date="${x}" data-k="t${x}" aria-pressed="${x === date}" ${any ? '' : 'disabled'} aria-label="${dateLabel(x)}${any ? '' : t('，约满', ', full')}"><span>${weekday(dt)}</span><b>${dt.getDate()}</b></button>`; }).join('')}</div>
    <div class="slots">${SLOTS.map((s) => { const ok = date && free(b.artist, date, s, q.hours, S.orders); return `<button type="button" data-time="${s}" data-k="h${s}" aria-pressed="${ok && s === b.time}" ${ok ? '' : 'disabled'}>${s}</button>`; }).join('')}</div>${date ? '' : `<p class="note">${t('先选日子，再看哪些时间有空。周一休息。', 'Pick a day to see free times. Closed on Mondays.')}</p>`}
    <h2>${t('告诉纹身师', 'Tell your artist')}</h2><div class="prep">${PREP.map(([k, zh, en]) => `<button type="button" data-prep="${k}" data-k="p${k}" aria-pressed="${b.prep.includes(k)}">${t(zh, en)}</button>`).join('')}</div>
    <label class="name">${t('怎么称呼你', 'What should we call you?')}<input id="name" maxlength="12" value="${esc(b.name)}" data-k="name" autocomplete="off" placeholder="${t('昵称就行', 'A nickname is fine')}"></label>
    <label class="adult"><input type="checkbox" id="adult" data-k="adult" ${b.adult ? 'checked' : ''}><span>${t('我已满 18 岁。未成年人不能纹身。', 'I am 18 or over. We do not tattoo under-18s.')}</span></label>
    <div class="buy"><p><b>${yuan(q.price)}</b><span>${t(`定金 ${yuan(q.deposit)}`, `${yuan(q.deposit)} deposit`)}</span></p><button type="button" class="go ${ready ? '' : 'wait'}" data-act="pay" data-k="pay">${t('付定金', 'Pay deposit')}</button></div></div>`;
}
function donePage() {
  const S = get(), o = S.orders.find((x) => x.id === S.mine); if (!o) { page = 'place'; return placePage(); }
  const q = quote(o.draft, o.artist);
  return `<div class="done"><div class="big">${snap(o.draft, 130)}<p class="stamp ${o.ok ? 'ok' : ''}">${o.ok ? t('档期已确认', 'Slot confirmed') : t('等店里确认', 'Waiting for the studio')}</p></div><h2>${dateLabel(o.date)} ${o.time}</h2><p>${t(`${artist(o.artist).zh}会给你纹，大约 ${hrs(q.hours)}。`, `${artist(o.artist).en} will be tattooing you, for about ${hrs(q.hours)}.`)}</p><p>${t(`定金 ${yuan(q.deposit)} 已付，当天补 ${yuan(q.price - q.deposit)}。这是演示，没有真的扣款。`, `${yuan(q.deposit)} deposit paid, ${yuan(q.price - q.deposit)} left on the day. This is a demo, so no money moved.`)}</p><ul>${[['前一晚睡好，别喝酒', 'Sleep well and skip alcohol the night before'], ['来之前吃点东西', 'Eat something before you come'], ['穿方便露出位置的衣服', 'Wear something that leaves the area clear']].map((x) => `<li>${t(...x)}</li>`).join('')}</ul><button type="button" class="line" data-act="again" data-k="again">${t('再选一个图案', 'Choose another design')}</button><button type="button" class="line switch" data-view="owner">${t('看看店里收到什么', 'See what the studio receives')}</button></div>`;
}

/* ---------- the studio ---------- */
function ticketArt(o) {
  const d = o.draft, z = ZONES[d.zone], q = quote(d), W = q.w * z.ppc / 2, H = q.h * z.ppc / 2, V = Math.max(105, Math.max(W, H) + 46), dim = `<g class="dim"><path d="M${d.x - W} ${d.y + H + 14}H${d.x + W}M${d.x - W} ${d.y + H + 8}v12M${d.x + W} ${d.y + H + 8}v12M${d.x + W + 14} ${d.y - H}V${d.y + H}M${d.x + W + 8} ${d.y - H}h12M${d.x + W + 8} ${d.y + H}h12"/><text x="${d.x}" y="${d.y + H + 33}" text-anchor="middle">${cm(q.w)} cm</text><text x="${d.x + W + 20}" y="${d.y + 4}">${cm(q.h)} cm</text></g>`;
  return bodySvg({ ...d, light: 'day' }, { view: `${d.x - V * 1.3} ${d.y - V} ${V * 2.6} ${V * 2}`, extra: dim, label: t('客人放好的位置', 'Where the customer placed it') });
}
function ownerPage() {
  const S = get(), o = S.orders.find((x) => x.id === open) ?? S.orders[0], d = o.draft, q = quote(d, o.artist), m = fromMark(d), z = ZONES[d.zone], wait = S.orders.filter((x) => !x.ok).length;
  const where = m.side === 'over' ? t(`压在${z.mark.zh}上`, `Sits across the ${z.mark.en}`) : t(`距${z.mark.zh} ${cm(m.cm)} cm`, `${cm(m.cm)} cm ${m.side} the ${z.mark.en}`);
  return `<div class="desk"><h1>${t('要准备的单', 'Tickets to prepare')}<span>${wait ? t(`${wait} 单等确认`, `${wait} to confirm`) : t('都确认了', 'All confirmed')}</span></h1>
    <ul class="pile row" data-scroll="pile">${S.orders.map((x) => `<li><button type="button" data-open="${x.id}" data-k="o${x.id}" aria-pressed="${x === o}"><b>${esc(x.name)}</b>${dateLabel(x.date)} ${x.time}<small>${x.ok ? t('已确认', 'Confirmed') : t('待确认', 'To confirm')}</small></button></li>`).join('')}</ul>
    <article class="ticket"><header><b>${o.id}</b><span>${esc(o.name)}</span><i>${t('定金已付', 'Deposit paid')} ${yuan(q.deposit)}</i></header><div class="shot">${ticketArt(o)}</div>
    <dl><div><dt>${t('图案', 'Design')}</dt><dd>${lab(design(d.design))}<small>${t(...STYLES[design(d.design).style])}</small></dd></div><div><dt>${t('转印纸', 'Stencil')}</dt><dd>${cm(q.w)} × ${cm(q.h)} cm<small>${d.rot ? t(`旋转 ${Math.round(d.rot)}°`, `Turned ${Math.round(d.rot)}°`) : t('正放', 'Upright')}</small></dd></div><div><dt>${t('位置', 'Placement')}</dt><dd>${lab(z)}<small>${where}</small></dd></div><div><dt>${t('时间', 'Slot')}</dt><dd>${dateLabel(o.date)} ${o.time}<small>${lab(artist(o.artist))}${t('，', ', ')}${hrs(q.hours)}</small></dd></div></dl>
    <div class="care"><h2>${t('皮肤和准备', 'Skin and prep')}</h2>${o.prep.length ? `<ul>${o.prep.map((k) => { const p = PREP.find((x) => x[0] === k); return `<li>${t(p[1], p[2])}</li>`; }).join('')}</ul>` : `<p>${t('没有特别情况', 'Nothing to flag')}</p>`}</div>
    <footer><p>${t('总价', 'Total')} <b>${yuan(q.price)}</b><small>${t(`当天收 ${yuan(q.price - q.deposit)}`, `${yuan(q.price - q.deposit)} on the day`)}</small></p>${o.ok ? `<strong>${t('档期已确认', 'Slot confirmed')}</strong>` : `<button type="button" class="go" data-ok="${o.id}" data-k="ok">${t('确认档期', 'Confirm slot')}</button>`}</footer></article>
    <p class="note">${t('墨痕刺青是虚构的店，单子和价格都是示例。', 'Inkmark Studio is invented, and so are its tickets and prices.')} <button type="button" data-act="reset">${t('重新开始演示', 'Start the demo again')}</button></p></div>`;
}

/* ---------- draw ---------- */
const app = $('#app');
app.innerHTML = '<header class="top" id="top"></header><main id="cust"></main><section id="own"></section>';
const view = () => (location.hash === '#owner' ? 'owner' : 'customer');
function draw() {
  document.documentElement.dataset.view = view(); document.documentElement.dataset.page = page;
  document.title = t('墨痕刺青', 'Inkmark Studio');
  paint($('#top'), `<a href="#" class="brand"><b>${t('墨痕刺青', 'Inkmark')}</b><span>${t('Inkmark', '墨痕刺青')}</span></a><button type="button" class="sides" data-view="${view() === 'owner' ? 'customer' : 'owner'}" data-k="side">${view() === 'owner' ? t('顾客端', 'Customer') : t('店主端', 'Studio')}</button>${langSwitch()}`);
  paint($('#cust'), page === 'book' ? bookPage() : page === 'done' ? donePage() : placePage()); if (page === 'place') sync();
  paint($('#own'), ownerPage());
}
let drag = null;
store.on(() => { if (drag) sync(); else draw(); });
addEventListener('lang', draw); addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
const go = (p) => { page = p; draw(); scrollTo(0, 0); };

app.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset, S = get();
  if (s.zone) { const z = ZONES[s.zone]; change({ zone: s.zone, x: z.start[0], y: z.start[1], cm: Math.min(S.draft.cm, z.max) }); }
  else if (s.design) { held = !Q.has('still'); change({ design: s.design }); } else if (s.skin) change({ skin: +s.skin });
  else if (s.act === 'light') change({ light: S.draft.light === 'day' ? 'lamp' : 'day' }); else if (s.act === 'ink') change({ inked: !S.draft.inked });
  else if (s.page) { if (s.page === 'book' && !S.book.own) { const st = design(S.draft.design).style; S.book.artist = ARTISTS.find((a) => a.styles[0] === st)?.id ?? S.book.artist; } go(s.page); }
  else if (s.artist) store.set((S) => { S.book.artist = s.artist; S.book.own = true; if (S.book.date && !free(s.artist, S.book.date, S.book.time ?? '', quote(S.draft, s.artist).hours, S.orders)) S.book.time = null; });
  else if (s.date) store.set((S) => { S.book.date = s.date; S.book.time = null; }); else if (s.time) store.set((S) => { S.book.time = s.time; });
  else if (s.prep) store.set((S) => { const p = S.book.prep; S.book.prep = p.includes(s.prep) ? p.filter((x) => x !== s.prep) : [...p, s.prep]; });
  else if (s.act === 'pay') pay(); else if (s.act === 'again') { store.set((S) => { S.draft = { ...START, design: 'ginkgo' }; S.book.time = null; }); go('place'); }
  else if (s.view) { location.hash = s.view === 'owner' ? 'owner' : ''; } else if (s.open) { open = s.open; draw(); }
  else if (s.ok) { store.set((S) => { S.orders.find((o) => o.id === s.ok).ok = true; }); toast(t('已确认，客人那边也更新了', 'Confirmed. The customer can see it too')); }
  else if (s.act === 'reset') { store.reset(); open = null; go('place'); }
});
function pay() {
  const S = get(), b = S.book, miss = !b.date ? t('先选个日子', 'Pick a day first') : !b.time ? t('再选个时间', 'Pick a time too') : !b.name.trim() ? t('写个称呼，店里好叫你', 'Add a name so the studio can greet you') : !b.adult ? t('请先确认已满 18 岁', 'Please confirm you are 18 or over') : '';
  if (miss) { toast(miss); $(!b.date ? '.days button:enabled' : !b.time ? '.slots button:enabled' : !b.name.trim() ? '#name' : '#adult')?.focus(); return; }
  const id = `A${S.next}`; page = 'done'; open = id;
  store.set((S) => { S.orders.unshift({ id, name: b.name.trim(), draft: { ...S.draft }, artist: b.artist, date: b.date, time: b.time, prep: [...b.prep], ok: false }); S.mine = id; S.next++; }); scrollTo(0, 0);
}
app.addEventListener('input', (e) => { if (e.target.id === 'cm') { drag = { kind: 'range' }; change({ cm: +e.target.value }); drag = null; } if (e.target.id === 'name') { get().book.name = e.target.value; $('[data-act=pay]').classList.toggle('wait', !(get().book.date && get().book.time && get().book.adult && e.target.value.trim())); } });
app.addEventListener('change', (e) => { if (e.target.id === 'adult') store.set((S) => { S.book.adult = e.target.checked; }); if (e.target.id === 'cm') sync(); });

/* ---------- drag to move, corner to size and turn, two fingers to pinch ---------- */
const pts = new Map(), toView = (e) => { const s = $('.stage .body'), m = s.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
const step = (v) => clamp(Math.round(v * 2) / 2, MIN, MAX);
app.addEventListener('pointerdown', (e) => {
  if (!e.target.closest?.('.stage .body')) return;
  const p = toView(e), d = get().draft, inside = e.target.closest('.frame'); pts.set(e.pointerId, p);
  if (pts.size === 2) { const [a, b] = [...pts.values()]; drag = { kind: 'pinch', len: Math.hypot(a[0] - b[0], a[1] - b[1]), ang: Math.atan2(b[1] - a[1], b[0] - a[0]), cm: d.cm, rot: d.rot }; return; }
  if (!inside) { const { w, h } = quote(d), K = ZONES[d.zone].ppc, hit = Math.abs(p[0] - d.x) < w * K / 2 + 12 && Math.abs(p[1] - d.y) < h * K / 2 + 12; held = hit; pts.delete(e.pointerId); draw(); return; }
  e.target.setPointerCapture?.(e.pointerId); e.preventDefault();
  drag = e.target.closest('.handle') ? { kind: 'size', len: Math.hypot(p[0] - d.x, p[1] - d.y), ang: Math.atan2(p[1] - d.y, p[0] - d.x), cm: d.cm, rot: d.rot } : { kind: 'move', dx: p[0] - d.x, dy: p[1] - d.y };
});
addEventListener('pointermove', (e) => {
  if (!drag || !pts.has(e.pointerId)) return; const p = toView(e), d = get().draft; pts.set(e.pointerId, p);
  const turn = (a) => { let r = (drag.rot + (a - drag.ang) * 57.2958 + 540) % 360 - 180; if (Math.abs(r) < 5) r = 0; return Math.round(r); };
  if (drag.kind === 'move') change({ x: clamp(Math.round(p[0] - drag.dx), 30, 360), y: clamp(Math.round(p[1] - drag.dy), 30, 410) });
  else if (drag.kind === 'size') change({ cm: step(drag.cm * Math.hypot(p[0] - d.x, p[1] - d.y) / drag.len), rot: turn(Math.atan2(p[1] - d.y, p[0] - d.x)) });
  else if (drag.kind === 'pinch' && pts.size === 2) { const [a, b] = [...pts.values()]; change({ cm: step(drag.cm * Math.hypot(a[0] - b[0], a[1] - b[1]) / drag.len), rot: turn(Math.atan2(b[1] - a[1], b[0] - a[0])) }); }
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { pts.delete(e.pointerId); if (drag) { drag = null; draw(); } });
app.addEventListener('keydown', (e) => { if (!e.target.closest?.('.grab')) return; const m = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (m) { e.preventDefault(); const d = get().draft; change({ x: clamp(d.x + m[0], 30, 360), y: clamp(d.y + m[1], 30, 410) }); } });
if (['book', 'done'].includes(Q.get('page'))) page = Q.get('page');
draw();
