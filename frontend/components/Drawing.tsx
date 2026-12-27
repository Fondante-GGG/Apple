import type { Shape } from '@/lib/types';

/** Чертёж сечения с габаритами, строится по тем же точкам, что и рисунок. */
export function Drawing({ shape, label }: { shape: Shape; label: string }) {
  const all = shape.outer, X = all.map(p => p[0]), Y = all.map(p => p[1]);
  const x0 = Math.min(...X), y0 = Math.min(...Y), w = Math.max(...X) - x0, h = Math.max(...Y) - y0;
  const S = Math.max(w, h), k = 640 / S, ox = (1000 - w * k) / 2 + 40, oy = (1000 - h * k) / 2 - 40;
  const px = (x: number) => (x - x0) * k + ox, py = (y: number) => (y - y0) * k + oy;
  const path = (a: number[][]) => 'M' + a.map(p => `${px(p[0]).toFixed(1)} ${py(p[1]).toFixed(1)}`).join('L') + 'Z';
  const L = px(x0), R = px(x0 + w), T = py(y0), B = py(y0 + h), dy = B + 75, dx = L - 75;
  const arrow = (x: number, y: number, r: number) => <path d="M0 0l18-6v12z" transform={`translate(${x} ${y}) rotate(${r})`} />;
  return (
    <svg className="drawing" viewBox="0 0 1000 1000" role="img" aria-label={`${label}: ${Math.round(w)} × ${Math.round(h)} мм`}>
      <path d={path(shape.outer) + (shape.holes ?? []).map(path).join('')} fillRule="evenodd" className="cut" />
      {(shape.seals ?? []).map((s, i) => <path key={i} d={path(s)} className="seal" />)}
      <g className="dim">
        <path d={`M${L} ${B + 12}V${dy + 14}M${R} ${B + 12}V${dy + 14}M${L} ${dy}H${R}M${L - 12} ${T}H${dx - 14}M${L - 12} ${B}H${dx - 14}M${dx} ${T}V${B}`} />
        {arrow(L, dy, 0)}{arrow(R, dy, 180)}{arrow(dx, T, 90)}{arrow(dx, B, -90)}
        <text x={(L + R) / 2} y={dy + 48} textAnchor="middle">{Math.round(w)}</text>
        <text x={dx - 20} y={(T + B) / 2} textAnchor="middle" transform={`rotate(-90 ${dx - 20} ${(T + B) / 2})`}>{Math.round(h)}</text>
      </g>
    </svg>
  );
}
