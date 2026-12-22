export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// After a press that adds to the order, the same button ignores presses for this long, so a double tap adds once.
export const LOCK_MS = 700;

/** The photo drops from `from` into the order button. */
export function fly(from, to) {
  if (still() || !from || !to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), size = Math.min(a.width, 240);
  const card = document.createElement('div');
  card.className = 'pol';
  card.style.cssText = `position:fixed;z-index:9;pointer-events:none;width:${size}px;left:${a.left + (a.width - size) / 2}px;top:${a.top}px;padding-bottom:${size * 0.18}px`;
  const pic = document.createElement('div');
  pic.className = 'pic';
  pic.append(...[...(from.classList.contains('pic') ? from.childNodes : [from.firstElementChild])].map((n) => n.cloneNode(true)));
  card.append(pic);
  document.body.append(card);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + card.offsetHeight / 2);
  card.animate(
    [{ transform: 'rotate(-4deg)' }, { transform: 'rotate(-4deg)', offset: 0.3 }, { transform: `translate(${dx}px,${dy}px) rotate(-10deg) scale(${50 / size})` }],
    { duration: 650, easing: 'cubic-bezier(.5,0,.3,1)' },
  ).onfinish = () => card.remove();
}
