// Everything about an order: prices, notes and the WhatsApp message.
export const usd = (cents) => '$' + (cents / 100).toFixed(2);
export const freshBurger = (b) => ({ type: 'burger', id: b.id, meat: b.meat, off: [], combo: false, dip: null });
export const itemOf = (menu, l) => (l.type === 'extra' ? menu.extras : menu.burgers).find((x) => x.id === l.id);

export const MAX_QTY = 50;

/** An item's name in the customer's language. The WhatsApp message always uses the English name, for the kitchen. */
export const nameOf = (item, t) => (t.id === 'ar' && item.ar) || item.name;
const KITCHEN = { id: 'en' };

export function unitPrice(menu, l) {
  const item = itemOf(menu, l);
  if (l.type === 'extra') return item.sizes.find((s) => s.id === l.size).price;
  return item.price + (l.combo ? menu.combo.price : 0) + (l.dip ? menu.dip.price : 0);
}
export const totalOf = (menu, order) => order.reduce((sum, l) => sum + l.qty * unitPrice(menu, l), 0);
export const countOf = (order) => order.reduce((n, l) => n + l.qty, 0);

/** A size's name: a word from i18n.js in the customer's language, or the label as it is (S, M, L). */
export const sizeName = (t, s) => t[s.label] ?? s.label;

/** What is inside a burger, from the menu: "Beef, cheese, lettuce…". */
export const aboutOf = (b, t) => [
  b.meatChoice ? t.beef + t.or + t.chicken.toLowerCase() : t[b.meatLabel ?? b.meat],
  ...b.parts.map((p) => t[p]),
].join(t.sep);

/** names: the language of item names in the note (the customer's, or KITCHEN for the WhatsApp message). */
export function noteOf(menu, l, t, names = t) {
  const item = itemOf(menu, l);
  if (l.type === 'extra') return sizeName(t, item.sizes.find((s) => s.id === l.size));
  const dip = l.dip && menu.extras.find((x) => x.id === l.dip);
  return [l.meat !== item.meat && t[l.meat], l.combo && t.cm, ...l.off.map((p) => t.no + t[p]), dip && t.dipx + nameOf(dip, names)].filter(Boolean).join(' · ');
}

const keyOf = (l) => JSON.stringify([l.type, l.id, l.size, l.meat, [...(l.off ?? [])].sort(), l.combo, l.dip]);
// Same item twice becomes one line; the newest line goes last.
export function addLine(order, line, qty = 1) {
  const key = keyOf(line);
  const same = order.find((l) => keyOf(l) === key);
  return [...order.filter((l) => l !== same), { ...line, qty: Math.min(MAX_QTY, (same?.qty ?? 0) + qty) }];
}

// Drops saved lines that no longer exist on the menu.
export function validLines(menu, lines) {
  return (Array.isArray(lines) ? lines : []).filter((l) => {
    const item = l && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= MAX_QTY && itemOf(menu, l);
    if (!item) return false;
    if (l.type === 'extra') return item.sizes.some((s) => s.id === l.size);
    return Array.isArray(l.off) && l.off.every((p) => item.parts.includes(p)) && (l.meat === item.meat || item.meatChoice) && (!l.dip || menu.extras.some((x) => x.id === l.dip));
  });
}

/** The order as WhatsApp text, always in Arabic: the restaurant reads it. */
export function orderMessage(menu, order, who, t) {
  const name = who.name.trim(), address = who.address.trim(), note = (who.note ?? '').trim();
  return [
    t.msgNew, '',
    ...order.flatMap((l) => {
      const note = noteOf(menu, l, t, KITCHEN);
      return [`${l.qty} × ${itemOf(menu, l).name} - ${usd(l.qty * unitPrice(menu, l))}`, ...(note ? ['   ' + note] : [])];
    }), '',
    t.total + ': \u200E' + usd(totalOf(menu, order)),
    ...(name ? [t.who + ': ' + name] : []),
    t.msgAddr + ': ' + address,
    ...(note ? [t.msgNote + ': ' + note] : []),
  ].join('\n');
}

export const whatsappUrl = (number, message) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
