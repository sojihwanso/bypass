/* 해안선: ECDIS 앱의 전체 해상도 데이터(../ecdis/coast/cNN.txt)를 같이 씀.
   형식(ECDIS index.html decodeVar·loadCol과 같음): base64 → varint 스트림.
   열 ci = floor((lon+180)/10), 타일 rj = floor((lat+90)/10), 좌표 = 타일 원점 + 정수/FULLQ (zigzag 차분). */
export const FULLQ = 20000;
const pad2 = (n) => String(n).padStart(2, '0');
/* 해안선 받기(파일 하나가 약 1~2 MB): 전체 시간이 아니라 '15초 동안 아무것도 안 오면' 포기 — 느린 망에서도 받는 중이면 끝까지 받고,
   네트워크가 완전히 멈췄을 때만 '해역 준비 중'을 끝냄 */
const IDLE_MS = 15000;
const defaultFetch = (ci) => fetchText('../ecdis/coast/c' + pad2(ci) + '.txt');
/* 레이더용 작은 파일(열 파일에서 10°×10° 타일 하나만 떼어 낸 것, 같은 형식): 한국·일본 서쪽·동중국해·싱가포르. 나머지 해역은 열 파일 전체를 받음 */
const TILES = new Set(['28-09', '30-11', '30-12', '30-13', '31-12', '31-13']);
const tileFetch = (key) => fetchText('coast/c' + key + '.txt');
function fetchText(url) {
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null; let tm = null;
  const poke = () => { if (!ac) return; clearTimeout(tm); tm = setTimeout(() => ac.abort(), IDLE_MS); };
  poke();
  return fetch(url, ac ? { signal: ac.signal } : undefined).then(async (r) => {
    if (!r.ok) throw r.status;
    if (!r.body || !r.body.getReader || typeof TextDecoder === 'undefined') { poke(); return await r.text(); }
    const rd = r.body.getReader(), dec = new TextDecoder(); let out = '';
    for (;;) { const { done, value } = await rd.read(); if (done) break; poke(); out += dec.decode(value, { stream: true }); }
    return out + dec.decode();
  }).finally(() => clearTimeout(tm));
}

export function reader(u8, start) {
  let p = start;
  const rv = () => { let v = 0, s = 0, b; do { b = u8[p++]; v += (b & 127) * Math.pow(2, s); s += 7; } while (b & 128); return v; };
  const zz = (v) => (v % 2 ? -(v + 1) / 2 : v / 2);
  return { rv, zz, pos: () => p };
}

export function decodeColumn(b64) {
  const bin = atob(b64.trim()), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  let d = reader(u, 0);
  const nt = d.rv(), tiles = {};
  for (let t = 0; t < nt; t++) {
    const rj = d.rv(), len = d.rv(), st = d.pos(), dd = reader(u, st), nr = dd.rv(), rings = [];
    for (let r = 0; r < nr; r++) {
      const cnt = dd.rv(), q = new Int32Array(cnt * 2);
      let x = 0, y = 0;
      for (let i = 0; i < cnt; i++) { x += dd.zz(dd.rv()); y += dd.zz(dd.rv()); q[i * 2] = x; q[i * 2 + 1] = y; }
      rings.push(q);
    }
    tiles[rj] = rings;
    d = reader(u, st + len);
  }
  return tiles;
}

/* 타일 고리 → 경위도 쌍 (lon, lat 번갈아) */
export function ringsToLonLat(ci, rj, rings) {
  const cx = -180 + ci * 10, cy = -90 + rj * 10;
  return rings.map((q) => { const o = new Float64Array(q.length); for (let i = 0; i < q.length; i += 2) { o[i] = cx + q[i] / FULLQ; o[i + 1] = cy + q[i + 1] / FULLQ; } return o; });
}

function bboxOf(r) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < r.length; i += 2) { if (r[i] < x0) x0 = r[i]; if (r[i] > x1) x1 = r[i]; if (r[i + 1] < y0) y0 = r[i + 1]; if (r[i + 1] > y1) y1 = r[i + 1]; } return { x0, x1, y0, y1 }; }

/* 열 해독 결과 캐시: 불러오는 함수마다 따로(테스트·실패 대체 함수가 섞이지 않게) */
const CACHE = new WeakMap();
function column(fetchText, ci) {
  let m = CACHE.get(fetchText); if (!m) CACHE.set(fetchText, (m = new Map()));
  if (!m.has(ci)) { const p = Promise.resolve(fetchText(ci)).then(decodeColumn); m.set(ci, p); p.catch(() => { const t = setTimeout(() => { if (m.get(ci) === p) m.delete(ci); }, 60000); if (t && t.unref) t.unref(); }); } // 실패는 1분 동안 기억(해역 9곳을 돌며 같은 파일을 매번 처음부터 다시 받지 않게), 그 뒤 다시 시도
  return m.get(ci);
}
/* 타일 하나의 고리들: 작은 파일이 있으면 그것을, 없거나 못 받으면 열 파일에서 */
async function tileRings(fetchText, ci, rj) {
  const key = pad2(ci) + '-' + pad2(rj);
  if (fetchText === defaultFetch && TILES.has(key)) { try { return (await column(tileFetch, key))[rj]; } catch (e) {} }
  return (await column(fetchText, ci))[rj];
}
/* bbox 안 육지 고리만 모아 돌려줌. 불러오기 실패해도 reject하지 않음 */
export async function loadLand(bbox, fetchText = defaultFetch) {
  const out = [];
  try {
    const c0 = Math.floor((bbox.lon0 + 180) / 10), c1 = Math.floor((bbox.lon1 + 180) / 10);
    for (let c = c0; c <= c1; c++) {
      const ci = ((c % 36) + 36) % 36;
      for (let rj = Math.floor((bbox.lat0 + 90) / 10); rj <= Math.floor((bbox.lat1 + 90) / 10); rj++) {
        const rings = await tileRings(fetchText, ci, rj); if (!rings) continue;
        for (const r of ringsToLonLat(ci, rj, rings)) {
          const b = bboxOf(r);
          if (b.x1 < bbox.lon0 || b.x0 > bbox.lon1 || b.y1 < bbox.lat0 || b.y0 > bbox.lat1) continue;
          r.bb = b; out.push(r);
        }
      }
    }
    return { rings: out, ok: true };
  } catch (e) {
    return { rings: [], ok: false };
  }
}

/* 고리 하나라도 점을 품으면 육지(고리마다 짝홀 규칙) */
export function pointInLand(rings, lat, lon) {
  for (const r of rings) {
    const b = r.bb || (r.bb = bboxOf(r));
    if (lon < b.x0 || lon > b.x1 || lat < b.y0 || lat > b.y1) continue;
    let inside = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) return true;
  }
  return false;
}
