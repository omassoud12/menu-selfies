import { Photo } from './Photo.jsx';
import { countOf, totalOf, usd } from './order.js';

export const Back = ({ t, onClick }) => (
  <button className="ic back" aria-label={t.back} onClick={onClick}><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" /></svg></button>
);
export const Lang = ({ t, onClick }) => <button className="ic lang" aria-label={t.lg + ' ' + t.lgName} onClick={onClick}>{t.lg}</button>;

/** Last photo, number of items and total. */
export function Stack({ menu, order, t, miniRef }) {
  const last = order.at(-1);
  return (
    <>
      <span className="mini" ref={miniRef}>{last && <Photo menu={menu} line={last} t={t} sizes="50px" />}</span>
      <span><span dir="auto">{t.items(countOf(order))}</span><span className="n">{usd(totalOf(menu, order))}</span></span>
    </>
  );
}
