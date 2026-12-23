import { useEffect, useRef, useState } from 'react';
import { T } from './i18n.js';
import { menu } from './menu.js';
import { addLine, freshBurger, itemOf, nameOf, validLines } from './order.js';
import Added from './views/Added.jsx';
import Camera from './views/Camera.jsx';
import Edit from './views/Edit.jsx';
import Menu from './views/Menu.jsx';
import Orders from './views/Orders.jsx';

const VIEWS = ['menu', 'camera', 'edit', 'added', 'orders'];
const SAVED = 'selfies-order';
const saved = (() => { try { return JSON.parse(localStorage.getItem(SAVED)) ?? {}; } catch { return {}; } })();
const readHash = () => { const v = location.hash.slice(1); return VIEWS.includes(v) ? v : 'menu'; };
const go = (v) => { location.hash = v === 'menu' ? '' : v; };

export default function App() {
  const [lang, setLang] = useState(saved.lang === 'en' ? 'en' : 'ar');
  const [order, setOrder] = useState(() => validLines(menu, saved.order));
  const [who, setWho] = useState({ name: String(saved.who?.name ?? ''), address: String(saved.who?.address ?? ''), note: String(saved.who?.note ?? '') });
  const [draft, setDraft] = useState(() => freshBurger(menu.burgers.find((b) => b.id === 'cheese') ?? menu.burgers[0]));
  const [editing, setEditing] = useState(null); // index of the order line being edited
  const [view, setView] = useState(readHash);
  const [said, setSaid] = useState('');
  const first = useRef(true);
  const t = T[lang];

  useEffect(() => { const on = () => setView(readHash()); addEventListener('hashchange', on); return () => removeEventListener('hashchange', on); }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }, [lang]);
  useEffect(() => { try { localStorage.setItem(SAVED, JSON.stringify({ lang, order, who })); } catch { /* private mode */ } }, [lang, order, who]);
  // Leaving the page ends the edit, also with the phone's back button. If not, the next burger would replace the old line.
  useEffect(() => { if (view !== 'edit') setEditing(null); }, [view]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    scrollTo(0, 0);
    document.querySelector('h1')?.focus({ preventScroll: true });
  }, [view]);

  const add = (line, qty) => { setOrder((o) => addLine(o, line, qty)); setSaid(`${t.added} ${nameOf(itemOf(menu, line), t)}`); };
  const camera = (b) => { setDraft(freshBurger(b)); setEditing(null); go('camera'); };
  const done = () => {
    const old = editing !== null && order[editing];
    if (old) { setOrder(addLine(order.filter((l) => l !== old), draft, old.qty)); setEditing(null); go('orders'); return; }
    add(draft);
    setDraft(freshBurger(itemOf(menu, draft)));
    go('added');
  };
  const edit = (i) => { const { qty, ...line } = order[i]; setDraft(line); setEditing(i); go('edit'); };

  const shared = { menu, t, order, go, onLang: () => setLang(lang === 'ar' ? 'en' : 'ar') };
  const again = () => camera(itemOf(menu, draft));
  const page = {
    menu: () => <Menu {...shared} onPick={camera} onAdd={add} />,
    camera: () => <Camera {...shared} draft={draft} setDraft={setDraft} onAdd={add} />,
    edit: () => <Edit {...shared} draft={draft} setDraft={setDraft} editing={editing !== null} onDone={done} onBack={() => { const back = editing !== null ? 'orders' : 'camera'; setEditing(null); go(back); }} />,
    added: () => (order.length ? <Added {...shared} onAnother={again} /> : page.menu()),
    orders: () => <Orders {...shared} setOrder={setOrder} who={who} setWho={setWho} onEdit={edit} onStart={again} />,
  };
  return <><main>{page[view]()}</main><div className="live" aria-live="polite">{said}</div></>;
}
