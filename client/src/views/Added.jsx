import { Photo } from '../Photo.jsx';
import { itemOf, noteOf, totalOf, unitPrice, usd } from '../order.js';

export default function Added({ menu, t, order, onAnother, go }) {
  const line = order.at(-1);
  return (
    <div className="ad"><div>
      <h1 tabIndex={-1}>{t.added}</h1>
      <div className="bigp"><div>
        <Photo menu={menu} line={line} sizes="320px" />
        <h2>{itemOf(menu, line).name}</h2>
        <p><span dir="auto">{noteOf(menu, line, t)}</span><span className="n">{usd(unitPrice(menu, line))}</span></p>
      </div></div>
      <div className="g">
        <button className="pill yel" onClick={onAnother}>{t.another}</button>
        <button className="pill line" onClick={() => go('orders')}><span>{t.see}</span><span className="n">{usd(totalOf(menu, order))}</span></button>
      </div>
    </div></div>
  );
}
