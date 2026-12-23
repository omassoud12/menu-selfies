import { useEffect, useRef, useState } from 'react';
import { T } from '../i18n.js';
import { Burger, Photo } from '../Photo.jsx';
import { MAX_QTY, freshBurger, itemOf, nameOf, noteOf, orderMessage, totalOf, unitPrice, usd, whatsappUrl } from '../order.js';
import { Back, Lang } from '../ui.jsx';

export default function Orders({ menu, t, order, setOrder, who, setWho, onLang, onEdit, onStart, go }) {
  const [sent, setSent] = useState(null);
  const [state, setState] = useState('idle'); // idle | need
  const [copied, setCopied] = useState(false);
  const addr = useRef(null), msg = useRef(null), wa = useRef(null);
  const touch = () => { setSent(null); setState('idle'); };
  useEffect(() => { if (sent) wa.current?.focus(); }, [sent]);

  // A line taken out with "−" can come back for 4 seconds, in the same place.
  const [gone, setGone] = useState(null); // { line, at }
  const goneTimer = useRef(0);
  useEffect(() => () => clearTimeout(goneTimer.current), []);
  const change = (i, d) => {
    touch();
    const line = order[i];
    if (line.qty + d <= 0) {
      setGone({ line, at: i });
      clearTimeout(goneTimer.current);
      goneTimer.current = setTimeout(() => setGone(null), 4000);
    }
    setOrder(order.map((l, j) => (j === i ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0));
  };
  const undo = () => {
    clearTimeout(goneTimer.current);
    touch();
    setOrder((o) => [...o.slice(0, gone.at), gone.line, ...o.slice(gone.at)]);
    setGone(null);
  };
  const field = (k) => ({ value: who[k], onChange: (e) => { touch(); setWho({ ...who, [k]: e.target.value }); } });
  const submit = (e) => {
    e.preventDefault();
    if (!who.address.trim()) { setState('need'); addr.current.focus(); return; }
    const message = orderMessage(menu, order, who, T.ar);
    setSent({ message, url: whatsappUrl(menu.whatsapp, message) });
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(sent.message); setCopied(true); setTimeout(() => setCopied(false), 1500); }
    catch { getSelection().selectAllChildren(msg.current); }
  };
  const sample = menu.burgers.find((b) => b.id === 'cheese') ?? menu.burgers[0];

  return (
    <div className="or"><div className="wrap">
      <div className="orh"><Back t={t} onClick={() => go('menu')} /><h1 tabIndex={-1}>{t.orders}</h1><Lang t={t} onClick={onLang} /></div>
      {!order.length ? (
        <div className="empty"><div className="b"><Burger burger={sample} line={freshBurger(sample)} sizes="200px" /></div><p>{t.empty}</p><button className="pill yel" onClick={onStart}>{t.start}</button></div>
      ) : (
        <div className="org has">
          <div className="its">
            {order.map((l, i) => (
              <div className="it" key={i}>
                <div className="pol"><Photo menu={menu} line={l} t={t} /></div>
                <div>
                  <h2 dir="auto">{nameOf(itemOf(menu, l), t)}</h2><p dir="auto">{noteOf(menu, l, t)}</p>
                  {l.type === 'burger' && <button className="ed1" onClick={() => onEdit(i)}>{t.edit1}</button>}
                  <div className="qt">
                    <div><button aria-label={t.less} onClick={() => change(i, -1)}>−</button><span className="n">{l.qty}</span><button aria-label={t.plus} disabled={l.qty >= MAX_QTY} onClick={() => change(i, 1)}>+</button></div>
                    <span className="n">{usd(l.qty * unitPrice(menu, l))}</span>
                  </div>
                </div>
              </div>
            ))}
            <button className="more" onClick={() => go('menu')}>{t.more}</button>
          </div>
          <form className="pay" noValidate onSubmit={submit}>
            <div><label htmlFor="who">{t.who}</label><input id="who" autoComplete="name" maxLength={80} {...field('name')} /></div>
            <div><label htmlFor="addr">{t.addr}</label><input id="addr" ref={addr} autoComplete="street-address" maxLength={300} aria-invalid={state === 'need'} aria-describedby="err" {...field('address')} />
              <p className="err" id="err" role="alert">{state === 'need' ? t.need : ''}</p></div>
            <div><label htmlFor="note">{t.note}</label><textarea id="note" rows={3} maxLength={300} placeholder={t.noteEx} {...field('note')} /></div>
            <div className="tot"><span>{t.total}</span><span className="n">{usd(totalOf(menu, order))}</span></div>
            {!sent ? <button className="pill ink">{t.send}</button> : (
              <div style={{ display: 'grid', gap: 12 }}>
                <h2 style={{ fontSize: 18 }}>{t.pre}</h2>
                {t !== T.ar && <p className="hint">{t.inAr}</p>}
                <div className="msg" ref={msg} dir="auto">{sent.message}</div>
                <a className="pill" ref={wa} href={sent.url} target="_blank" rel="noopener" style={{ background: '#0B6B3A', color: '#fff' }}>{t.open}</a>
                <button type="button" className="pill line" onClick={copy}>{copied ? t.copied : t.copy}</button>
                {!menu.whatsapp && <p className="hint">{t.demo}</p>}
              </div>
            )}
          </form>
        </div>
      )}
      {gone && (
        <div className="toast" role="status">
          <span><b dir="auto">{nameOf(itemOf(menu, gone.line), t)}</b> {t.removed}</span>
          <button type="button" onClick={undo}>{t.undo}</button>
        </div>
      )}
    </div></div>
  );
}
