import { useEffect, useRef, useState } from 'react';
import { Burger, Photo } from '../Photo.jsx';
import { fly, still } from '../motion.js';
import { aboutOf, freshBurger, nameOf, sizeName, usd } from '../order.js';
import { Lang, Stack } from '../ui.jsx';

const GROUPS = ['burgers', 'sides', 'sauces', 'drinks'];

export default function Menu({ menu, t, order, onLang, onPick, onAdd, go }) {
  const [tab, setTab] = useState('burgers');
  const mini = useRef(null);
  const hero = menu.burgers.find((b) => b.id === 'cheese') ?? menu.burgers[0];

  const tabs = useRef(null), end = useRef(null);
  // After a tab press the page scrolls smoothly past other sections: until it arrives, those must not light up.
  const heading = useRef(null);

  // The active tab follows the scroll: a section is active while it crosses a line just under the sticky tabs.
  useEffect(() => {
    let line = 0, atEnd = false, io, timer;
    const on = new Set(); // sections crossing the line now
    // Between sections, or above the first one, nothing crosses the line: then the last section above it counts.
    const crossing = () => {
      if (on.size) return GROUPS.find((g) => on.has(g));
      return GROUPS.findLast((g) => document.getElementById('s-' + g).getBoundingClientRect().top <= line) ?? 'burgers';
    };
    const show = () => {
      const now = atEnd ? 'drinks' : crossing();
      if (heading.current && now !== heading.current) return;
      heading.current = null;
      setTab(now);
    };
    // The last section is too short to reach the line, so the bottom of the page also makes Drinks active.
    const bottom = new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; show(); });
    const arrive = () => { clearTimeout(timer); heading.current = null; show(); };
    const watch = () => {
      io?.disconnect();
      line = tabs.current.getBoundingClientRect().height + 24;
      on.clear();
      io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) on.add(e.target.id.slice(2));
          else on.delete(e.target.id.slice(2));
        }
        show();
      }, { rootMargin: `-${line}px 0px -${Math.max(0, innerHeight - line - 1)}px 0px` });
      for (const g of GROUPS) io.observe(document.getElementById('s-' + g));
    };
    const start = requestAnimationFrame(() => setTimeout(() => { watch(); bottom.observe(end.current); }));
    addEventListener('resize', watch);
    addEventListener('scrollend', arrive);
    // Phones that never send scrollend, or a press that does not scroll at all.
    const pressed = () => { clearTimeout(timer); timer = setTimeout(arrive, 1200); };
    tabs.current.addEventListener('click', pressed);
    const bar = tabs.current;
    return () => { cancelAnimationFrame(start); io?.disconnect(); bottom.disconnect(); clearTimeout(timer); removeEventListener('resize', watch); removeEventListener('scrollend', arrive); bar.removeEventListener('click', pressed); };
  }, []);
  // Keep the active tab visible in the tab row on narrow phones, without touching the page scroll.
  const firstTab = useRef(true);
  useEffect(() => {
    if (firstTab.current) { firstTab.current = false; return; }
    const row = tabs.current.firstElementChild, btn = row.querySelector('[aria-current=true]');
    const r = row.getBoundingClientRect(), b = btn.getBoundingClientRect();
    const by = b.left < r.left ? b.left - r.left - 8 : b.right > r.right ? b.right - r.right + 8 : 0;
    if (by) row.scrollBy({ left: by, behavior: still() ? 'instant' : 'smooth' });
  }, [tab]);

  const jump = (g) => {
    heading.current = g;
    setTab(g);
    document.getElementById('s-' + g).scrollIntoView({ behavior: still() ? 'instant' : 'smooth' });
  };

  // The pressed "+" shows a check mark for a second.
  const [ok, setOk] = useState(null);
  const okTimer = useRef(0);
  useEffect(() => () => clearTimeout(okTimer.current), []);
  const add = (e, item, size) => {
    const from = e.currentTarget.closest('article').querySelector('.pic');
    onAdd({ type: 'extra', id: item.id, size: size.id });
    setOk(item.id + ':' + size.id);
    clearTimeout(okTimer.current);
    okTimer.current = setTimeout(() => setOk(null), 1000);
    requestAnimationFrame(() => fly(from, mini.current));
  };

  return (
    <div>
      <header className="hero"><div className="wrap">
        <div className="top"><img src="/logo.webp" alt="Selfies" width="68" height="68" /><Lang t={t} onClick={onLang} /></div>
        <div className="hg">
          <div>
            <h1 tabIndex={-1}><span>We talk </span><span className="brush">burger</span></h1>
            <p className="motto">Good food. <b>Good mood.</b> <i>Good selfies.</i></p>
          </div>
          <div className="hb">
            <div className="deal"><span>+{usd(menu.combo.price).replace('.00', '')}</span><small>{t.deal}</small></div>
            <svg className="rays" viewBox="0 0 60 90" aria-hidden="true"><g fill="#FFC914"><path d="M22 0Q40 14 56 34Q34 30 22 0Z" /><path d="M0 44Q26 38 54 48Q26 58 0 44Z" /><path d="M20 90Q32 66 56 60Q44 82 20 90Z" /></g></svg>
            <div><Burger burger={hero} line={freshBurger(hero)} sizes="(min-width: 1000px) 430px, 45vw" first /></div>
            {/* Camera viewfinder around the burger: the selfie idea at first sight. */}
            <span className="vfc a" aria-hidden="true" /><span className="vfc b" aria-hidden="true" /><span className="vfc c" aria-hidden="true" /><span className="vfc d" aria-hidden="true" />
            <span className="rec" aria-hidden="true">REC</span>
          </div>
        </div>
        <div className="go">
          <p dir="auto">{t.lead}</p>
          <button className="pill yel" onClick={() => onPick(hero)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.5l1.8-2.5h5.4L16.5 8H20v11H4z" /><circle cx="12" cy="13.2" r="3.4" /></svg>
            <span>{t.go}</span>
          </button>
        </div>
      </div></header>
      <div className="chk k" />
      <nav className="tabs" ref={tabs}><div className="wrap">
        {GROUPS.map((g) => <button key={g} aria-current={tab === g} onClick={() => jump(g)}>{t[g]}</button>)}
      </div></nav>

      <div className="menu wrap">
        <section id="s-burgers">
          <h2 className="brush">{t.burgers}</h2>
          <div className="album">
            {/* The photos hang on a rope with a wooden peg, like prints drying on a line. */}
            {menu.burgers.map((b, i) => (
              <div className="hang" key={b.id}>
                <svg className="rope" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3Q50 17 100 3" /></svg>
                <button className="pol" onClick={() => onPick(b)}><Photo menu={menu} line={freshBurger(b)} lazy={i > 1} sizes="(min-width: 760px) 240px, 42vw" /><b dir="auto">{nameOf(b, t)}</b><small dir="auto">{aboutOf(b, t)}</small><i>{usd(b.price)}</i></button>
                <span className="peg" aria-hidden="true" />
              </div>
            ))}
          </div>
        </section>
        {GROUPS.slice(1).map((g) => (
          <section key={g} id={'s-' + g}>
            <h2 className="brush">{t[g]}</h2>
            <div className="ex">
              {menu.extras.filter((x) => x.group === g).map((x) => (
                <article key={x.id}>
                  <Photo menu={menu} line={{ type: 'extra', id: x.id }} t={t} lazy />
                  <div><h3 dir="auto">{nameOf(x, t)}</h3><div className="sz">
                    {x.sizes.map((s) => (
                      <button key={s.id} className={ok === x.id + ':' + s.id ? 'ok' : undefined} aria-label={[nameOf(x, t), sizeName(t, s), '+' + usd(s.price)].filter(Boolean).join(' ')} onClick={(e) => add(e, x, s)}>
                        <span className="szc">{s.label && <small className={sizeName(t, s) !== s.label ? 'w' : undefined}>{sizeName(t, s)}</small>}<span>+{usd(s.price)}</span></span>
                        {ok === x.id + ':' + s.id && <svg className="okm" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}
                      </button>
                    ))}
                  </div></div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer><div className="wrap">
        <a className="fi big" href="tel:+96181120070">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6.5" width="7" height="6" rx="1" /><path d="M9 12.5h5M13.5 5.5h3l2 11.5M15.5 5.5h-1M8.5 17h7.5" /><circle cx="5.5" cy="17" r="2.5" /><circle cx="19" cy="17" r="2.5" /></svg>
          <span><small>{t.deliv}</small><b className="n">81 120 070</b></span>
        </a>
        <div className="fi">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
          <span><small>{t.hours}</small><b className="n">12:00 PM - 11:30 PM</b></span>
        </div>
        {menu.place.maps && (
          <a className="fi" href={menu.place.maps} target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
            <span><small>{t.loc}</small><b dir="auto">{menu.place.address}</b></span>
          </a>
        )}
        <a className="fi" href="https://www.instagram.com/selfies_burgers" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" /></svg>
          <span><small>Instagram</small><b className="n">@selfies_burgers</b></span>
        </a>
      </div></footer>
      <div ref={end} className="end" />
      {order.length > 0 && (
        <div className="bar"><div className="wrap">
          <div className="stackb"><Stack menu={menu} order={order} t={t} miniRef={mini} /></div>
          <button className="pill yel" onClick={() => go('orders')}>{t.see}</button>
        </div></div>
      )}
    </div>
  );
}
