import { useEffect, useRef } from 'react';
import { Burger } from '../Photo.jsx';
import { LOCK_MS, fly, still } from '../motion.js';
import { aboutOf, freshBurger, nameOf, noteOf, unitPrice, usd } from '../order.js';
import { Back, Lang, Stack } from '../ui.jsx';

export default function Camera({ menu, t, order, draft, setDraft, onLang, onAdd, go }) {
  const track = useRef(null), flash = useRef(null), mini = useRef(null);
  const burgers = menu.burgers, i = burgers.findIndex((b) => b.id === draft.id);

  const slide = (to, smooth) => {
    const n = (to + burgers.length) % burgers.length;
    track.current.scrollTo({ left: n * track.current.clientWidth, behavior: smooth && !still() ? 'smooth' : 'instant' });
  };
  const at = useRef(i);
  at.current = i;
  useEffect(() => {
    slide(at.current);
    const onResize = () => slide(at.current);
    addEventListener('resize', onResize);
    return () => removeEventListener('resize', onResize);
  }, []);

  const onScroll = () => {
    const n = Math.round(track.current.scrollLeft / track.current.clientWidth);
    if (n !== i && burgers[n]) setDraft(freshBurger(burgers[n]));
  };
  // A double tap must add one burger, not two. A ref, because two taps can arrive before React updates the page.
  const lastShot = useRef(-Infinity);
  const shoot = () => {
    const now = performance.now();
    if (now - lastShot.current < LOCK_MS) return;
    lastShot.current = now;
    onAdd(draft);
    if (!still()) flash.current.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    const from = track.current.querySelectorAll('.b')[i];
    requestAnimationFrame(() => fly(from, mini.current));
  };
  // The burger in front of the camera keeps its changes, so the photo shows what will be added.
  const lineOf = (b) => (b.id === draft.id ? draft : freshBurger(b));

  return (
    <div className="cam"><div>
      <div className="camt"><Back t={t} onClick={() => go('menu')} /><h1 tabIndex={-1}>{t.camh}</h1><Lang t={t} onClick={onLang} /></div>
      <div className="vf">
        <span className="cr" /><span className="cr" />
        <div className="track" ref={track} tabIndex={0} aria-label={t.burgers} onScroll={onScroll}
          onKeyDown={(e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); slide(i + d, true); } }}>
          {burgers.map((b) => (
            <div className="sl" key={b.id}><h2 dir="auto">{nameOf(b, t)}</h2><div className="b"><Burger burger={b} line={lineOf(b)} sizes="300px" /></div><p dir="auto">{noteOf(menu, lineOf(b), t) || aboutOf(b, t)}</p></div>
          ))}
        </div>
        <button className="ic ar" style={{ left: 2 }} aria-label={t.prev} onClick={() => slide(i - 1, true)}><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" /></svg></button>
        <button className="ic ar" style={{ right: 2 }} aria-label={t.next} onClick={() => slide(i + 1, true)}><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8" /></svg></button>
        <div className="vfb"><span className="n">{usd(unitPrice(menu, draft))}</span><button className="pill yel" onClick={() => go('edit')}>{t.edit}</button></div>
        <div className="flash" ref={flash} />
      </div>
      <div className="ctl">
        {order.length > 0 ? <button className="stackb" aria-label={t.see} onClick={() => go('orders')}><Stack menu={menu} order={order} t={t} miniRef={mini} /></button> : <span />}
        <button className="shut" aria-label={t.toOrder} onClick={shoot}><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></span></button>
        <p dir="auto">{t.toOrder}</p>
      </div>
    </div></div>
  );
}
