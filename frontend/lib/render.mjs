/* Рисует профиль в объёме (SVG) по сечению (backend: Product.shape). Работает в браузере и в node. */

const f = n => n.toFixed(1);
const pts = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');
const path = a => 'M' + a.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
const shade = (hex, k) => '#' + [1,3,5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
const area = a => a.reduce((s, p, i) => { const q = a[(i+1)%a.length]; return s + p[0]*q[1] - q[0]*p[1]; }, 0);
const cw = a => area(a) < 0 ? a.slice().reverse() : a;   // единый обход

export function profile(p, opt = {}) {
  const id = opt.id || 'p', S = opt.size || 1000, pad = opt.pad ?? 130;
  const decor = p.shape.metal ? { c: '#b4bfc2' } : (opt.decor || { c: '#f4f7f6' });
  const logos = opt.logos || { color: '/logo.png', white: '/logo-white.png' };
  const all = p.shape.outer.concat(...(p.shape.seals || []));
  const X = all.map(q => q[0]), Y = all.map(q => q[1]);
  const w = Math.max(...X)-Math.min(...X), h = Math.max(...Y)-Math.min(...Y);
  const len = Math.max(w, h) * (p.shape.long || 1.25), v0 = [len*.86, -len*.5];
  const k = Math.min((S-2*pad)/(w+v0[0]), (S-2*pad)/(h-v0[1]));
  const v = [v0[0]*k, v0[1]*k];
  const ox = (S-(w*k+v[0]))/2 - Math.min(...X)*k, oy = (S-(h*k-v[1]))/2 - v[1] - Math.min(...Y)*k;
  const T = a => cw(a.map(q => [q[0]*k+ox, q[1]*k+oy]));
  const vl = Math.hypot(...v);

  const sides = (poly, base, inner) => poly.map((a, i) => {
    const b = poly[(i+1)%poly.length], e = [b[0]-a[0], b[1]-a[1]], l = Math.hypot(...e) || 1;
    let n = [e[1]/l, -e[0]/l]; if (inner) n = [-n[0], -n[1]];
    const face = (n[0]*v[0] + n[1]*v[1]) / vl;
    const light = .90 + .13*(-n[1]) - .04*n[0];
    return { a, b, l, n, face, base, light, d: (a[0]+b[0])*v[0] + (a[1]+b[1])*v[1] };
  }).filter(q => q.face > .01).sort((x, y) => x.d - y.d);
  const quad = (q, col) => {
    const pp = [q.a, q.b, [q.b[0]+v[0], q.b[1]+v[1]], [q.a[0]+v[0], q.a[1]+v[1]]];
    return `<polygon points="${pts(pp)}" fill="${col}" stroke="${col}" stroke-width="1" stroke-linejoin="round"/>`;
  };
  const outer = T(p.shape.outer), holes = (p.shape.holes || []).map(T), seals = (p.shape.seals || []).map(T);
  const list = sides(outer, decor.c).concat(...seals.map(s => sides(s, '#2b3234'))).sort((x, y) => x.d - y.d);
  // логотип на самой большой видимой грани
  const big = list.filter(q => q.base === decor.c).reduce((m, q) => q.l*q.face > (m ? m.l*m.face : 0) ? q : m, null);
  let out = '';
  for (const q of list) {
    out += quad(q, shade(q.base, q.light));
    if (decor.wood && q.base === decor.c) {
      const n = Math.max(2, Math.round(q.l/9));
      for (let i = 1; i < n; i++) {
        const t = (i + .35*Math.sin(i*7.3)) / n, s = .12*(1+Math.sin(i*3.1)), x = q.a[0]+(q.b[0]-q.a[0])*t, y = q.a[1]+(q.b[1]-q.a[1])*t;
        out += `<path d="M${f(x+v[0]*s)} ${f(y+v[1]*s)}l${f(v[0]*(1-s-.1*(1+Math.sin(i*5))))} ${f(v[1]*(1-s-.1*(1+Math.sin(i*5))))}" stroke="${decor.wood}" stroke-width="${f(1+Math.abs(Math.sin(i*2.7))*1.6)}" opacity=".38"/>`;
      }
    }
    if (q === big && q.l > 24) {
      const dark = parseInt(decor.c.slice(1,3),16) < 0x90 || decor.wood;
      const lh = Math.min(q.l*.5, vl*.62*385/1500), lw = lh*1500/385, u = [v[0]/vl, v[1]/vl];
      let e = [(q.b[0]-q.a[0])/q.l, (q.b[1]-q.a[1])/q.l], o = q.a;
      if (u[0]*e[1]-u[1]*e[0] < 0) { e = [-e[0], -e[1]]; o = q.b; }
      const s = (vl-lw)/2, m = (q.l-lh)/2;
      out += `<image href="${dark ? logos.white : logos.color}" width="1500" height="385" transform="matrix(${[u[0]*lw/1500, u[1]*lw/1500, e[0]*lh/385, e[1]*lh/385, o[0]+u[0]*s+e[0]*m, o[1]+u[1]*s+e[1]*m].map(n => n.toFixed(4)).join(' ')})"/>`;
    }
  }
  holes.forEach((hh, i) => {
    out += `<clipPath id="${id}h${i}"><path d="${path(hh)}"/></clipPath><g clip-path="url(#${id}h${i})"><path d="${path(hh)}" fill="#0d3b3a"/>` +
      sides(hh, '#8fb0ad', true).map(q => quad(q, shade('#7d9f9c', q.light*.85))).join('') + `<path d="${path(hh)}" fill="url(#${id}s)"/></g>`;
  });
  const cut = p.shape.metal ? '#dfe6e7' : '#ffffff';
  out += `<path d="${path(outer)}${holes.map(path).join('')}" fill-rule="evenodd" fill="${cut}" stroke="#c9d6d4" stroke-width="1.2" stroke-linejoin="round"/>`;
  out += seals.map(s => `<path d="${path(s)}" fill="#1d2324"/>`).join('');
  const gx = (outer.reduce((s, q) => s+q[0], 0)/outer.length), gy = Math.max(...outer.map(q => q[1]));
  const sh = opt.shadow === false ? '' : `<g filter="url(#${id}b)" opacity=".42"><path d="${path([[gx-w*k*.5,gy-4],[gx+w*k*.5,gy+8],[gx+w*k*.5+v[0],gy+v[1]+26],[gx-w*k*.5+v[0],gy+v[1]+14]])}" fill="#00322f"/></g>`;
  return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#04302f" stop-opacity=".25"/><stop offset="1" stop-color="#04302f" stop-opacity=".7"/></linearGradient><filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter></defs>${sh}${out}`;
}

export function backdrop() {
  return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00a99f"/><stop offset="1" stop-color="#008b83"/></linearGradient></defs>
<rect width="1000" height="1000" fill="url(#bg)"/>
<path d="M0 760L190 470L245 545L400 300L520 490L580 410L1000 960V1000H0Z" fill="#00706d" opacity=".34"/>
<path d="M400 300L520 490L482 470L448 520L405 455L362 510L330 411Z" fill="#fff" opacity=".13"/>
<path d="M1000 640V1000H790Z" fill="#f68b00"/>`;
}
export const svg = (inner, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" role="img" aria-label="${label}">${inner}</svg>`;
