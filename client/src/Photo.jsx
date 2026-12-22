import { itemOf } from './order.js';

// A burger is a pile of photo layers cut on one shared 1250px canvas.
// Each layer is only moved up by the height of what lies under it.
const Z = ['bot', 'patty', 'grill', 'chick', 'cheese', 'moz', 'emm', 'tom', 'ring', 'mush', 'top', 'let'];
const CHEESE = { cheese: 'cheese', ched: 'cheese', moz: 'moz', emm: 'emm' };

function pile(burger, line, gap) {
  const has = (p) => burger.parts.includes(p);
  const on = (p) => has(p) && !line.off.includes(p);
  const chicken = line.meat === 'chicken';
  const crispy = chicken && !!burger.crispy;
  const cheese = Object.keys(CHEESE).find(has);
  const cheeseOn = !!cheese && on(cheese);
  const mushroom = has('msauce');
  const out = [];
  let up = 0;
  const put = (layer, show, lift) => { out.push({ layer, show, up }); if (show) up += lift + gap; };

  put('bot', true, 0);
  put('patty', !chicken, cheeseOn ? 0 : -48);
  put('grill', chicken && !crispy, cheeseOn ? 0 : -40);
  put('chick', crispy, cheeseOn ? 62 : 18);
  if (cheese) put(CHEESE[cheese], cheeseOn, mushroom ? 10 : 0);
  if (has('ring')) put('ring', on('ring'), 50);
  if (mushroom) { put('mush', on('msauce'), -28); if (!on('msauce')) up -= 75; }
  if (has('tomato')) { put('tom', on('tomato'), 0); if (!on('tomato')) up -= 72; }
  put('let', on('lettuce'), 0);
  put('top', true, 0);
  return out;
}

/** gap: space between layers. all: also mount hidden layers, so they can animate in and out.
 * lazy: the photo is below the first screen, so it downloads only when the customer scrolls near it. */
export function Burger({ burger, line, gap = 0, all = false, lazy = false }) {
  return (
    <span className="stk">
      {pile(burger, line, gap).filter((p) => all || p.show).map(({ layer, show, up }) => (
        <img key={layer} src={`/img/l-${layer}.webp`} alt="" width="760" height="760" loading={lazy ? 'lazy' : undefined} decoding="async" style={{ zIndex: Z.indexOf(layer), opacity: show ? 1 : 0, transform: `translateY(${-(show ? up : up + 140) / 12.5}%)` }} />
      ))}
    </span>
  );
}

/** The square photo of any order line. A combo burger also shows its fries and Pepsi. */
export function Photo({ menu, line, lazy = false }) {
  const item = itemOf(menu, line);
  const combo = line.type === 'burger' && line.combo;
  return (
    <span className={combo ? 'pic co' : 'pic'}>
      {line.type === 'burger' ? <Burger burger={item} line={line} lazy={lazy} />
        : item.img ? <img src={`/img/${item.img}.webp`} alt="" loading={lazy ? 'lazy' : undefined} decoding="async" className={item.cover ? 'cov' : undefined} />
        : <span className="txt">{item.name}</span>}
      {combo && <><img className="cf" src="/img/fries.webp" alt="" decoding="async" /><img className="cp" src="/img/pepsi.webp" alt="" decoding="async" /></>}
    </span>
  );
}
