// Ranks, and the animal colours and window surprises they unlock.
'use strict';

// ---- Ranks ----
const RANKS = [
  [0, 'First Year'],
  [50, 'Second Year'],
  [150, 'Third Year'],
  [300, 'Prefect'],
  [600, 'Quidditch Captain'],
  [1000, 'Head Student'],
  [1500, 'Potions Master'],
  [2500, 'Head of House'],
];

const allPoints = () => totalOf(['0000-00-00', '9999-12-31']).n * 10;
const rankAt = (p) => RANKS.filter((x) => x[0] <= p).length - 1;
function renderRank() {
  const p = allPoints(),
    i = rankAt(p),
    next = RANKS[i + 1];
  $('rank').textContent = RANKS[i][1];
  $('rankBar').style.width = (next ? ((p - RANKS[i][0]) / (next[0] - RANKS[i][0])) * 100 : 100) + '%';
  $('rankText').textContent = next
    ? `${p.toLocaleString()} points in all. ${next[0] - p} more to become ${next[1]}.`
    : `${p.toLocaleString()} points in all. You reached the highest rank.`;
  document.querySelectorAll('.gift').forEach((g) => (g.style.display = p >= +g.dataset.need ? '' : 'none'));
  const skin = SKINS[S.house].find((x) => x[0] === mySkin() && p >= x[2]) || SKINS[S.house][0];
  if (S.house === 'slytherin') $('snake').dataset.skin = skin[0];
  else paint($('beast'), skin[3]);
  $('skins').replaceChildren(
    ...SKINS[S.house].map(([id, name, need, colours]) => {
      const open = p >= need,
        swatch = el('i', {}),
        b = el(
          'button',
          {
            type: 'button',
            disabled: !open,
            onclick() {
              wearSkin(id);
              save();
              renderRank();
            },
          },
          swatch,
          open ? name : `${name}, ${need.toLocaleString()} points`,
        );
      if (colours) {
        const c = colours.split(' ');
        swatch.style.cssText = `border-color:${c[3]};background:${c[0]}`;
      } else b.dataset.skin = id;
      b.setAttribute('aria-pressed', skin[0] === id);
      return b;
    }),
  );
  $('ranks').replaceChildren(
    ...RANKS.map(([need, name], n) =>
      el(
        'li',
        { className: p >= need ? 'won' : '' },
        el('b', { textContent: name }),
        el('em', { textContent: need.toLocaleString() + ' points', style: 'font-style:normal' }),
        el('span', { textContent: GIFTS[S.house][n] }),
      ),
    ),
  );
}
function renderProgress() {
  renderPoints();
  renderGoal();
  renderRank();
}
