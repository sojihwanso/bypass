/* 어망(Fishing nets): AIS 부이가 줄지어 놓인 꺾은선. 줄에 닿으면(걸림) 게임 끝.
   Fishing nets laid as lines of AIS buoys; touching a net = game over. */
import { makeProj, D2R, R2D, wrap360, angDiff } from './geo.js';

export const NET_FOUL_NM = 0.03;

/* 점 p에서 선분 a-b까지 거리 / 선분-선분 최소 거리(교차하면 0). 평면 NM */
const ptSeg = (p, a, b) => {
  const dx = b.x - a.x, dy = b.y - a.y, vv = dx * dx + dy * dy;
  const t = vv < 1e-12 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / vv));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
};
const ccw = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const segSegDist = (a, b, c, d) => {
  const d1 = ccw(a, b, c), d2 = ccw(a, b, d), d3 = ccw(c, d, a), d4 = ccw(c, d, b);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
  return Math.min(ptSeg(a, c, d), ptSeg(b, c, d), ptSeg(c, a, b), ptSeg(d, a, b));
};
/* 꺾은선(평면 점 배열) 두 개의 최소 거리 */
const polyDist = (A, B) => {
  let m = Infinity;
  for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) m = Math.min(m, segSegDist(A[i], A[i + 1], B[j], B[j + 1]));
  return m;
};

/* gear 물표를 net별로 묶고 seq 순으로 정렬한 꺾은선 */
export function netLines(targets) {
  const m = new Map();
  for (const t of targets || []) { if (t.kind !== 'gear') continue; if (!m.has(t.net)) m.set(t.net, []); m.get(t.net).push(t); }
  return [...m].map(([net, a]) => ({ net, pts: a.sort((p, q) => p.seq - q.seq).map((t) => ({ lat: t.lat, lon: t.lon })) }));
}

/* 선분 a→b가 어떤 줄에 tol 안으로 붙거나 교차하면 그 net 번호, 아니면 null */
export function segHitsNet(a, b, lines, tol = NET_FOUL_NM) {
  if (!lines || !lines.length) return null;
  const P = makeProj(a.lat, a.lon), A = { x: 0, y: 0 }, B = { x: P.x(b.lon), y: P.y(b.lat) };
  for (const ln of lines) {
    const q = ln.pts.map((p) => ({ x: P.x(p.lon), y: P.y(p.lat) }));
    if (q.length === 1) { if (ptSeg(q[0], A, B) <= tol) return ln.net; continue; }
    for (let i = 0; i < q.length - 1; i++) if (segSegDist(A, B, q[i], q[i + 1]) <= tol) return ln.net;
  }
  return null;
}

/* 직진 항로(kn으로 minutes분)가 모든 줄에서 buf NM 넘게 떨어지면 true */
export function routeClearOfNets(lines, lat, lon, hdg, kn, minutes, buf) {
  const L = kn * minutes / 60, e = { lat: 0, lon: 0 }, P = makeProj(lat, lon);
  e.lat = P.lat(L * Math.cos(hdg * D2R)); e.lon = P.lon(L * Math.sin(hdg * D2R));
  return segHitsNet({ lat, lon }, e, lines, buf) === null;
}

/* 어망 배치(무작위). 줄마다 20번까지 다시 뽑고 그래도 안 되면 버린다. 통로·최소 줄 수 보장 없음.
   avoid: 상대선 항적 선분 [{a:{lat,lon}, b:{lat,lon}}] (0.4 NM 이상 띄움) */
export function makeNets({ own, rnd, avoid = [], landOk = () => true }) {
  const P = makeProj(own.lat, own.lon), U = (a, b) => a + (b - a) * rnd();
  const av = avoid.map((s) => [{ x: P.x(s.a.lon), y: P.y(s.a.lat) }, { x: P.x(s.b.lon), y: P.y(s.b.lat) }]);
  const th0 = U(0, 360), want = 3 + Math.floor(rnd() * 3), lines = []; // lines: 평면 점 배열 모음
  const inBand = (p) => { const r = Math.hypot(p.x, p.y), rel = angDiff(wrap360(Math.atan2(p.x, p.y) * R2D), own.hdg); return r >= 2 && r <= 10 && Math.abs(rel) <= 70; };
  for (let n = 0; n < want; n++) {
    for (let tr = 0; tr < 20; tr++) {
      const r = U(2.2, 9.6), rel = U(-65, 65), b0 = (own.hdg + rel) * D2R;
      let x = r * Math.sin(b0), y = r * Math.cos(b0), dir = th0 + U(-15, 15);
      const L = U(2, 5), segs = 3 + Math.floor(rnd() * 4), sl = L / segs, pts = [{ x, y }];
      for (let s = 0; s < segs; s++) {
        const k = Math.max(1, Math.round(sl / 0.16)), step = sl / k;
        for (let i = 0; i < k; i++) { x += step * Math.sin(dir * D2R); y += step * Math.cos(dir * D2R); pts.push({ x, y }); }
        dir += U(-8, 8);
      }
      const ok = pts.every((p) => inBand(p) && Math.hypot(p.x, p.y) > 1.5 && landOk(P.lat(p.y), P.lon(p.x)))
        && lines.every((o) => polyDist(pts, o) >= 0.6) && av.every((s) => polyDist(pts, s) > 0.4);
      if (ok) { lines.push(pts); break; }
    }
  }
  const out = [];
  lines.forEach((pts, i) => {
    const n = i + 1;
    pts.forEach((p, i2) => {
      const k = i2 + 1, mmsi = '98' + String(Math.floor(rnd() * 1e7)).padStart(7, '0');
      out.push({ id: `net${n}-${k}`, kind: 'gear', net: n, seq: k, ais: true, cls: 'B', nav: 'gear', shipType: 'FISHING GEAR', name: `NET ${n}-${String(k).padStart(2, '0')}`, mmsi, lat: P.lat(p.y), lon: P.lon(p.x), hdg: 0, kn: 0, L: 2, rcs: 0.5, h: 1, legs: [] });
    });
  });
  return out;
}
