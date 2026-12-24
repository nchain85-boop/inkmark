import { Q, $, $$, esc, clamp, t, langSwitch, createStore, iso, addDays, weekday, dateLabel, yuan, toast, paint, getLang } from './kit.js';
import { DESIGNS, STYLES, design, flash } from './art.js';
import { ZONES, SKINS } from './body.js';
import { tattoo, bodySvg } from './figure.js';
import { ARTISTS, PREP, SLOTS, MIN, MAX, artist, quote, fromMark, tooBig, free } from './rules.js';

const START = { design: 'lavender', zone: 'forearm', cm: 10, x: 196, y: 206, rot: 0, skin: 1, light: 'day', inked: true };
const openDays = () => Array.from({ length: 21 }, (_, i) => addDays(i + 1)).filter((d) => d.getDay() !== 1).map(iso);
function seed() {
  const D = openDays(), o = [
    { id: 'A108', name: '小满', draft: { ...START, design: 'moth', zone: 'shoulder', cm: 9, x: 222, y: 222, skin: 2 }, artist: 'jiu', date: D[0], time: '13:30', prep: ['sensitive'], ok: true, set: ['print'] },
    { id: 'A109', name: 'Kit', draft: { ...START, design: 'thorn', zone: 'ankle', cm: 8, x: 186, y: 190, skin: 3 }, artist: 'vee', date: D[1], time: '11:00', prep: ['first', 'faint'], ok: false }];
  if (Q.get('ns') === 'slides') o.unshift({ id: 'A110', name: '阿禾', draft: { ...START }, artist: 'mo', date: D[2], time: '16:00', prep: ['first', 'sensitive'], ok: false });
  return { v: 1, draft: { ...START }, book: { artist: 'mo', date: null, time: null, prep: [], name: '', adult: false }, orders: o, mine: null, next: 111 };
}
const store = createStore('inkmark', seed), get = store.get;
if (Q.has('d')) { try { Object.assign(get().draft, JSON.parse(Q.get('d'))); } catch { /* ignore a broken link */ } }
const PAGES = { place: ['试图', 'Try on'], flash: ['图库', 'Flash'], artists: ['纹身师', 'Artists'], care: ['养护', 'Aftercare'], mine: ['我的预约', 'Bookings'] };
let page = 'place', style = 'all', stage = 0, held = !Q.has('still'), open = null;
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

/* ---------- the rest of the shop ---------- */
const mineList = () => get().orders.filter((o) => o.me);
function flashPage() {
  const L = DESIGNS.filter((d) => style === 'all' || d.style === style);
  return `<div class="wall"><h1>${t('八张原创图', 'Eight original designs')}</h1><p>${t('每张只纹三次，纹完就下墙。', 'Each one is tattooed three times, then it comes off the wall.')}</p><div class="styles row" data-scroll="st" role="group" aria-label="${t('风格', 'Style')}">${[['all', ['全部', 'All']], ...Object.entries(STYLES)].map(([k, n]) => `<button type="button" data-style="${k}" data-k="y${k}" aria-pressed="${k === style}">${t(...n)}</button>`).join('')}</div>
    <ul>${L.map((d) => { const q = quote({ ...START, design: d.id, cm: 8 }), left = LEFT[d.id]; return `<li><div>${flash(d)}</div><h2>${lab(d)}</h2><p>${t(...STYLES[d.style])}<br>${t(`8 cm ${yuan(q.price)} 起`, `From ${yuan(q.price)} at 8 cm`)}<br><b>${t(`还能纹 ${left} 次`, `${left} of 3 left`)}</b></p><button type="button" data-try="${d.id}" data-k="r${d.id}">${t('试在身上', 'Try it on')}</button></li>`; }).join('')}</ul></div>`;
}
const LEFT = { lavender: 2, ginkgo: 3, moth: 1, dagger: 2, peak: 3, mandala: 1, thorn: 2, wing: 3 };
const nextFree = (a) => { for (const d of openDays()) for (const s of SLOTS) if (free(a, d, s, 2, get().orders)) return [d, s]; return null; };
const BIO = { mo: ['学过植物画，线条最细能到 0.2 毫米。话不多，纹的时候放爵士。', 'Trained in botanical drawing, with lines as fine as 0.2 mm. Quiet, and plays jazz while he works.'], jiu: ['从街边小店做起，喜欢大色块。会先讲清楚哪里会疼。', 'Started in a street shop and loves big blocks of colour. Tells you up front where it will hurt.'], vee: ['平面设计出身，每个符文只画一次。怕疼的人找她，她会陪你聊天。', 'A former graphic designer who draws every sigil once. Go to her if you are nervous, she keeps you talking.'] };
const artistsPage = () => `<div class="crew"><h1>${t('三位纹身师', 'Three artists')}</h1>${ARTISTS.map((a) => { const n = nextFree(a.id); return `<article><div class="works">${DESIGNS.filter((d) => a.styles.includes(d.style)).slice(0, 4).map((d) => flash(d)).join('')}</div><h2>${lab(a)}</h2><p>${t(...BIO[a.id])}</p><dl><div><dt>${t('擅长', 'Best at')}</dt><dd>${a.styles.map((x) => t(...STYLES[x])).join(t('、', ', '))}</dd></div><div><dt>${t('最近有空', 'Next free')}</dt><dd>${n ? `${dateLabel(n[0])} ${n[1]}` : t('约满了', 'Fully booked')}</dd></div></dl><button type="button" class="go" data-with="${a.id}" data-k="w${a.id}">${t(`约${a.zh}`, `Book ${a.en}`)}</button></article>`; }).join('')}</div>`;
const HEAL = [
  { k: ['当天', 'Day one'], h: ['有点红，像晒伤', 'Red, like sunburn'], d: ['保护膜别撕，按纹身师说的时间再取。回家别泡澡，睡觉别压到。', 'Leave the film on until your artist says. No baths, and try not to sleep on it.'], c: 'h0' },
  { k: ['第 3 天', 'Day 3'], h: ['开始发紧', 'It feels tight'], d: ['每天用温水轻轻洗一次，拍干，薄薄涂一层修复膏。厚了反而闷。', 'Wash gently once a day with lukewarm water, pat dry, and use a thin layer of ointment. Too much smothers it.'], c: 'h1' },
  { k: ['第 7 天', 'Day 7'], h: ['掉皮，会痒', 'Peeling and itchy'], d: ['别抠，别撕。痒的话隔着衣服轻拍。图案看起来发白是正常的。', 'Do not pick or peel. Pat it through your clothes if it itches. Looking cloudy is normal.'], c: 'h2' },
  { k: ['第 30 天', 'Day 30'], h: ['长好了', 'Healed'], d: ['可以游泳和晒太阳了，出门涂防晒，颜色能留得更久。要补色就约回来。', 'You can swim again. Use sunscreen and the colour will last. Come back if a line needs a touch-up.'], c: 'h3' },
  { k: ['5 年后', '5 years on'], h: ['线会粗一点，颜色会淡一点', 'Lines soften, colour fades'], d: ['皮肤会变，图也会跟着变。太小太密的细节会糊，所以我们会劝你别做太小。', 'Skin changes, and so does the ink. Tiny detail blurs, which is why we may suggest going bigger.'], c: 'h4' }];
const carePage = () => { const h = HEAL[stage], d = get().draft; return `<div class="care-page"><div class="heal ${h.c}">${bodySvg({ ...d, light: 'day', inked: true }, { label: t(...h.h) })}</div><div class="when" role="group" aria-label="${t('时间', 'Time')}">${HEAL.map((x, i) => `<button type="button" data-heal="${i}" data-k="e${i}" aria-pressed="${i === stage}">${t(...x.k)}</button>`).join('')}</div><h1>${t(...h.h)}</h1><p>${t(...h.d)}</p><section><h2>${t('这些情况要去看医生', 'See a doctor if')}</h2><ul>${[['红肿越来越大，或者摸着发烫', 'Redness keeps spreading, or it feels hot'], ['流脓、发烧', 'There is pus, or you have a fever'], ['起疹子，三天都不退', 'A rash lasts more than three days']].map((x) => `<li>${t(...x)}</li>`).join('')}</ul></section><p class="note">${t('这是一般建议，以你的纹身师说的为准。预览是示意，每个人恢复得不一样。', 'General advice. Follow what your own artist tells you. The preview is a guide, as everyone heals differently.')}</p></div>`; };
function minePage() {
  const L = mineList();
  return `<div class="mine"><h1>${t('我的预约', 'My bookings')}</h1>${L.length ? `<ul>${L.map((o) => { const q = quote(o.draft, o.artist); return `<li><div class="pic">${snap(o.draft, 100)}</div><div><b>${dateLabel(o.date)} ${o.time}</b><p>${lab(design(o.draft.design))}${t('，', ', ')}${cm(q.w)} × ${cm(q.h)} cm<br>${lab(artist(o.artist))}${t('，', ', ')}${hrs(q.hours)}</p><em class="${o.ok ? 'ok' : ''}">${o.ok ? t('档期已确认', 'Slot confirmed') : t('等店里确认', 'Waiting for the studio')}</em></div><button type="button" data-cancel="${o.id}" data-k="x${o.id}">${t('取消预约', 'Cancel booking')}</button></li>`; }).join('')}</ul><p class="note">${t('提前 48 小时取消，定金全退。', 'Cancel 48 hours ahead and the deposit comes back in full.')}</p>` : `<p>${t('还没有预约。先挑张图，放在身上看看。', 'Nothing booked yet. Pick a design and see it on the body first.')}</p><button type="button" class="line" data-page="flash" data-k="tof">${t('去图库看看', 'Browse the flash')}</button>`}</div>`;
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
    <div class="setup"><h2>${t('开工前', 'Before they arrive')}</h2>${SETUP.map(([k, zh, en]) => `<label><input type="checkbox" data-set="${k}" data-id="${o.id}" data-k="u${k}" ${o.set?.includes(k) ? 'checked' : ''}><span>${t(zh, en)}</span></label>`).join('')}</div>
    <footer><p>${t('总价', 'Total')} <b>${yuan(q.price)}</b><small>${t(`当天收 ${yuan(q.price - q.deposit)}`, `${yuan(q.price - q.deposit)} on the day`)}</small></p>${o.ok ? `<strong>${t('档期已确认', 'Slot confirmed')}</strong>` : `<button type="button" class="go" data-ok="${o.id}" data-k="ok">${t('确认档期', 'Confirm slot')}</button>`}</footer></article>
    <p class="note">${t('墨痕刺青是虚构的店，单子和价格都是示例。', 'Inkmark Studio is invented, and so are its tickets and prices.')} <button type="button" data-act="reset">${t('重新开始演示', 'Start the demo again')}</button></p></div>`;
}

/* ---------- draw ---------- */
const app = $('#app');
app.innerHTML = '<header class="top" id="top"></header><main id="cust"></main><section id="own"></section>';
const SETUP = [['print', '打印转印纸', 'Print stencil'], ['needles', '备针和色料', 'Set out needles and ink'], ['table', '铺台消毒', 'Clean and cover the station']];
const view = () => (location.hash === '#owner' ? 'owner' : 'customer');
function draw() {
  document.documentElement.dataset.view = view(); document.documentElement.dataset.page = page;
  document.title = t('墨痕刺青', 'Inkmark Studio');
  paint($('#top'), `<a href="#" class="brand"><b>${t('墨痕刺青', 'Inkmark')}</b><span>${t('Inkmark', '墨痕刺青')}</span></a><button type="button" class="sides" data-view="${view() === 'owner' ? 'customer' : 'owner'}" data-k="side">${view() === 'owner' ? t('顾客端', 'Customer') : t('店主端', 'Studio')}</button>${langSwitch()}<nav class="menu row" data-scroll="menu" aria-label="${t('主菜单', 'Main')}">${Object.entries(PAGES).map(([k, n]) => `<button type="button" data-page="${k}" data-k="m${k}" ${page === k || (k === 'place' && page === 'book') || (k === 'mine' && page === 'done') ? 'aria-current="page"' : ''}>${t(...n)}${k === 'mine' && mineList().length ? ` ${mineList().length}` : ''}</button>`).join('')}</nav>`);
  paint($('#cust'), ({ book: bookPage, done: donePage, flash: flashPage, artists: artistsPage, care: carePage, mine: minePage }[page] ?? placePage)()); if (page === 'place') sync();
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
  else if (s.style) { style = s.style; draw(); } else if (s.heal) { stage = +s.heal; draw(); } else if (s.try) { held = true; change({ design: s.try }); go('place'); }
  else if (s.with) { store.set((S) => { const n = nextFree(s.with), st = ARTISTS.find((a) => a.id === s.with).styles; S.book.artist = s.with; S.book.own = true; S.book.date = n?.[0] ?? null; S.book.time = null; if (!st.includes(design(S.draft.design).style)) S.draft.design = DESIGNS.find((d) => d.style === st[0]).id; }); go('book'); }
  else if (s.cancel) { const o = get().orders.find((x) => x.id === s.cancel); store.set((S) => { S.orders = S.orders.filter((x) => x.id !== s.cancel); if (S.mine === s.cancel) S.mine = null; }); if (open === s.cancel) open = null; toast(t(`${dateLabel(o.date)}的预约取消了`, `Booking for ${dateLabel(o.date)} cancelled`)); }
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
  store.set((S) => { S.orders.unshift({ id, name: b.name.trim(), draft: { ...S.draft }, artist: b.artist, date: b.date, time: b.time, prep: [...b.prep], ok: false, me: true }); S.mine = id; S.next++; }); scrollTo(0, 0);
}
app.addEventListener('input', (e) => { if (e.target.id === 'cm') { drag = { kind: 'range' }; change({ cm: +e.target.value }); drag = null; } if (e.target.id === 'name') { get().book.name = e.target.value; $('[data-act=pay]').classList.toggle('wait', !(get().book.date && get().book.time && get().book.adult && e.target.value.trim())); } });
app.addEventListener('change', (e) => { if (e.target.dataset.set) store.set((S) => { const o = S.orders.find((x) => x.id === e.target.dataset.id), k = e.target.dataset.set; o.set = o.set?.includes(k) ? o.set.filter((x) => x !== k) : [...(o.set ?? []), k]; }); if (e.target.id === 'adult') store.set((S) => { S.book.adult = e.target.checked; }); if (e.target.id === 'cm') sync(); });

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
draw();
