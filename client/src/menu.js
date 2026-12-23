// The menu. "name" is English (also used in the WhatsApp message for the kitchen), "ar" is the Arabic name.
// \u00A0 keeps "(4 قطع)" on one line. Money is in US cents, so sums are exact. To change a price or a name, change it here and publish again.
const BASE = ['lettuce', 'tomato', 'pickles', 'sauce'];
const SML = [{ id: 's', label: 'S', price: 300 }, { id: 'm', label: 'M', price: 450 }, { id: 'l', label: 'L', price: 600 }];
// Sauce cups: 50 cc and 100 cc. A label that is a word from i18n.js (small, large) is shown in the customer's language.
const CC = [{ id: '50', label: 'small', price: 60 }, { id: '100', label: 'large', price: 100 }];
const one = (price) => [{ id: 'one', label: '', price }];

export const menu = {
  // Restaurant WhatsApp number, digits only with the country code, e.g. '96181120070'.
  // While it is empty, WhatsApp asks whom to send to, so test orders do not reach the restaurant.
  whatsapp: '96181120070', // the delivery number in the footer: 81 120 070
  // Where the restaurant is. While maps is empty, the footer hides the location line.
  // address: as customers should read it; maps: the "Share" link from Google Maps.
  place: { address: '', maps: '' },
  combo: { price: 300 },
  dip: { price: 60 },
  burgers: [
    { id: 'classic-beef', name: 'Classic Beef', ar: 'كلاسيك بيف', price: 650, meat: 'beef', parts: BASE },
    { id: 'cheese', name: 'Cheese Burger', ar: 'تشيز برغر', price: 700, meat: 'beef', meatChoice: true, parts: ['cheese', ...BASE] },
    { id: 'bbq', name: 'BBQ Burger', ar: 'باربكيو برغر', price: 900, meat: 'beef', meatChoice: true, parts: ['moz', 'ring', 'bbq', 'lettuce', 'tomato', 'pickles'] },
    { id: 'mozzarella', name: 'Mozzarella Burger', ar: 'موزريلا برغر', price: 800, meat: 'beef', meatChoice: true, parts: ['moz', ...BASE] },
    { id: 'classic-chicken', name: 'Classic Chicken', ar: 'كلاسيك تشيكن', price: 600, meat: 'chicken', parts: BASE },
    { id: 'crunchy-chicken', name: 'Crunchy Chicken', ar: 'كرانشي تشيكن', price: 700, meat: 'chicken', crispy: true, meatLabel: 'crispy', parts: ['ched', 'lettuce', 'tomato', 'pickles'] },
    { id: 'chicken-mushroom', name: 'Chicken Mushroom & Cheese', ar: 'تشيكن مشروم وتشيز', price: 900, meat: 'chicken', crispy: true, parts: ['emm', 'lettuce', 'msauce', 'pickles'] },
    { id: 'mushroom', name: 'Mushroom Burger', ar: 'مشروم برغر', price: 900, meat: 'beef', parts: ['emm', 'lettuce', 'pickles', 'msauce'] },
  ],
  extras: [
    { id: 'fries', group: 'sides', name: 'Classic Fries', ar: 'بطاطا مقلية', img: 'fries', sizes: SML },
    { id: 'wedges', group: 'sides', name: 'Wedges', ar: 'بطاطا ودجز', img: null, sizes: SML },
    { id: 'mozzarella-sticks', group: 'sides', name: 'Mozzarella Sticks (4 pcs)', ar: 'أصابع موزريلا (4\u00A0قطع)', img: 'sticks', cover: true, sizes: one(400) },
    { id: 'onion-rings', group: 'sides', name: 'Onion Rings (8 pcs)', ar: 'حلقات بصل (8\u00A0قطع)', img: 'rings', cover: true, sizes: one(400) },
    { id: 'chicken-sauce', group: 'sauces', name: 'Chicken Sauce', ar: 'صوص تشيكن', img: 'white', sizes: CC },
    { id: 'beef-sauce', group: 'sauces', name: 'Beef Sauce', ar: 'صوص بيف', img: 'beefs', sizes: CC },
    { id: 'bbq-sauce', group: 'sauces', name: 'BBQ Sauce', ar: 'صوص باربكيو', img: 'bbq', sizes: CC },
    { id: 'cheddar-sauce', group: 'sauces', name: 'Cheddar Sauce', ar: 'صوص تشيدر', img: 'cheddar', sizes: CC },
    { id: 'honey-mustard', group: 'sauces', name: 'Honey Mustard', ar: 'هاني ماسترد', img: 'mustard', sizes: CC },
    { id: 'coleslaw', group: 'sauces', name: 'Coleslaw', ar: 'كول سلو', img: 'slaw', sizes: CC },
    { id: 'pepsi-can', group: 'drinks', name: 'Pepsi Can', ar: 'بيبسي تنكة', img: null, sizes: one(150) },
    { id: 'pepsi-glass', group: 'drinks', name: 'Pepsi Glass Bottle', ar: 'بيبسي قنينة زجاج', img: 'pepsi', sizes: one(100) },
    { id: 'water', group: 'drinks', name: 'Water Bottle', ar: 'قنينة مي', img: null, sizes: one(50) },
  ],
};
