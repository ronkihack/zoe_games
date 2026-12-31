// All vocabulary lives here. he = Hebrew.
// g = Hebrew gender, used for "זה" / "זאת".
const CHILD = 'זואי'; // spoken in invitations and praise; the title is in index.html

const FOODS = [
  { id: 'apple', he: 'תפוח', g: 'm' },
  { id: 'banana', he: 'בננה', g: 'f' },
  { id: 'carrot', he: 'גזר', g: 'm' },
  { id: 'cheese', he: 'גבינה', g: 'f' },
  { id: 'strawberry', he: 'תות', g: 'm' },
  { id: 'fish', he: 'דג', g: 'm' },
  { id: 'bread', he: 'לחם', g: 'm' },
  { id: 'watermelon', he: 'אבטיח', g: 'm' },
  { id: 'egg', he: 'ביצה', g: 'f' },
  { id: 'cake', he: 'עוגה', g: 'f' },
];

// Colour adjectives are masculine in Hebrew, so every coloured food must be masculine too.
// Each needs at least four colours, because the game offers four to six choices.
const COLORS = {
  red: { he: 'אדום' },
  yellow: { he: 'צהוב' },
  green: { he: 'ירוק' },
  blue: { he: 'כחול' },
  orange: { he: 'כתום' },
  purple: { he: 'סגול' },
};
const COLORED = [
  { id: 'popsicle', he: 'ארטיק', colors: ['red', 'yellow', 'blue', 'green', 'orange', 'purple'] },
  { id: 'juice', he: 'מיץ', colors: ['orange', 'green', 'red', 'purple', 'yellow', 'blue'] },
  { id: 'cupcake', he: 'קאפקייק', colors: ['purple', 'blue', 'yellow', 'red', 'green', 'orange'] },
  { id: 'pepper', he: 'פלפל', colors: ['yellow', 'red', 'green', 'orange'] },
];

// Counted foods are all feminine, and so are their numbers: shalosh bananot, shmone ugiyot.
const COUNTED = [
  { id: 'banana', he: 'בננה', g: 'f', many: ['', 'בננה אחת', 'שתי בננות', 'שלוש בננות', 'ארבע בננות', 'חמש בננות', 'שש בננות', 'שבע בננות', 'שמונה בננות', 'תשע בננות', 'עשר בננות'] },
  { id: 'cookie', he: 'עוגייה', g: 'f', many: ['', 'עוגייה אחת', 'שתי עוגיות', 'שלוש עוגיות', 'ארבע עוגיות', 'חמש עוגיות', 'שש עוגיות', 'שבע עוגיות', 'שמונה עוגיות', 'תשע עוגיות', 'עשר עוגיות'] },
  { id: 'egg', he: 'ביצה', g: 'f', many: ['', 'ביצה אחת', 'שתי ביצים', 'שלוש ביצים', 'ארבע ביצים', 'חמש ביצים', 'שש ביצים', 'שבע ביצים', 'שמונה ביצים', 'תשע ביצים', 'עשר ביצים'] },
];
const THANKS = `תודה, ${CHILD}!`; // after every right answer
const LAST = 'ועכשיו, האחרון.'; // before the last request
const BYE = [`כל הכבוד, ${CHILD}!`, `הבטן שלי מלאה. לילה טוב, ${CHILD}.`]; // the end: the only cheer, then good night

// Burger game
const TOPPINGS = [
  { id: 'lettuce', he: 'חסה', g: 'f' },
  { id: 'tomato', he: 'עגבנייה', g: 'f' },
  { id: 'cheese', art: 'cheeseSlices', he: 'גבינה', g: 'f' },
  { id: 'cucumber', he: 'מלפפון', g: 'm' },
  { id: 'onion', he: 'בצל', g: 'm' },
  { id: 'egg', he: 'ביצה', g: 'f' },
];
const BURGER = {
  // Toppings are always named in the order of the list above, so every order has one recording.
  order(ids) {
    const w = TOPPINGS.filter(t => ids.includes(t.id)).map(t => t.he), last = w.pop();
    return 'אני רוצה המבורגר עם ' + (w.length ? w.join(', ') + ' ו' + last : last);
  },
  extra: t => `לא ביקשתי ${t.he}!`,
  missing: t => `${t.g === 'f' ? 'חסרה' : 'חסר'} לי ${t.he}!`,
  bun: 'לחמנייה!', howTo: 'בסוף שמים את הלחמנייה למעלה!',
  oops: 'אופס!', again: 'בואי ננסה שוב!', yes: 'בדיוק מה שרציתי!',
  invite: `${CHILD}, בואי נכין המבורגר לאריה!`,
};
