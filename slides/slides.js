import { mountSlides, phone, grid, poll } from '../js/slides-kit.js';
import { bodySvg } from '../js/figure.js';
import { STYLES } from '../js/art.js';
const cut = (d, r) => bodySvg({ rot: 0, light: 'day', inked: true, ...d }, { view: `${d.x - r * 1.6} ${d.y - r} ${r * 3.2} ${r * 2}` });
const still = (d) => `../?still&lang=zh&d=${encodeURIComponent(JSON.stringify(d))}`;
const G = { design: 'ginkgo', zone: 'forearm', x: 196, y: 190, skin: 1, inked: true };
mountSlides({ name: '墨痕刺青', colour: '#c3122f', slides: [
  { zh: ['开纹身店？', '先试位置再约时间'], en: 'Running a tattoo studio? Preview placement, then book.', sub: '示例：虚构的纹身店「墨痕刺青」', body: phone('../?ns=slides&lang=zh', { x: 215, y: 508, w: 470, title: '墨痕刺青顾客端' }) },
  { zh: ['四种风格', '点一下就换'], en: 'Four styles, one tap to switch.', sub: '小臂、锁骨、肩头、脚踝，都按真实厘米显示', body: grid([
    { bg: '#dfe7ea', html: cut({ design: 'lavender', zone: 'forearm', cm: 9, x: 196, y: 206, skin: 0 }, 104), zh: '细线植物', en: 'Fine-line' }, { bg: '#dfe7ea', html: cut({ design: 'moth', zone: 'shoulder', cm: 10, x: 218, y: 214, skin: 2 }, 104), zh: '新传统', en: 'Neo-trad' },
    { bg: '#dfe7ea', html: cut({ design: 'mandala', zone: 'collarbone', cm: 7.5, x: 176, y: 290, skin: 1 }, 104), zh: '几何点刺', en: 'Geometric' }, { bg: '#dfe7ea', html: cut({ design: 'thorn', zone: 'ankle', cm: 9, x: 188, y: 200, skin: 3 }, 104), zh: '赛博符文', en: 'Cyber-sigil' }]) },
  { zh: ['大一圈多少钱', '一拉就知道'], en: 'Drag the size. The price follows.', sub: '尺寸、价格、大概要多久，一起变', body: phone(still({ ...G, cm: 6 }), { x: 38, y: 512, w: 402, h: 656, title: '6 厘米' }) + phone(still({ ...G, cm: 13 }), { x: 460, y: 512, w: 402, h: 656, title: '13 厘米' }) },
  { zh: ['你更喜欢', '哪种风格？'], en: 'Which style would you pick?', sub: '评论区打数字告诉我', body: poll([STYLES.fine, STYLES.neo, STYLES.geo, STYLES.cyber]) },
  { zh: ['客人选好', '你这边就收到'], en: 'They choose. You get the ticket.', sub: '位置、厘米、皮肤情况、定金，都在一张单上', body: phone('../?ns=slides&lang=zh#owner', { x: 215, y: 508, w: 470, title: '墨痕刺青店主端' }) },
] });
