import { useRef } from 'react';
import { LOCK_MS } from '../motion.js';
import { Burger } from '../Photo.jsx';
import { itemOf, nameOf, unitPrice, usd } from '../order.js';
import { Back } from '../ui.jsx';

export default function Edit({ menu, t, draft, setDraft, editing, onDone, onBack }) {
  const b = itemOf(menu, draft);
  const set = (change) => setDraft({ ...draft, ...change });
  // One burger per press: the page changes only after the hash changes, so a fast second tap would still land here.
  const last = useRef(-Infinity);
  const done = () => {
    const now = performance.now();
    if (now - last.current < LOCK_MS) return;
    last.current = now;
    onDone();
  };
  const flip = (p) => set({ off: draft.off.includes(p) ? draft.off.filter((x) => x !== p) : [...draft.off, p] });

  return (
    <div className="ed">
      <div className="edp">
        <div className="edh"><Back t={t} onClick={onBack} /><h1 tabIndex={-1} dir="auto">{nameOf(b, t)}</h1><span /></div>
        <div className={'b' + (draft.combo ? ' co' : '')}>
          <Burger burger={b} line={draft} gap={30} all sizes="(min-width: 820px) 440px, 200px" />
          <img src="/img/fries.webp" alt="" /><img src="/img/pepsi.webp" alt="" />
        </div>
      </div>
      <div className="edo">
        {b.meatChoice && (
          <div><h2>{t.meat}</h2><div className="chips pick">
            {['beef', 'chicken'].map((m) => <button key={m} aria-pressed={draft.meat === m} onClick={() => set({ meat: m })}>{t[m]}</button>)}
          </div></div>
        )}
        <div><h2>{t.inside}</h2><div className="chips">
          {b.parts.map((p) => <button key={p} aria-pressed={!draft.off.includes(p)} onClick={() => flip(p)}>{t[p]}</button>)}
        </div></div>
        <div>
          <label className="row"><input type="checkbox" checked={draft.combo} onChange={(e) => set({ combo: e.target.checked })} /><span>{t.combo}</span><span className="n">+{usd(menu.combo.price)}</span></label>
          <div className="row">
            <select aria-label={t.dip} value={draft.dip ?? ''} onChange={(e) => set({ dip: e.target.value || null })}>
              <option value="">{t.nodip}</option>
              {menu.extras.filter((x) => x.group === 'sauces').map((x) => <option key={x.id} value={x.id}>{nameOf(x, t)}</option>)}
            </select>
            {draft.dip && <span className="n">+{usd(menu.dip.price)}</span>}
          </div>
        </div>
        <button className="pill redb cta" onClick={done}><span>{editing ? t.save : t.shootAdd}</span><span className="n">{usd(unitPrice(menu, draft))}</span></button>
      </div>
    </div>
  );
}
