/* 싱가포르 해협 통항 기하(순수 계산, DOM 없음). 레이더·ECDIS 공용.
 * 자료: apps/shared/sg-data.js(globalThis.SG_DATA). 좌표는 [lat, lon] 도(°).
 * 판정 우선순위(laneAt): 분리대 안이면 inSep=true·id=null(→ wrongWay=false).
 *   분리대 밖에서 여러 통항로 폴리곤이 겹치면(DW는 EB와 겹침) 축선까지 거리가 가장 가까운 통항로를 택한다.
 *   flowDeg는 그 통항로의 가장 가까운 축선 구간 방위(DW는 동행). */
import './sg-data.js';

const D = globalThis.SG_DATA;
const R = Math.PI / 180;
const wrap = (d) => ((d % 360) + 360) % 360;
const angDiff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const kx = (lat) => Math.cos(lat * R) * 60; /* 경도 1° → NM */

/* 점-다각형(홀짝). poly: [[lat,lon]…] */
const inPoly = (poly, lat, lon) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [yi, xi] = poly[i], [yj, xj] = poly[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const bboxOf = (poly) => { let a = 90, b = -90, c = 360, d = -360; for (const [la, lo] of poly) { if (la < a) a = la; if (la > b) b = la; if (lo < c) c = lo; if (lo > d) d = lo; } return [a, b, c, d]; };
const withBox = (polys) => polys.map((p) => ({ p, b: bboxOf(p) }));
const hit = (e, lat, lon) => lat >= e.b[0] && lat <= e.b[1] && lon >= e.b[2] && lon <= e.b[3] && inPoly(e.p, lat, lon);

const LANES = D.lanes.map((l) => ({ id: l.id, poly: l.poly, box: bboxOf(l.poly), axis: l.axis, flow: l.flowDeg }));
const SEP = withBox(D.sep);
const LAND = withBox(D.land);

/* 축선에서 가장 가까운 구간: {d: NM, i: 구간 번호} */
const nearestSeg = (L, lat, lon) => {
  let best = Infinity, bi = 0;
  for (let i = 0; i < L.axis.length - 1; i++) {
    const [a0, o0] = L.axis[i], [a1, o1] = L.axis[i + 1], k = kx(lat);
    const ax = (o1 - o0) * k, ay = (a1 - a0) * 60, px = (lon - o0) * k, py = (lat - a0) * 60;
    const l2 = ax * ax + ay * ay, t = l2 ? Math.max(0, Math.min(1, (px * ax + py * ay) / l2)) : 0;
    const d = Math.hypot(px - t * ax, py - t * ay);
    if (d < best) { best = d; bi = i; }
  }
  return { d: best, i: bi };
};

export const laneAt = (lat, lon) => {
  if (SEP.some((e) => hit(e, lat, lon))) return { id: null, flowDeg: null, inSep: true };
  let best = null;
  for (const L of LANES) {
    if (lat < L.box[0] || lat > L.box[1] || lon < L.box[2] || lon > L.box[3] || !inPoly(L.poly, lat, lon)) continue;
    const s = nearestSeg(L, lat, lon);
    if (!best || s.d < best.d) best = { d: s.d, id: L.id, flowDeg: L.flow[s.i] };
  }
  return best ? { id: best.id, flowDeg: best.flowDeg, inSep: false } : { id: null, flowDeg: null, inSep: false };
};

/* 역방향: 통항로 안에서 흐름과 90° 넘게 어긋남. sog(kn)를 주면 2 kn 미만(정지·후진에 가까운 움직임)은 역방향으로 치지 않는다 */
export const WRONG_MIN_SOG = 2;
export const wrongWay = (lat, lon, cogDeg, sog) => {
  if (sog != null && !(sog >= WRONG_MIN_SOG)) return false;
  const l = laneAt(lat, lon);
  return l.id !== null && angDiff(cogDeg, l.flowDeg) > 90;
};

/* 육지(해안 0.1 NM 버퍼) 판정. 자주 불리므로(피항 항적·경로 복귀 직선 검사) 0.005° 격자로 빠르게:
 * 해안선 변이 지나지 않는 칸은 칸 안 모든 점이 칸 가운데와 같은 답(처음 물을 때 한 번 계산해 기억), 변이 지나는 칸만 다각형 검사. */
const hazSlow = (lat, lon) => LAND.some((e) => hit(e, lat, lon));
const HZ = (() => {
  let a = 90, b = -90, c = 360, d = -360;
  for (const e of LAND) { a = Math.min(a, e.b[0]); b = Math.max(b, e.b[1]); c = Math.min(c, e.b[2]); d = Math.max(d, e.b[3]); }
  const C = 0.005, ny = Math.floor((b - a) / C) + 1, nx = Math.floor((d - c) / C) + 1, edge = new Uint8Array(nx * ny), state = new Uint8Array(nx * ny), eps = 1e-9;
  const cy = (v) => Math.max(0, Math.min(ny - 1, Math.floor((v - a) / C))), cx = (v) => Math.max(0, Math.min(nx - 1, Math.floor((v - c) / C)));
  for (const e of LAND) {
    const P = e.p;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const y0 = cy(Math.min(P[i][0], P[j][0]) - eps), y1 = cy(Math.max(P[i][0], P[j][0]) + eps), x0 = cx(Math.min(P[i][1], P[j][1]) - eps), x1 = cx(Math.max(P[i][1], P[j][1]) + eps);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) edge[y * nx + x] = 1;
    }
  }
  return { a, b, c, d, C, nx, ny, edge, state };
})();
export const onHazard = (lat, lon) => {
  const H = HZ;
  if (!(lat >= H.a && lat <= H.b && lon >= H.c && lon <= H.d)) return false;
  const iy = Math.min(H.ny - 1, Math.floor((lat - H.a) / H.C)), ix = Math.min(H.nx - 1, Math.floor((lon - H.c) / H.C)), k = iy * H.nx + ix;
  if (H.edge[k]) return hazSlow(lat, lon);
  if (!H.state[k]) H.state[k] = hazSlow(H.a + (iy + 0.5) * H.C, H.c + (ix + 0.5) * H.C) ? 2 : 1;
  return H.state[k] === 2;
};

/* 섹터: 0 동쪽 밖(104°23′E 동쪽), 9, 8, 7, −1 서쪽 끝(s7West 선) 지남 */
const SC = D.sectors;
const lineSide = ([a, b], lat, lon) => Math.sign((b[1] - a[1]) * (lat - a[0]) - (b[0] - a[0]) * (lon - a[1]));
const S7_INSIDE = lineSide(SC.s7West, 1.2, 103.6); /* 섹터 7 안쪽 기준점 */
export const sectorOf = (lat, lon) => {
  if (lon > SC.s9East[0][1]) return 0;
  if (lon > SC.s89[0][1]) return 9;
  if (lon > SC.s78[0][1]) return 8;
  if (lineSide(SC.s7West, lat, lon) === S7_INSIDE) return 7;
  /* 끝은 Tg Piai–P. Karimun Kecil '선분'을 넘은 쪽만(무한 직선이면 Tg Piai 북동쪽 Tanjung Pelepas 앞바다도 끝으로 잡힘) */
  const [a, b] = SC.s7West, k = Math.cos(((a[0] + b[0]) / 2) * Math.PI / 180), ux = (b[1] - a[1]) * k, uy = b[0] - a[0];
  const u = (((lon - a[1]) * k) * ux + (lat - a[0]) * uy) / (ux * ux + uy * uy);
  return u >= 0 && u <= 1 ? -1 : 7;
};
export const passedEnd = (lat, lon) => sectorOf(lat, lon) === -1;

/* 시작: 104°23′E에서 동쪽 5 NM, WB 축선 위도(축선이 동쪽 끝에서 수평 접근하므로 보간) */
const WB = D.lanes.find((l) => l.id === 'WB');
const brg = (la1, lo1, la2, lo2) => wrap(Math.atan2((lo2 - lo1) * kx((la1 + la2) / 2), (la2 - la1) * 60) / R);
const nmBetween = (la1, lo1, la2, lo2) => Math.hypot((lo2 - lo1) * kx((la1 + la2) / 2), (la2 - la1) * 60);
const startLon = SC.s9East[0][1] + 5 / kx(1.44);
const startLat = (() => {
  const ax = WB.axis;
  for (let i = 0; i < ax.length - 1; i++) {
    const [a, o] = ax[i], [b, p] = ax[i + 1];
    if (o >= startLon && p <= startLon) return a + ((b - a) * (o - startLon)) / (o - p);
  }
  return ax[0][0];
})();

/* 서행 통항로(WB) WPT: 축선 꼭짓점 중 굽이마다, 끝은 s7West 너머 2 NM */
const WPT_IDX = [28, 70, 95, 103, 113, 146];
const buildRoute = () => {
  const ax = WB.axis, out = WPT_IDX.map((i, n) => ({ lat: ax[i][0], lon: ax[i][1], name: 'WPT' + (n + 1) }));
  let i = WPT_IDX[WPT_IDX.length - 1];
  while (i < ax.length - 1 && sectorOf(ax[i][0], ax[i][1]) !== -1) i++;
  let rest = 2, la = ax[i][0], lo = ax[i][1];
  while (i < ax.length - 1) {
    const [a, o] = ax[i + 1], d = nmBetween(la, lo, a, o);
    if (d >= rest) { const t = rest / d; la += (a - la) * t; lo += (o - lo) * t; rest = 0; break; }
    rest -= d; la = a; lo = o; i++;
  }
  out.push({ lat: la, lon: lo, name: 'WPT' + (out.length + 1) });
  return out;
};
let ROUTE = null;
export const ownRoute = () => (ROUTE || (ROUTE = buildRoute())).map((w) => ({ ...w }));

const first = ownRoute()[0];
export const SG = { start: { lat: startLat, lon: startLon, hdg: brg(startLat, startLon, first.lat, first.lon), kn: 14, draft: 12 } };

/* ───────── 교통 일정표(결정적) · 실체화 · 피항 규칙 ─────────
 * trafficPlan(seed, level): 같은 시드면 두 앱이 같은 배를 본다. 각 앱은 visibleSet으로 반경 안 배만 만들고
 * 처음 나타난 뒤에는 자기 엔진으로 움직인다(posAt은 '처음 나타날 때 위치'를 정한다).
 * kind: transit(통항로 통과, WB·EB, 일부 EB 탱커는 DW) · cross(페리, 터미널 사이 왕복) · small(소형선, 느린 배회) · anchor(묘박).
 * transit 경로는 통항로 끝에서 30 NM씩 연장해 자선 레이더 반경(24 NM) 밖에서 생기고 사라진다. */
export const SG_R = { radar: 24, ecdis: 18 };
const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/* 조류(두 앱 공통, 시드로 결정): 방향(SET) 0~359° 무작위, 세기(DRIFT) 0~2.0 kn(0.1 단위). 레이더 일반 모드의 0~4 kn을 이 해역에서는 2 kn까지로 자름.
   교통 일정표와 다른 난수열(시드 ^ 상수)을 써서 trafficPlan 결과는 그대로 */
export const SG_CUR_MAX = 2;
export const sgCurrent = (seed) => { const r = mulberry32(((seed >>> 0) ^ 0x5bd1e995) >>> 0); r(); const set = Math.floor(r() * 360), drift = Math.round(r() * SG_CUR_MAX * 10) / 10; return { set, drift }; };
/* 물 위 선수 방위·속력 + 조류 → 대지 침로·속력 */
export const groundOf = (hdg, kn, cur) => { const d = cur && cur.drift > 0 ? cur.drift : 0, R = Math.PI / 180, vx = kn * Math.sin(hdg * R) + d * Math.sin((cur ? cur.set : 0) * R), vy = kn * Math.cos(hdg * R) + d * Math.cos((cur ? cur.set : 0) * R); return { cog: ((Math.atan2(vx, vy) / R) + 360) % 360, sog: Math.hypot(vx, vy) }; };
/* 조류 보정 선수 방위(CTS): 대수 속력 kn로 대지 침로 cog를 지키려면 어디로 향해야 하나(가로 성분만 보정, 최대 ±44°) */
export const ctsFor = (cog, kn, cur) => {
  if (!cur || !(cur.drift > 0) || !(kn > 0.5)) return cog;
  const R = Math.PI / 180, cross = cur.drift * Math.sin((cur.set - cog) * R), a = Math.asin(Math.max(-0.7, Math.min(0.7, cross / kn))) / R;
  return (((cog - a) % 360) + 360) % 360;
};
/* 대지 속도(방위 brgG, 속력 knG)를 내려면 물 위로 어떻게 가야 하나: 물 위 속도 = 대지 속도 − 조류 → {hdg, kn}. 소형선 배회점 추종용 */
export const waterFor = (brgG, knG, cur) => {
  const d = cur && cur.drift > 0 ? cur.drift : 0; if (!d) return { hdg: brgG, kn: knG };
  const R = Math.PI / 180, vx = knG * Math.sin(brgG * R) - d * Math.sin(cur.set * R), vy = knG * Math.cos(brgG * R) - d * Math.cos(cur.set * R), kn = Math.hypot(vx, vy);
  return { hdg: kn > 1e-6 ? ((Math.atan2(vx, vy) / R) + 360) % 360 : brgG, kn };
};
const r5 = (v) => Math.round(v * 1e5) / 1e5;
const dest = (lat, lon, b, nm) => [lat + (nm * Math.cos(b * R)) / 60, lon + (nm * Math.sin(b * R)) / kx(lat)];
const W0 = 103 + 25 / 60, W1 = 104 + 28 / 60; /* 해협 안 경도 범위 */
const H_AHEAD = 4.5 * 3600, EXT = 30;

/* 점-선분 거리(NM) */
const segDist = (lat, lon, a, b) => {
  const k = kx(lat), ax = (b[1] - a[1]) * k, ay = (b[0] - a[0]) * 60, px = (lon - a[1]) * k, py = (lat - a[0]) * 60;
  const l2 = ax * ax + ay * ay, t = l2 ? Math.max(0, Math.min(1, (px * ax + py * ay) / l2)) : 0;
  return Math.hypot(px - t * ax, py - t * ay);
};

/* 통항로 기본 경로(연장 포함)와 꼭짓점별 옆 여유(NM) */
let LANE_GEO = null;
const laneGeo = () => {
  if (LANE_GEO) return LANE_GEO;
  const halfW = (L) => {
    const P = L.poly, hw = L.axis.map(([la, lo]) => { let d = Infinity; for (let i = 0; i < P.length; i++) d = Math.min(d, segDist(la, lo, P[i], P[(i + 1) % P.length])); return d; });
    return hw.map((_, i) => Math.min(...hw.slice(Math.max(0, i - 3), i + 4)));
  };
  const extend = (pts, hw) => {
    const [a, b] = pts, [y, z] = pts.slice(-2), bb = brg(b[0], b[1], a[0], a[1]), bf = brg(y[0], y[1], z[0], z[1]);
    const pre = [30, 20, 10].map((n) => dest(a[0], a[1], bb, n)), post = [10, 20, 30].map((n) => dest(z[0], z[1], bf, n));
    return { pts: [...pre, ...pts, ...post], hw: [0, 0, 0, ...hw, 0, 0, 0] };
  };
  const byId = (id) => D.lanes.find((l) => l.id === id);
  const wb = byId('WB'), eb = byId('EB'), dw = byId('DW');
  const ebHw = halfW(eb);
  const iIn = eb.axis.findLastIndex((p) => p[1] < dw.axis[0][1] - 0.003);
  const iOut = eb.axis.findIndex((p) => p[1] > dw.axis[dw.axis.length - 1][1] + 0.003);
  const dwPts = [...eb.axis.slice(0, iIn + 1), ...dw.axis, ...eb.axis.slice(iOut)];
  LANE_GEO = {
    WB: extend(wb.axis, halfW(wb)),
    EB: extend(eb.axis, ebHw),
    DW: extend(dwPts, dwPts.map(() => 0)),
  };
  return LANE_GEO;
};
/* 옆으로 f(−1 좌현 ~ +1 우현)만큼 비킨 경로 */
const offsetPath = (g, f) => g.pts.map((p, i) => {
  const a = g.pts[Math.max(0, i - 1)], b = g.pts[Math.min(g.pts.length - 1, i + 1)];
  const off = f * Math.max(0, g.hw[i] - 0.08);
  if (!off) return [r5(p[0]), r5(p[1])];
  const q = dest(p[0], p[1], brg(a[0], a[1], b[0], b[1]) + 90, off);
  return [r5(q[0]), r5(q[1])];
});
const pathLen = (path) => { let s = 0; for (let i = 0; i < path.length - 1; i++) s += nmBetween(...path[i], ...path[i + 1]); return s; };

/* 횡단 항로(COLREG 10(c): 통항로는 되도록 직각으로 횡단).
 * a→b 직선이 TSS(통항로·분리대)를 지나는 구간의 가운데 C에서, WB 흐름에 직각(b 쪽)인 침로로 TSS를 빠져나갈 때까지 곧게 건넌다.
 * 경로 = [a 쪽 첫 물길(+0.1 NM), TSS 앞 P1, TSS 뒤 P2, P2→b 직선이 처음 육지에 닿기 0.1 NM 전(또는 b)]. */
const inTss = (la, lo) => { const l = laneAt(la, lo); return l.id !== null || l.inSep; };
const WB_L = LANES.find((l) => l.id === 'WB');
const lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
const crossPath = (a0, b) => {
  const fw = (() => { const n = Math.ceil(nmBetween(...a0, ...b) / 0.05); for (let k = 0; k <= n; k++) { const p = lerp(a0, b, k / n); if (!onHazard(...p)) return dest(...p, brg(...a0, ...b), 0.1); } return a0; })();
  const n = Math.ceil(nmBetween(...fw, ...b) / 0.1); let s = -1, e = -1;
  for (let k = 0; k <= n; k++) { const p = lerp(fw, b, k / n); if (onHazard(...p)) break; if (inTss(...p)) { if (s < 0) s = k; e = k; } }
  const C = lerp(fw, b, (s + e) / 2 / n);
  let h = wrap(WB_L.flow[nearestSeg(WB_L, ...C).i] + 270);
  if (Math.cos((h - brg(...fw, ...b)) * R) < 0) h = wrap(h + 180);
  const exit = (hd) => { /* TSS 밖 0.2 NM 연속이면 0.1 NM 더 가서 멈춤, 육지면 0.1 NM 앞에서 멈춤 */
    let p = C, out = 0;
    for (let k = 0; k < 600; k++) { const q = dest(...p, hd, 0.05); if (onHazard(...q)) return dest(...p, hd, -0.1); p = q; out = inTss(...p) ? 0 : out + 1; if (out >= 4) return dest(...p, hd, 0.1); }
    return p;
  };
  const P1 = exit(wrap(h + 180)), P2 = exit(h);
  const E = (() => { const m = Math.ceil(nmBetween(...P2, ...b) / 0.1); let last = P2; for (let k = 1; k <= m; k++) { const p = lerp(P2, b, k / m); if (onHazard(...p)) return dest(...last, brg(...P2, ...b), -0.1); last = p; } return b; })();
  return [fw, P1, P2, E].map(([la, lo]) => [r5(la), r5(lo)]);
};
/* 횡단선 자료: 페리 8척(항로별 척수 FERRY_N)과 느린 급유선·예인선 3척(묘박지 → 남쪽 8 NM 방향) */
const FERRY_N = [2, 1, 1, 2, 2];
const SLOW_X = [['Eastern Bunkering A (AEBA) Sector E', 'bunker'], ['Eastern Petroleum B', 'bunker'], ['Eastern Holding A', 'tug']];
let CROSS_GEO = null;
const crossGeo = () => {
  if (CROSS_GEO) return CROSS_GEO;
  const ferries = D.ferries.map((f, i) => ({ name: f.name, kn: f.kn, n: FERRY_N[i] ?? 1, path: crossPath(f.a, f.b) }));
  const slow = SLOW_X.map(([nm0, type]) => {
    const a = D.anch.find((x) => x.name.startsWith(nm0)); if (!a) return null;
    const c = a.poly.reduce((s, p) => [s[0] + p[0] / a.poly.length, s[1] + p[1] / a.poly.length], [0, 0]);
    return { name: a.name, type, path: crossPath(c, dest(...c, 180, 8)) };
  }).filter(Boolean);
  CROSS_GEO = { ferries, slow };
  return CROSS_GEO;
};

/* 소형선 배회: 중심(path[0]) 둘레 반경 r(NM) 상자 안 리사주 곡선 */
const smallXY = (s, t) => {
  const o = s.orbit;
  return [o.r * Math.sin(o.w1 * t + o.p1), o.r * Math.sin(o.w2 * t + o.p2), o.r * o.w1 * Math.cos(o.w1 * t + o.p1), o.r * o.w2 * Math.cos(o.w2 * t + o.p2)];
};

/* posAt용 누적 길이 캐시 */
const GEOM = new WeakMap();
const geomOf = (s) => {
  let g = GEOM.get(s);
  if (!g) {
    const cum = [0], hd = [];
    for (let i = 0; i < s.path.length - 1; i++) { cum.push(cum[i] + nmBetween(...s.path[i], ...s.path[i + 1])); hd.push(brg(...s.path[i], ...s.path[i + 1])); }
    g = { cum, hd, total: cum[cum.length - 1] };
    GEOM.set(s, g);
  }
  return g;
};
const alongPath = (s, g, d) => {
  const c = g.cum; let lo = 0, hi = c.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= d) lo = m; else hi = m; }
  const L = c[hi] - c[lo], f = L ? (d - c[lo]) / L : 0, a = s.path[lo], b = s.path[hi];
  return { lat: a[0] + (b[0] - a[0]) * f, lon: a[1] + (b[1] - a[1]) * f, hdg: g.hd[lo] ?? 0 };
};

export const posAt = (s, t) => {
  if (s.kind === 'anchor') return { lat: s.path[0][0], lon: s.path[0][1], hdg: s.hdg, kn: 0 };
  if (s.kind === 'small') {
    const [x, y, vx, vy] = smallXY(s, t), c = s.path[0];
    const v = Math.hypot(vx, vy) * 3600;
    return { lat: c[0] + y / 60, lon: c[1] + x / kx(c[0]), hdg: v > 0.05 ? wrap(Math.atan2(vx, vy) / R) : s.orbit.h0, kn: v };
  }
  const g = geomOf(s);
  if (s.loop) { /* 왕복: 가는 길 T · 정박 dwell · 오는 길 T · 정박 dwell */
    const T = (g.total / s.kn) * 3600, P = 2 * T + 2 * s.dwell, tau = (((t - s.t0) % P) + P) % P;
    if (tau < T) return { ...alongPath(s, g, (tau / T) * g.total), kn: s.kn };
    if (tau < T + s.dwell) { const p = alongPath(s, g, g.total); return { ...p, kn: 0 }; }
    if (tau < 2 * T + s.dwell) { const p = alongPath(s, g, g.total * (1 - (tau - T - s.dwell) / T)); return { ...p, hdg: wrap(p.hdg + 180), kn: s.kn }; }
    const p = alongPath(s, g, 0); return { ...p, hdg: wrap(p.hdg + 180), kn: 0 };
  }
  const d = ((t - s.t0) * s.kn) / 3600;
  if (d < 0 || d > g.total) return null;
  return { ...alongPath(s, g, d), kn: s.kn };
};

/* 상대 위치·속력으로 CPA(NM)·TCPA(초) */
const vel = (h, v) => [v * Math.sin(h * R), v * Math.cos(h * R)];
const cpaOf = (tLat, tLon, tH, tV, oLat, oLon, oH, oV) => {
  const k = kx(oLat), rx = (tLon - oLon) * k, ry = (tLat - oLat) * 60;
  const [ax, ay] = vel(tH, tV), [bx, by] = vel(oH, oV), vx = ax - bx, vy = ay - by, v2 = vx * vx + vy * vy;
  const th = v2 > 1e-9 ? -(rx * vx + ry * vy) / v2 : 0;
  return { cpa: Math.hypot(rx + vx * th, ry + vy * th), tcpa: th * 3600 };
};

/* 피항 침로 h·속력 kn로 10분(+정지 여유 0.2 NM) 곧게 갈 때 육지(onHazard, 해안 0.1 NM 버퍼)에 닿지 않는가.
 * 이미 버퍼 안에 있으면 처음 0.3 NM 안에 빠져나가야 하고, 나간 뒤 다시 들어가면 안 된다. */
const AHEAD_S = 600, TRACK_STEP = 0.05;
export const trackClear = (lat, lon, h, kn, cur = null) => {
  if (cur && cur.drift > 0) { const g = groundOf(h, kn, cur); h = g.cog; kn = g.sog; } /* 조류가 있으면 대지 항적으로 */
  const nm = (Math.max(0, kn) * AHEAD_S) / 3600 + 0.2, n = Math.max(4, Math.ceil(nm / TRACK_STEP));
  let inside = onHazard(lat, lon);
  for (let k = 1; k <= n; k++) {
    const d = (nm * k) / n;
    if (onHazard(...dest(lat, lon, h, d))) { if (inside && d <= 0.3) continue; return false; }
    inside = false;
  }
  return !inside;
};
/* 두 점 사이 직선이 육지에 닿지 않는가(0.05 NM 간격). 처음 점이 버퍼 안이면 빠져나가는 동안은 봐준다.
 * 어댑터의 경로 복귀(경로 위 앞쪽 점을 향함)가 섬을 가로지르지 않게 쓴다. */
export const lineClear = (la1, lo1, la2, lo2) => {
  const n = Math.max(1, Math.ceil(nmBetween(la1, lo1, la2, lo2) / TRACK_STEP));
  let inside = onHazard(la1, lo1);
  for (let k = 1; k <= n; k++) {
    const f = k / n;
    if (onHazard(la1 + (la2 - la1) * f, lo1 + (lo2 - lo1) * f)) { if (inside) continue; return false; }
    inside = false;
  }
  return true;
};
/* 가까운 육지까지 대략 거리(NM, 12방위 × 0.05 NM 간격, rMax 넘으면 Infinity) */
const hazDist = (lat, lon, rMax = 0.3) => {
  if (onHazard(lat, lon)) return 0;
  for (let r = 0.05; r <= rMax + 1e-9; r += 0.05) for (let b = 0; b < 360; b += 30) if (onHazard(...dest(lat, lon, b, r))) return r;
  return Infinity;
};
/* 피항(COLREG 8·13·15·16): 원침로(base, 없으면 cog)로 CPA<1.0 NM·0<TCPA<15분이면 우현 20~60° 중 CPA≥1.0 최소각.
 * 60°로도 안 되면 60° 우현 + 속력 절반. 원침로로 위험이 없으면 null(원래 경로로 복귀).
 * - 자선이 이 배를 추월하는 중(자선이 이 배 원침로 기준 정횡 뒤 22.5°보다 뒤, 상대 방위 112.5°~247.5°)이면
 *   이 배는 유지선 → null(추월선인 자선이 피한다, 규칙 13).
 * - 육지: 고른 침로로 10분 동안 곧게 가면 육지에 닿는 침로는 버린다(trackClear). 이미 육지 0.3 NM 안이면
 *   더 다가가는 침로(0.1 NM 앞이 지금보다 육지에 가까움)도 버린다. 맞는 침로가 없으면 원침로 그대로 속력 절반.
 * base: 숫자(원침로) 또는 {hdg, kn}(원침로·원속력).
 * 조류가 있으면 물 기준으로 부른다: base = 물 위 선수 방위·대수 속력, own.cog/sog = 자선 선수 방위·대수 속력(조류는 두 배에 같아 상대 운동과 무관).
 *   tgt.cur(조류)를 주면 육지 확인(trackClear)은 대지 항적으로 한다. */
export const giveWay = (tgt, own) => {
  const bH = typeof tgt.base === 'number' ? tgt.base : tgt.base?.hdg ?? tgt.cog;
  const bV = typeof tgt.base === 'object' && tgt.base && tgt.base.kn != null ? tgt.base.kn : tgt.sog;
  const risk = (h, v) => cpaOf(tgt.lat, tgt.lon, h, v, own.lat, own.lon, own.cog, own.sog);
  if (!(bV > 0)) return null; /* 멈춘 배는 '변침'으로 피할 수 없다. 자선이 멈추거나 후진(sog ≤ 0)해도 상대선은 피한다(cpaOf가 음수 속력을 다룸) */
  const rel = wrap(brg(tgt.lat, tgt.lon, own.lat, own.lon) - bH);
  if (rel > 112.5 && rel < 247.5) return null; /* 추월당하는 배는 유지선 */
  const r0 = risk(bH, bV);
  if (!(r0.cpa < 1 && r0.tcpa > 0 && r0.tcpa < 900)) return null;
  const d0 = hazDist(tgt.lat, tgt.lon);
  const gH = (h, v) => (tgt.cur && tgt.cur.drift > 0 ? groundOf(h, v, tgt.cur).cog : h); /* 조류가 있으면 대지 침로로 */
  const ok = (h, v) => trackClear(tgt.lat, tgt.lon, h, v, tgt.cur) && (d0 === Infinity || !(hazDist(...dest(tgt.lat, tgt.lon, gH(h, v), 0.1)) < d0));
  for (let a = 20; a <= 60; a++) {
    const h = wrap(bH + a), r = risk(h, bV);
    if ((r.cpa >= 1 - 1e-6 || r.tcpa <= 0) && ok(h, bV)) return { hdg: h, kn: bV };
  }
  if (ok(wrap(bH + 60), bV / 2)) return { hdg: wrap(bH + 60), kn: bV / 2 };
  return trackClear(tgt.lat, tgt.lon, bH, bV / 2, tgt.cur) ? { hdg: bH, kn: bV / 2 } : null; /* 원침로마저 막히면 경로 복귀(경로는 물 위) */
};

/* 반경 실체화: t≤0이면 R 안 전부, 그 뒤로는 R−2~R 띠에서 처음 보이는 배만 add. have 안의 배는 R+3 밖이거나 경로가 끝나면 drop */
export const visibleSet = (plan, la, lo, t, Rn, have) => {
  const add = [], drop = [];
  for (const s of plan.ships) {
    const p = posAt(s, t), h = have.has(s.id);
    if (!p) { if (h) drop.push(s.id); continue; }
    const d = nmBetween(la, lo, p.lat, p.lon);
    if (h) { if (d > Rn + 3) drop.push(s.id); } else if (d <= Rn && (t <= 0 || d >= Rn - 2)) add.push(s);
  }
  return { add, drop };
};

/* 이름·MMSI */
const NA = ['PACIFIC', 'ORIENT', 'GOLDEN', 'SILVER', 'OCEAN', 'NORDIC', 'EASTERN', 'JADE', 'CORAL', 'MERIDIAN', 'HORIZON', 'AURORA', 'CRYSTAL', 'GRAND', 'ROYAL', 'PEARL', 'LUCKY', 'SOUTHERN', 'MARINA', 'TRITON', 'ATLAS', 'LIBRA', 'POLAR', 'SUNRISE'];
const NB = ['HARMONY', 'GLORY', 'PIONEER', 'SPIRIT', 'TRADER', 'VOYAGER', 'FORTUNE', 'DAWN', 'BREEZE', 'LEADER', 'PRIDE', 'VENTURE', 'HOPE', 'DIAMOND', 'PHOENIX', 'ENDEAVOUR', 'UNITY', 'SPLENDOUR', 'EXPRESS', 'BRAVE', 'NAVIGATOR', 'SERENITY', 'CHAMPION', 'ACE'];
const MID_BIG = [563, 564, 565, 566, 477, 538, 636, 351, 352, 353, 370, 371, 372, 373, 255, 240, 215, 311, 219, 248, 413, 440];
const MID_SMALL = [525, 525, 525, 533, 533, 563, 564];
const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
const between = (rnd, a, b) => a + (b - a) * rnd();

/* 통항 상선 종류: 속력(kn)·길이(m) */
const TYPES = [
  { n: 4, t: 'container', kn: [16, 20], L: [260, 366] },
  { n: 7, t: 'tanker', kn: [11, 14], L: [180, 250] },
  { n: 6, t: 'bulk', kn: [11, 13], L: [180, 292] },
  { n: 3, t: 'car carrier', kn: [16, 18], L: [180, 200] },
]; /* n: 20척 중 척수. 종류는 황금비 수열(시작점만 난수)로 골라 빠른 배·느린 배가 몰리지 않게 한다 → 해협 안 척수가 덜 출렁인다 */

export const trafficPlan = (seed, level) => {
  const rnd = mulberry32(seed >>> 0), geo = laneGeo(), own = SG.start;
  const names = new Set(), mmsis = new Set(), out = [];
  const nameOf = (mk) => { for (let i = 0; ; i++) { const n = mk() + (i > 3 ? ' ' + (i - 2) : ''); if (!names.has(n)) { names.add(n); return n; } } };
  const mmsiOf = (mids) => { for (;;) { const m = pick(rnd, mids) * 1e6 + 100000 + Math.floor(rnd() * 900000); if (!mmsis.has(m)) { mmsis.add(m); return m; } } };
  const big = () => nameOf(() => pick(rnd, NA) + ' ' + pick(rnd, NB));

  /* 통과 상선: 통항로당 평균 4.8척/h. 출발 시각 = 고른 격자(12.5분) + 지수분포 흔들림(평균 6.25분, 평균 0으로 맞춤).
   * 순수 지수 간격(갱신 과정)은 몇 시간에 걸쳐 밀도가 크게 출렁여 해협 안 20~30척을 벗어나므로, 흔들림만 지수분포로 둔다.
   * 같은 통항로에서 앞 배와 2분 넘게 띄운다. WB는 해협 안 길이가 짧고(69 vs 72 NM) 느린 DW 탱커가 없어 같은 4.8척/h면
   * 평균 22.7척이라, 해협 안 평균이 25척 안팎으로 맞도록 5.3척/h로 둔다. */
  const RATE = { WB: 5.3, EB: 4.8 };
  for (const lane of ['WB', 'EB']) {
    const mean = 3600 / RATE[lane];
    let gold = rnd(), prev = -Infinity;
    for (let k = Math.floor((-14 * 3600) / mean); ; k++) {
      let t = k * mean + (-Math.log(1 - rnd()) - 1) * mean * 0.5;
      if (t < prev + 120) t = prev + 120;
      if (t > H_AHEAD) break;
      prev = t;
      gold = (gold + 0.6180339887) % 1;
      let u = gold * 20, ty = TYPES[0]; for (const x of TYPES) { if (u < x.n) { ty = x; break; } u -= x.n; }
      let kn = between(rnd, ...ty.kn), L = between(rnd, ...ty.L), dw = false;
      if (lane === 'EB' && ty.t === 'tanker' && rnd() < 0.4) { dw = true; L = between(rnd, 300, 333); kn = between(rnd, 11, 13); }
      kn = Math.round(kn * 10) / 10;
      const f = dw ? 0 : Math.max(-0.7, Math.min(0.7, (-(kn - 15) / 5) * 0.6 + (rnd() - 0.5) * 0.3));
      const path = offsetPath(geo[dw ? 'DW' : lane], f);
      if (t + (pathLen(path) / kn) * 3600 < 0) continue; /* t=0 전에 이미 빠져나간 배 */
      const s = { kind: 'transit', lane, path, t0: Math.round(t), kn, L: Math.round(L), ais: true, name: big(), mmsi: mmsiOf(MID_BIG), shipType: ty.t, ignoresRules: false };
      if (dw) s.dw = true;
      out.push(s);
    }
  }

  /* 횡단선: 페리(왕복, 위상 엇갈림)와 느린 급유선·예인선(6~10 kn, 왕복). path는 배마다 복사(공유 금지) */
  const XG = crossGeo();
  XG.ferries.forEach((fr) => {
    for (let k = 0; k < fr.n; k++) {
      const kn = fr.kn, dwell = 600, T = (pathLen(fr.path) / kn) * 3600, P = 2 * T + 2 * dwell;
      out.push({ kind: 'cross', path: fr.path.map((p) => [...p]), t0: -Math.round(((k + rnd() * 0.5) / fr.n) * P), kn, L: Math.round(between(rnd, 35, 55)), ais: true,
        name: nameOf(() => pick(rnd, ['BATAM LINK', 'STRAIT FERRY', 'BINTAN JET', 'ISLAND STAR', 'SEA BRIDGE']) + ' ' + (1 + Math.floor(rnd() * 19))),
        mmsi: mmsiOf([563, 564, 565, 525]), shipType: 'ferry', ignoresRules: false, loop: true, dwell, route: fr.name });
    }
  });
  for (const sx of XG.slow) {
    const kn = Math.round(between(rnd, 6, 10) * 10) / 10, dwell = 900, T = (pathLen(sx.path) / kn) * 3600, P = 2 * T + 2 * dwell;
    out.push({ kind: 'cross', path: sx.path.map((p) => [...p]), t0: -Math.round(rnd() * P), kn, L: Math.round(sx.type === 'tug' ? between(rnd, 25, 40) : between(rnd, 60, 100)), ais: true,
      name: nameOf(() => (sx.type === 'tug' ? 'TUG ' : '') + pick(rnd, NA) + ' ' + (sx.type === 'tug' ? (1 + Math.floor(rnd() * 30)) : pick(rnd, ['SUPPLIER', 'FUELER', 'BUNKER']))),
      mmsi: mmsiOf([563, 564, 565, 566]), shipType: sx.type, ignoresRules: false, loop: true, dwell, route: sx.name });
  }

  /* 소형선 */
  const smallSpec = (c, r, onRoute) => {
    const kn = Math.round(between(rnd, 2, 7) * 10) / 10, w1 = kn / (3600 * r * 1.2) * (rnd() < 0.5 ? 1 : -1);
    const ty = pick(rnd, ['fishing', 'fishing', 'tug', 'pilot', 'pleasure', 'service']);
    const s = { kind: 'small', path: [[r5(c[0]), r5(c[1])]], t0: 0, kn, L: Math.round(between(rnd, 8, 30)), ais: rnd() < 0.4,
      name: nameOf(() => (ty === 'fishing' ? 'KM ' : ty === 'tug' ? 'TUG ' : '') + pick(rnd, ['SINAR', 'LAUT', 'BINTANG', 'CAHAYA', 'MUTIARA', 'HARAPAN', 'BERKAT', 'SEJATI']) + ' ' + (1 + Math.floor(rnd() * 40))),
      mmsi: mmsiOf(MID_SMALL), shipType: ty, ignoresRules: false,
      orbit: { r: Math.round(r * 1000) / 1000, w1, w2: w1 * 0.61, p1: rnd() * 6.283, p2: rnd() * 6.283, h0: Math.round(rnd() * 360) } };
    if (onRoute) s.onRoute = true;
    return s;
  };
  /* 배회 상자(한 변 2r)보다 0.08 NM 넓은 상자의 13×13 격자가 모두 물이어야 한다(격자 사이로 해안이 모서리를 스치는 것 막기).
   * 가운데부터 봐서 육지 후보를 빨리 버린다 */
  const boxClear = (c, r) => {
    if (onHazard(...c)) return false;
    const h = r + 0.08;
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (onHazard(c[0] + (h * i) / 6 / 60, c[1] + (h * j) / 6 / kx(c[0]))) return false;
    return true;
  };
  const RT = [[own.lat, own.lon], ...ownRoute().map((w) => [w.lat, w.lon])], segL = RT.slice(1).map((p, i) => nmBetween(...RT[i], ...p));
  const rtLen = segL.reduce((a, b) => a + b, 0);
  const onRt = (d) => { for (let i = 0; i < segL.length; i++) { if (d <= segL[i]) { const f = d / segL[i]; return [RT[i][0] + (RT[i + 1][0] - RT[i][0]) * f, RT[i][1] + (RT[i + 1][1] - RT[i][1]) * f, brg(...RT[i], ...RT[i + 1])]; } d -= segL[i]; } return [...RT[RT.length - 1], 0]; };
  const nOn = 4 + Math.floor(rnd() * 3), from = 10, slot = (rtLen - 4 - from) / nOn, smalls = [];
  for (let k = 0; k < nOn; k++) {
    for (let tries = 0; tries < 20; tries++) {
      const [la, lo, b] = onRt(from + k * slot + 1 + rnd() * (slot - 6)), r = between(rnd, 0.1, 0.16);
      const c = dest(la, lo, b + 90, (rnd() - 0.5) * 0.1);
      if (boxClear(c, r)) { smalls.push(smallSpec(c, r, true)); break; }
    }
  }
  for (let tries = 0; smalls.length < 20 && tries < 2000; tries++) {
    const c = [between(rnd, 1.05, 1.45), between(rnd, W0 + 0.03, W1 - 0.03)], r = between(rnd, 0.2, 0.6);
    if (nmBetween(...c, own.lat, own.lon) < 6 || !boxClear(c, r)) continue;
    if (smalls.some((s) => nmBetween(...s.path[0], ...c) < 1.5)) continue;
    smalls.push(smallSpec(c, r, false));
  }
  out.push(...smalls);

  /* 묘박선 30척: 실제 묘박지 안 */
  const anchors = [];
  for (let tries = 0; anchors.length < 30 && tries < 3000; tries++) {
    const a = pick(rnd, D.anch), [b0, b1, b2, b3] = bboxOf(a.poly), c = [between(rnd, b0, b1), between(rnd, b2, b3)];
    if (!inPoly(a.poly, ...c) || onHazard(...c) || anchors.some((s) => nmBetween(...s.path[0], ...c) < 0.3)) continue;
    const ty = pick(rnd, ['tanker', 'bulk', 'container', 'cargo', 'tanker']);
    anchors.push({ kind: 'anchor', path: [[r5(c[0]), r5(c[1])]], t0: 0, kn: 0, L: Math.round(between(rnd, 100, 300)), ais: true, name: big(), mmsi: mmsiOf(MID_BIG), shipType: ty, ignoresRules: false, hdg: Math.round(rnd() * 360), anch: a.name });
  }
  out.push(...anchors);

  /* 안전한 시작: t=0에 자선 3 NM 안, TCPA 0~10분·CPA<0.5 배는 뺀다 */
  const ships = out.filter((s) => {
    const p = posAt(s, 0); if (!p) return true;
    if (nmBetween(own.lat, own.lon, p.lat, p.lon) < 3) return false;
    const c = cpaOf(p.lat, p.lon, p.hdg, p.kn, own.lat, own.lon, own.hdg, own.kn);
    return !(c.tcpa >= 0 && c.tcpa <= 600 && c.cpa < 0.5);
  });
  ships.forEach((s, i) => { s.id = 'sg' + (i + 1); });

  /* 규칙 무시: normal 30%, hard 전부(통과·횡단만) */
  const tc = ships.filter((s) => s.kind === 'transit' || s.kind === 'cross');
  if (level === 'hard') for (const s of tc) s.ignoresRules = true;
  else { const idx = tc.map((_, i) => i); for (let i = 0; i < Math.round(tc.length * 0.3); i++) { const j = i + Math.floor(rnd() * (idx.length - i)); [idx[i], idx[j]] = [idx[j], idx[i]]; tc[idx[i]].ignoresRules = true; } }
  return { ships: ships.map(({ id, ...rest }) => ({ id, ...rest })), seed, level };
};

/* ───────── 판정·기록 ─────────
 * 실패: 충돌(거리 < collideNM)·좌초(onHazard 또는 w.grounded)·역방향(통항로 안에서 대수 속력 2 kn 이상 전진하며 선수 방위가 흐름과 90° 넘게 어긋난 채 30초 넘게 계속. stw·hdg를 안 주면 SOG·COG로).
 * 기록만: 분리대 진입, 0.5 NM 이내 접근, 최근접, 걸린 시간, 섹터 통과 시각, 규칙 무시선 수.
 * 끝: passedEnd → 'arrived'. 끝난 뒤 표본은 무시. state()/restore()는 JSON 그대로 왕복한다. */
export const WRONG_LIMIT_S = 30;
export const NEAR_SG_NM = 0.5;
const NEAR_LEAVE_NM = 0.6;

export const createSgLog = ({ level = 'normal', collideNM = 0.03 } = {}) => {
  let o;
  const fresh = () => ({
    level, collideNM, t0: null, last: null, done: false, end: null, t: 0, collisionWith: null,
    minD: null, minWith: null, nearN: 0, nearSec: 0, nearIn: [], sepN: 0, sepSec: 0, inSep: false,
    wrongStart: null, wrongLongest: 0, sectorT: { 9: null, 8: null, 7: null, end: null }, ignored: [],
  });
  o = fresh();
  const finish = (end, t) => { o.done = true; o.end = end; o.t = t - o.t0; };
  const sample = (w) => {
    if (o.done) return true;
    const { t, own } = w;
    if (o.t0 === null) o.t0 = t;
    const dt = o.last === null ? 0 : Math.max(0, t - o.last);
    o.last = t;
    const sec = sectorOf(own.lat, own.lon);
    if ((sec === 9 || sec === 8 || sec === 7) && o.sectorT[sec] === null) o.sectorT[sec] = t - o.t0;
    /* 목표: 충돌·최근접·0.5 NM */
    let anyNear = false;
    for (const g of w.targets || []) {
      if (g.ignoresRules && !o.ignored.includes(g.id)) o.ignored.push(g.id);
      const d = nmBetween(own.lat, own.lon, g.lat, g.lon);
      if (o.minD === null || d < o.minD) { o.minD = d; o.minWith = g.id; }
      const i = o.nearIn.indexOf(g.id);
      if (d < NEAR_SG_NM) { anyNear = true; if (i < 0) { o.nearIn.push(g.id); o.nearN++; } }
      else if (d > NEAR_LEAVE_NM && i >= 0) o.nearIn.splice(i, 1);
      if (d < o.collideNM && o.collisionWith === null) o.collisionWith = g.id;
    }
    if (anyNear) o.nearSec += dt;
    /* 분리대 */
    const ln = laneAt(own.lat, own.lon);
    if (ln.inSep) { if (!o.inSep) o.sepN++; o.sepSec += dt; }
    o.inSep = ln.inSep;
    /* 역방향 */
    /* 물 기준(대수 속력 stw·선수 방위 hdg를 주면 그것으로): 조류에 밀려 흐름 반대로 떠내려가는 정지선은 역방향이 아니고,
       조류를 거슬러 반대로 '전진'하는 배는 SOG가 작아도 역방향. stw를 안 주면 SOG, hdg를 안 주면 COG로 */
    const wv = own.stw != null ? own.stw : own.sog, wd = own.hdg != null ? own.hdg : own.cog;
    if (ln.id !== null && !(wv < WRONG_MIN_SOG) && angDiff(wd, ln.flowDeg) > 90) { /* 후진(stw < 0)·2 kn 미만(정지에 가까움)은 빼고 */
      if (o.wrongStart === null) o.wrongStart = t;
      o.wrongLongest = Math.max(o.wrongLongest, t - o.wrongStart);
    } else o.wrongStart = null;
    if (o.collisionWith !== null) { finish('collision', t); return true; }
    if (w.grounded === undefined ? onHazard(own.lat, own.lon) : w.grounded) { finish('grounding', t); return true; }
    if (o.wrongStart !== null && t - o.wrongStart > WRONG_LIMIT_S) { finish('wrongway', t); return true; }
    if (sec === -1) { o.sectorT.end = t - o.t0; finish('arrived', t); }
    return o.done; /* 끝났으면 true(호출 쪽이 result()를 매번 만들지 않게) */
  };
  const result = () => ({
    done: o.done, end: o.end, t: o.done ? o.t : o.t0 === null ? 0 : o.last - o.t0, collisionWith: o.collisionWith,
    minD: o.minD, minWith: o.minWith, near05: { n: o.nearN, sec: o.nearSec }, sepN: o.sepN, sepSec: o.sepSec,
    wrongLongest: o.wrongLongest, sectorT: { ...o.sectorT }, ignoredN: o.ignored.length, level: o.level,
  });
  const state = () => JSON.parse(JSON.stringify(o));
  const restore = (s) => { o = { ...fresh(), ...JSON.parse(JSON.stringify(s)) }; };
  return { sample, result, state, restore };
};

const mmss = (s) => { s = Math.round(s); return Math.floor(s / 60) + '분 ' + String(s % 60).padStart(2, '0') + '초'; };
const mmssEn = (s) => { s = Math.round(s); return Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s'; };
const secT = (v) => (v === null || v === undefined ? ['—', '—'] : [mmss(v), mmssEn(v)]);

export const evaluateSg = (r) => {
  const REASON = {
    arrived: ['싱가포르 해협 서쪽 끝까지 무사히 통과했습니다.', 'Cleared the western end of the Singapore Strait.'],
    collision: ['다른 선박과 충돌했습니다.', 'Collided with another vessel.'],
    grounding: ['좌초했습니다.', 'Ran aground.'],
    wrongway: ['통항로를 30초 넘게 역방향으로 항해했습니다.', 'Sailed against the traffic flow for more than 30 seconds.'],
  };
  const pass = r.end === 'arrived';
  const [rk, re] = REASON[r.end] || ['아직 끝나지 않았습니다.', 'Not finished yet.'];
  const [t9k, t9e] = secT(r.sectorT[9]), [t8k, t8e] = secT(r.sectorT[8]), [t7k, t7e] = secT(r.sectorT[7]), [tek, tee] = secT(r.sectorT.end);
  const all = r.level === 'hard';
  const rows = [
    ['결과', 'Result', (pass ? '합격 - ' + rk : r.end ? '불합격 - ' + rk : rk) + ' / ' + (pass ? 'PASS - ' + re : r.end ? 'NOT PASSED - ' + re : re)],
    ['걸린 시간', 'Elapsed', mmss(r.t) + ' / ' + mmssEn(r.t)],
    ['최근접 거리·상대', 'Closest approach', r.minD === null ? '—' : r.minD.toFixed(2) + ' NM · ' + (r.minWith ?? '—')],
    ['0.5 NM 이내 접근', 'Within 0.5 NM', r.near05.n + '회 · ' + mmss(r.near05.sec) + ' / ' + r.near05.n + ' times · ' + mmssEn(r.near05.sec)],
    ['분리대 진입', 'Separation zone entries', r.sepN + '회 · ' + mmss(r.sepSec) + ' / ' + r.sepN + ' times · ' + mmssEn(r.sepSec)],
    ['역방향 최장', 'Longest wrong-way run', Math.round(r.wrongLongest) + '초 / ' + Math.round(r.wrongLongest) + ' s'],
    ['Sector 9 진입', 'Sector 9 entered', t9k + ' / ' + t9e],
    ['Sector 8 진입', 'Sector 8 entered', t8k + ' / ' + t8e],
    ['Sector 7 진입', 'Sector 7 entered', t7k + ' / ' + t7e],
    ['해협 서쪽 끝', 'Western end', tek + ' / ' + tee],
    ['주변에 나타난 항법 무시 선박', 'Rule-ignoring ships seen nearby', all ? '전부 / all' : r.ignoredN + '척 / ' + r.ignoredN],
  ];
  return { pass, rows, reasonKo: rk, reasonEn: re };
};
