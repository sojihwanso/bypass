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
      const k = i2 + 1, mmsi = '98' + String(n * 1000 + k).padStart(7, '0'); // net·seq로 결정(유일)
      out.push({ id: `net${n}-${k}`, kind: 'gear', net: n, seq: k, ais: true, cls: 'B', nav: 'gear', shipType: 'FISHING GEAR', name: `NET ${n}-${String(k).padStart(2, '0')}`, mmsi, lat: P.lat(p.y), lon: P.lon(p.x), hdg: 0, kn: 0, L: 2, rcs: 0.5, h: 1, legs: [] });
    });
  });
  return out;
}

const FV_NAMES = ['DAEJIN', 'HAENAM', 'SEOGWI', 'JINDO', 'WANDO', 'GEOMUN', 'CHUJA', 'HUKSAN', 'SINAN', 'YEONGGWANG'];

/* 어장 영역 좌표: 중심 기준 along(자선 침로 방향)·across(우현 방향) NM */
const areaFrame = (a) => {
  const Q = makeProj(a.lat, a.lon), h = a.hdg * D2R, s = Math.sin(h), c = Math.cos(h);
  return {
    Q,
    ac: (p) => { const x = Q.x(p.lon), y = Q.y(p.lat); return { al: x * s + y * c, ac: x * c - y * s }; },
    ll: (al, ac) => { const x = al * s + ac * c, y = al * c - ac * s; return { lat: Q.lat(y), lon: Q.lon(x) }; },
  };
};

/* 어선 무리 + 어망. 어망이 하나도 안 놓이면 어선은 모두 home 없이 영역을 떠돈다.
   Fishing fleet + nets. With no nets, all boats just scatter over the ground. */
export function makeFishery({ own, rnd, avoid = [], landOk = () => true }) {
  const buoys = makeNets({ own, rnd, avoid, landOk });
  const P = makeProj(own.lat, own.lon), h = own.hdg * D2R;
  const ctr = { lat: P.lat(6 * Math.cos(h)), lon: P.lon(6 * Math.sin(h)) };
  const area = { lat: ctr.lat, lon: ctr.lon, hdg: own.hdg, w: 10, h: 8 };
  const F = areaFrame(area), U = (a, b) => a + (b - a) * rnd();
  const inside = (p) => { const q = F.ac(p); return Math.abs(q.ac) <= area.w / 2 && Math.abs(q.al) <= area.h / 2; };
  const lines = netLines(buoys).map((l) => l.pts.map((p) => ({ x: P.x(p.lon), y: P.y(p.lat) })));
  const nBoat = 100 + Math.floor(rnd() * 31);
  const nAis = Math.round(nBoat * 0.5), nHome = lines.length ? Math.round(nBoat * 0.6) : 0;
  const shuf = (n, k) => { const a = Array.from({ length: n }, (_, i) => i < k); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const aisF = shuf(nBoat, nAis), homeF = shuf(nBoat, nHome);
  const mm0 = Math.floor(rnd() * 1e6), boats = [];
  const scatter = () => { for (let tr = 0; tr < 50; tr++) { const p = F.ll(U(-area.h / 2, area.h / 2), U(-area.w / 2, area.w / 2)); if (landOk(p.lat, p.lon)) return p; } return F.ll(0, 0); };
  const pickHome = () => {
    for (let tr = 0; tr < 60; tr++) {
      const ln = lines[Math.floor(rnd() * lines.length)], b = ln[Math.floor(rnd() * ln.length)], d = U(0.2, 1), th = U(0, 2 * Math.PI);
      const x = b.x + d * Math.sin(th), y = b.y + d * Math.cos(th), p = { lat: P.lat(y), lon: P.lon(x) };
      const dl = Math.min(...lines.map((q) => { let m = Infinity; for (let i = 0; i < q.length - 1; i++) m = Math.min(m, ptSeg({ x, y }, q[i], q[i + 1])); return m; }));
      if (dl >= 0.2 && dl <= 1 && inside(p) && landOk(p.lat, p.lon)) return p;
    }
    return null;
  };
  for (let i = 0; i < nBoat; i++) {
    const ais = aisF[i], home = homeF[i] ? pickHome() : null; // 홈 못 구하면 떠돌이
    let pos = home;
    if (home) { // 어망 근처에서 시작 (home에서 0~0.4 NM)
      for (let tr = 0; tr < 10 && pos === home; tr++) { const d = U(0, 0.4), th = U(0, 2 * Math.PI), Hp = makeProj(home.lat, home.lon), p = { lat: Hp.lat(d * Math.cos(th)), lon: Hp.lon(d * Math.sin(th)) }; if (inside(p) && landOk(p.lat, p.lon)) pos = p; }
    } else pos = scatter();
    boats.push({
      id: `fv${i}`, kind: 'fishing', ais, cls: 'B', nav: 'fishing', shipType: 'FISHING',
      name: ais ? `${FV_NAMES[Math.floor(rnd() * FV_NAMES.length)]} ${1 + Math.floor(rnd() * 99)}` : '',
      mmsi: ais ? '440' + String((mm0 + i * 7919) % 1e6).padStart(6, '0') : null,
      L: U(12, 30), rcs: ais ? null : U(3, 8), h: 3, lat: pos.lat, lon: pos.lon,
      hdg: U(0, 360), kn: home ? U(0, 3) : U(2, 6), home: home ? { lat: home.lat, lon: home.lon } : null, legs: [],
    });
  }
  return { buoys, boats, area };
}

/* 10초마다: 어선별 1~3분 주기로 침로 30~90° 변경·속력 재선택. home에서 1 NM 넘게 벗어나거나 영역 밖이면 안쪽으로.
   Per-boat timer g.nextTurn (초). Uses only the given rnd. */
export function fisheryTick(targets, area, rnd, dtSec) {
  const F = areaFrame(area), U = (a, b) => a + (b - a) * rnd();
  for (const g of targets) {
    if (g.kind !== 'fishing' || !g.want) continue;
    if (g.nextTurn === undefined) g.nextTurn = U(60, 180);
    g.nextTurn -= dtSec;
    const q = F.ac(g), out = Math.abs(q.ac) > area.w / 2 || Math.abs(q.al) > area.h / 2;
    let back = false;
    if (out) { const Hp = makeProj(g.lat, g.lon); g.want.hdg = wrap360(Math.atan2(Hp.x(area.lon), Hp.y(area.lat)) * R2D); back = true; }
    else if (g.home) { const Hp = makeProj(g.lat, g.lon), dx = Hp.x(g.home.lon), dy = Hp.y(g.home.lat); if (Math.hypot(dx, dy) > 1) { g.want.hdg = wrap360(Math.atan2(dx, dy) * R2D); back = true; } }
    if (g.nextTurn <= 0) {
      g.nextTurn = U(60, 180);
      if (!back) { g.want.hdg = wrap360(g.want.hdg + (rnd() < 0.5 ? -1 : 1) * U(30, 90)); g.want.kn = g.home ? U(0, 3) : U(2, 6); }
    }
  }
}
