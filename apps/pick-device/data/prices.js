// tools/refresh.py가 만든다. 손으로 고치지 않는다. prices: 에누리 상품 번호 → [값, 확인한 날]
(function (root) {
const D = {"prices":{},"run":"2026-12-29"};
root.GF = Object.assign(root.GF || {}, { PRICES: D.prices });
if (typeof module !== 'undefined') module.exports = D.prices;
})(typeof window !== 'undefined' ? window : globalThis);
