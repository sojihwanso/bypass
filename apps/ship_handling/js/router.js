/* 주소: #/<단원id> → 학습실, 그 밖은 첫 화면 */
export function parseHash(hash, units) {
  const h = (hash || '').replace(/^#/, '');
  if (!h.startsWith('/')) return h ? { view: 'home', section: h } : { view: 'home' };
  const id = h.slice(1).split(/[?/]/)[0];
  return units.some(x => x.id === id) ? { view: 'room', id } : { view: 'home' };
}
export const roomHref = id => '#/' + id;
