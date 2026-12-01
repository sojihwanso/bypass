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

export const wrongWay = (lat, lon, cogDeg) => {
  const l = laneAt(lat, lon);
  return l.id !== null && angDiff(cogDeg, l.flowDeg) > 90;
};

export const onHazard = (lat, lon) => LAND.some((e) => hit(e, lat, lon));

/* 섹터: 0 동쪽 밖(104°23′E 동쪽), 9, 8, 7, −1 서쪽 끝(s7West 선) 지남 */
const SC = D.sectors;
const lineSide = ([a, b], lat, lon) => Math.sign((b[1] - a[1]) * (lat - a[0]) - (b[0] - a[0]) * (lon - a[1]));
const S7_INSIDE = lineSide(SC.s7West, 1.2, 103.6); /* 섹터 7 안쪽 기준점 */
export const sectorOf = (lat, lon) => {
  if (lon > SC.s9East[0][1]) return 0;
  if (lon > SC.s89[0][1]) return 9;
  if (lon > SC.s78[0][1]) return 8;
  return lineSide(SC.s7West, lat, lon) === S7_INSIDE ? 7 : -1;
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
