/* 싱가포르 해협 통항 모드(레이더) 어댑터: 공용 일정표(shared/sgstrait.js)를 레이더 세계로 잇는다.
   - sgDef: 세계 정의(자선 = SG.start, 컨테이너선 흘수 12 m, 맑음 고정, 조류는 시드로 0~2 kn(sgCurrent, ECDIS와 같음), 정밀 해안 SG, IALA A, 저장 안 함).
   - 조류는 모든 배를 똑같이 민다(엔진 stepTarget). 경로를 따르는 배(통과·횡단·소형선)는 조류를 보정한 선수 방위(CTS)로 대지 항적을 지킨다.
   - createSgState / sgTick: 배는 일정표(posAt)가 정한 자리에서 처음 나타나고(visibleSet), 그 뒤로는 앱 엔진(stepTarget)으로 움직인다.
     · 10초마다: 반경 24 NM 실체화·제거, 규칙 지키는 통과·횡단선 피항(giveWay, 위험 없으면 경로 복귀)
     · 2초마다: 통과·횡단선 경로 추종(steerOnPath처럼 앞쪽 점을 향함, 그 직선이 섬에 닿으면 더 가까운 점), 페리는 끝에서 감속·정박·되돌아감
     · 매 호출: 소형선은 posAt 배회점을 향함(피하지 않음), 묘박선은 제자리
   - 제거는 '일정상 사라짐(또는 경로 끝)' + '엔진상 위치도 24 NM 밖'일 때만(자선 가까이에서 갑자기 사라지지 않게).
   - 계획(plan) 객체는 고치지 않는다(경로는 복사해 씀). */
import { SG, ownRoute, trafficPlan, posAt, visibleSet, giveWay, lineClear, SG_R, createSgLog, evaluateSg, sgCurrent, ctsFor, waterFor } from '../../shared/sgstrait.js';
import { createShip, createTarget, stepShip, stepTarget, TELEGRAPH } from './sim.js';

/* 컨테이너선(약 6,500 TEU급, 길이 300 m, 흘수 12 m). K: 14 kn·타 35°에서 정상 선회 지름 ≈ 3.5L(1,050 m), T' = T·V/L ≈ 1.7 */
export const SHIP_CONT = { L: 300, B: 48, antH: 45, K: 0.0225, T: 70, V0: 14, maxRudder: 35, rudderRate: 3.6, speedTau: 240, maxRpm: 90, draft: 12 };

const VIS_S = 10, PATH_S = 2, SMALL_LEAD_S = 10;
const R = Math.PI / 180;
const kx = (lat) => Math.cos(lat * R) * 60;
const nmLL = (la1, lo1, la2, lo2) => Math.hypot((lo2 - lo1) * kx((la1 + la2) / 2), (la2 - la1) * 60);
const brgLL = (la1, lo1, la2, lo2) => ((Math.atan2((lo2 - lo1) * kx((la1 + la2) / 2), (la2 - la1) * 60) / R) + 360) % 360;
const TYPE = { container: 'CONTAINER', tanker: 'TANKER', bulk: 'BULK CARRIER', 'car carrier': 'VEHICLE CARRIER', ferry: 'PASSENGER', bunker: 'TANKER', tug: 'TUG', fishing: 'FISHING', pilot: 'PILOT VESSEL', pleasure: 'PLEASURE CRAFT', service: 'SERVICE', cargo: 'CARGO' };

export function sgDef(level = 'normal', seed = 1) {
  const tele = TELEGRAPH.reduce((b, x, i) => (Math.abs(x.kn - SG.start.kn) < Math.abs(TELEGRAPH[b].kn - SG.start.kn) ? i : b), 0);
  return {
    id: 'SG-' + level, ko: '혼잡해역 통항 (싱가포르)', en: 'Congested waters (Singapore Strait)', sgId: 'SG', level, seed,
    own: { lat: SG.start.lat, lon: SG.start.lon, hdg: SG.start.hdg, tele, spec: SHIP_CONT },
    targets: [], /* 처음 실체화는 sgTick 첫 호출 */
    weather: { kind: 'clear', fog: false, visNM: 10, sea: 1, windFrom: 0, windMs: 3, rain: [], ducting: false, interference: false, current: sgCurrent(seed) },
    coastOverride: 'SG', landFine: { cell: 0.01, half: 8 }, iala: 'A', save: false, durationMin: null,
  };
}

/* ---- 경로(복사본) 위치·추종 ---- */
function mkPath(path) {
  const pts = path.map((p) => [p[0], p[1]]), cum = [0];
  for (let i = 0; i < pts.length - 1; i++) cum.push(cum[i] + nmLL(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
  return { pts, cum, total: cum[cum.length - 1] };
}
/* 가장 가까운 구간(hint 둘레 창, hint<0이면 전체) → {i, s(경로 처음부터 NM)} */
function locate(pa, lat, lon, hint = -1) {
  const n = pa.pts.length - 1, i0 = hint < 0 ? 0 : Math.max(0, hint - 3), i1 = hint < 0 ? n - 1 : Math.min(n - 1, hint + 6), k = kx(lat);
  let best = Infinity, bi = Math.max(0, i0), bu = 0;
  for (let i = i0; i <= i1; i++) {
    const [a0, o0] = pa.pts[i], [a1, o1] = pa.pts[i + 1], ax = (o1 - o0) * k, ay = (a1 - a0) * 60, px = (lon - o0) * k, py = (lat - a0) * 60, l2 = ax * ax + ay * ay;
    const u = l2 ? Math.max(0, Math.min(1, (px * ax + py * ay) / l2)) : 0, d = Math.hypot(px - u * ax, py - u * ay);
    if (d < best) { best = d; bi = i; bu = u; }
  }
  return { i: bi, s: pa.cum[bi] + bu * (pa.cum[bi + 1] - pa.cum[bi]) };
}
function pointAt(pa, s) {
  s = Math.max(0, Math.min(pa.total, s)); let i = 0; while (i < pa.pts.length - 2 && s > pa.cum[i + 1]) i++;
  const L = pa.cum[i + 1] - pa.cum[i], f = L ? (s - pa.cum[i]) / L : 0, a = pa.pts[i], b = pa.pts[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

export function createSgState(def) {
  return { plan: trafficPlan(def.seed, def.level), level: def.level, ships: new Map(), inited: false, visT: 0, pathT: -1e9, cur: (def.weather && def.weather.current) || { set: 0, drift: 0 } };
}

function spawn(w, st, s, t) {
  const p = posAt(s, t); if (!p) return;
  const g = createTarget({ id: s.id, lat: p.lat, lon: p.lon, hdg: p.hdg, kn: p.kn, L: s.L, ais: s.ais, name: s.name, mmsi: s.mmsi, cls: s.kind === 'small' ? 'B' : 'A', kind: s.kind,
    shipType: TYPE[s.shipType] || String(s.shipType || 'CARGO').toUpperCase(), nav: s.kind === 'anchor' ? 'anchored' : s.shipType === 'fishing' ? 'fishing' : 'underway' });
  g.meta = { sg: true, kind: s.kind, ignoresRules: !!s.ignoresRules, lane: s.lane ?? null }; g.ignoresRules = !!s.ignoresRules;
  const m = { spec: s, dir: 1, avoid: false, done: false, baseKn: s.kn, dwellUntil: -Infinity, seg: 0 };
  if (s.kind === 'cross') { g.maxRot = 120; g.acc = 0.2; } /* 고속 페리·예인선: 빨리 돌고 빨리 서고 */
  if (s.kind === 'small') { g.maxRot = 180; g.acc = 0.5; }
  if (s.kind === 'anchor') { m.pos = { lat: p.lat, lon: p.lon }; g.want.kn = 0; }
  if (s.kind === 'transit' || s.kind === 'cross') {
    m.pa = mkPath(s.path); const L = locate(m.pa, p.lat, p.lon); m.seg = L.i; m.s = L.s;
    if (s.loop) { /* 왕복 위상: 가는 길 T · 정박 · 오는 길 T · 정박 (posAt과 같은 셈) */
      const T = (m.pa.total / s.kn) * 3600, P = 2 * T + 2 * s.dwell, tau = (((t - s.t0) % P) + P) % P;
      if (tau < T) m.dir = 1; else if (tau < T + s.dwell) { m.dir = -1; m.dwellUntil = t + (T + s.dwell - tau); } else if (tau < 2 * T + s.dwell) m.dir = -1; else { m.dir = 1; m.dwellUntil = t + (P - tau); }
      if (p.kn > 0) { /* 끝 바로 앞에서 나타나면 일정표(끝까지 전속)대로는 못 서서 해안으로 밀림 → 정지 거리에 맞춘 속력으로 */
        const rem = m.dir > 0 ? m.pa.total - m.s : m.s; g.kn = g.sog = g.want.kn = Math.min(g.kn, Math.max(2, Math.sqrt(7200 * g.acc * Math.max(0, rem - 0.05))));
      }
    }
  }
  st.ships.set(s.id, m); w.targets.push(g);
}

/* 경로 위 앞쪽 조준점: look NM 앞, 그 직선이 육지(섬)에 닿으면 절반씩 줄여 봄(경로 복귀·굽이에서 섬을 가로지르지 않게) */
function aimPoint(pa, lat, lon, s, dir, look) {
  for (let d = look; d >= 0.05; d /= 2) { const q = pointAt(pa, s + dir * d); if (lineClear(lat, lon, q[0], q[1])) return q; }
  return pointAt(pa, s + dir * 0.05);
}
/* 경로 추종 침로·속력(피항 중이 아닐 때). 페리는 끝에서 감속(정지 거리 = v²/(7200·acc))·정박·되돌아감 */
function pathStep(g, m, t, cur) {
  const s = m.spec, pa = m.pa, L = locate(pa, g.lat, g.lon, m.seg); m.seg = L.i; m.s = L.s;
  const q = aimPoint(pa, g.lat, g.lon, L.s, m.dir, s.kind === 'cross' ? 0.4 : 1.0), crs = brgLL(g.lat, g.lon, q[0], q[1]), hdg = ctsFor(crs, s.kn, cur); /* 조류 보정 */
  if (s.loop) {
    const rem = m.dir > 0 ? pa.total - L.s : L.s;
    if (t < m.dwellUntil) { g.want.kn = 0; g.want.hdg = hdg; m.baseHdg = hdg; m.baseKn = 0; return; } /* 정박 중: 다음 방향으로 돌아 둠 */
    if (rem <= 0.08) { m.dwellUntil = t + s.dwell; m.dir = -m.dir; g.want.kn = 0; m.baseKn = 0; return; }
    const kn = Math.min(s.kn, Math.max(2, Math.sqrt(7200 * (g.acc ?? 0.05) * Math.max(0, rem - 0.05))));
    g.want.hdg = ctsFor(crs, kn, cur); g.want.kn = kn; /* 터미널 앞 감속 중엔 느린 속력으로 보정(더 크게) */
  } else {
    if (L.s >= pa.total - 0.1) m.done = true;
    g.want.hdg = m.done ? g.hdg : hdg; g.want.kn = s.kn;
  }
  m.baseHdg = g.want.hdg; m.baseKn = g.want.kn;
}

function visibility(w, st, tq) {
  const o = w.own, have = new Set();
  for (const g of w.targets) if (st.ships.has(g.id)) have.add(g.id);
  const { add, drop } = visibleSet(st.plan, o.lat, o.lon, tq, SG_R.radar, have), dropSet = new Set(drop);
  /* 제거: 일정상 사라졌거나(drop) 경로 끝에 닿은 배 중 엔진상 위치도 반경 밖인 배만 */
  const gone = new Set();
  for (const g of w.targets) { const m = st.ships.get(g.id); if (!m || !(dropSet.has(g.id) || m.done)) continue; if (nmLL(o.lat, o.lon, g.lat, g.lon) > SG_R.radar) gone.add(g.id); }
  if (gone.size) { w.targets = w.targets.filter((g) => !gone.has(g.id)); for (const id of gone) st.ships.delete(id); }
  for (const s of add) if (!st.ships.has(s.id)) spawn(w, st, s, tq);
}

function giveWayAll(w, st, t) {
  const o = w.own, own = { lat: o.lat, lon: o.lon, cog: o.hdg ?? o.cog, sog: o.stw ?? o.sog ?? 0 }; /* 물 기준(조류는 두 배에 같음) */
  for (const g of w.targets) {
    const m = st.ships.get(g.id); if (!m || m.spec.ignoresRules || !m.pa || t < m.dwellUntil) continue;
    if (!m.avoid) pathStep(g, m, t, st.cur); /* 원침로·원속력(경로 추종값)을 기준으로 */
    if (t < m.dwellUntil || !(m.baseKn > 0)) continue;
    const r = giveWay({ lat: g.lat, lon: g.lon, cog: g.hdg, sog: g.kn, base: { hdg: m.baseHdg ?? g.hdg, kn: m.baseKn }, cur: st.cur }, own);
    if (r) { m.avoid = true; g.want.hdg = r.hdg; g.want.kn = r.kn; } else if (m.avoid) { m.avoid = false; pathStep(g, m, t, st.cur); }
  }
}

/* 매 엔진 소단계(≤0.25 s)마다 부름. w = {t, own, targets}(w.targets는 바꿔 끼울 수 있음). 반환: 사건 목록(지금은 없음) */
export function sgTick(w, st, dt) {
  const t = w.t;
  if (!st.inited) { st.inited = true; st.visT = t; visibility(w, st, 0); } /* 처음: t=0 기준 반경 안 전부 */
  else if (t - st.visT >= VIS_S) { st.visT = t; visibility(w, st, t); giveWayAll(w, st, t); }
  const doPath = t - st.pathT >= PATH_S; if (doPath) st.pathT = t;
  for (const g of w.targets) {
    const m = st.ships.get(g.id); if (!m) continue; const k = m.spec.kind;
    if (k === 'anchor') { g.want.kn = 0; g.kn = 0; g.lat = m.pos.lat; g.lon = m.pos.lon; g.sog = 0; g.cog = g.hdg; continue; } /* 조류에 안 밀림: AIS SOG·COG도 정지로 */
    if (k === 'small') { /* posAt 배회점(조금 앞)을 따라감 */
      const p = posAt(m.spec, t + SMALL_LEAD_S), d = nmLL(g.lat, g.lon, p.lat, p.lon);
      const wv = waterFor(d > 0.002 ? brgLL(g.lat, g.lon, p.lat, p.lon) : p.hdg, (d * 3600) / SMALL_LEAD_S, st.cur); /* 조류를 빼고 물 위로 */
      g.want.hdg = wv.hdg; g.want.kn = Math.min(m.spec.kn * 2 + 2 + (st.cur.drift || 0), wv.kn); continue;
    }
    if (doPath && !m.avoid) pathStep(g, m, t, st.cur);
    if (t < m.dwellUntil && g.kn < 0.5) { if (!m.hold) m.hold = { lat: g.lat, lon: g.lon }; g.lat = m.hold.lat; g.lon = m.hold.lon; g.sog = g.kn; g.cog = g.hdg; } else m.hold = null; /* 정박 중 제자리 */
  }
  return [];
}

/* ---- 무인 시뮬레이션(테스트·검증용): actions = [{every:true|t, fn(own)}] ---- */
export function simulateSg(def, actions = [], { dt = 1, durS = 3600, watch = null, collideNM = 0.03 } = {}) {
  const own = createShip({ lat: def.own.lat, lon: def.own.lon, hdg: def.own.hdg, tele: def.own.tele, spec: def.own.spec }); if (def.own.state) Object.assign(own, def.own.state);
  const w = { t: 0, own, targets: [] }, st = createSgState(def), log = createSgLog({ level: def.level, collideNM }), cur = { ...(def.weather.current || { set: 0, drift: 0 }) }, done = new Set(), counts = { min: Infinity, max: 0 };
  sgTick(w, st, 0);
  for (let t = 0; t <= durS; t += dt) {
    w.t = t;
    actions.forEach((a, i) => { if (a.every) a.fn(own); else if (!done.has(i) && a.t !== undefined && t >= a.t) { a.fn(own); done.add(i); } });
    log.sample({ t, own: { lat: own.lat, lon: own.lon, hdg: own.hdg, cog: own.cog, sog: own.sog, stw: own.stw }, targets: w.targets.map((g) => ({ id: g.id, lat: g.lat, lon: g.lon, ignoresRules: g.ignoresRules, kind: g.kind })) });
    let n = 0; for (const g of w.targets) if (nmLL(own.lat, own.lon, g.lat, g.lon) <= SG_R.radar) n++;
    counts.min = Math.min(counts.min, n); counts.max = Math.max(counts.max, n);
    if (watch) watch(w);
    if (log.result().done) break;
    for (let k = 0, h = 0.25; k < dt / h; k++) { stepShip(own, h, cur); for (const g of w.targets) stepTarget(g, h, w.t, cur); w.t += h; sgTick(w, st, h); }
  }
  const r = log.result();
  return { ...r, counts, eval: evaluateSg(r), route: ownRoute() };
}

/* 레이더 맵용 선: 통항로 경계(다각형), 분리대 테두리, Sector 경계선과 이름 위치 */
export function sgMapGeo() {
  const D = globalThis.SG_DATA, sc = D.sectors, west = (line, nm) => { const la = (line[0][0] + line[1][0]) / 2, lo = (line[0][1] + line[1][1]) / 2; return { lat: la, lon: lo - nm / kx(la) }; };
  return {
    lanes: D.lanes.map((l) => l.poly), sep: D.sep,
    sectors: [
      { a: sc.s9East[0], b: sc.s9East[1], label: 'SECTOR 9', at: west(sc.s9East, 1.5) },
      { a: sc.s89[0], b: sc.s89[1], label: 'SECTOR 8', at: west(sc.s89, 1.5) },
      { a: sc.s78[0], b: sc.s78[1], label: 'SECTOR 7', at: west(sc.s78, 1.5) },
      { a: sc.s7West[0], b: sc.s7West[1], label: 'SECTOR 7 WEST LIMIT · END', at: west(sc.s7West, -1.5) }, /* 끝 선: 이름은 동쪽(섹터 7 안) */
    ],
  };
}
