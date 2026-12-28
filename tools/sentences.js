// Prints every sentence the games can say, as a JSON list. Used by voice.py.
const fs = require('fs'), path = require('path');
const words = fs.readFileSync(path.join(__dirname, '../js/words.js'), 'utf8');
console.log(JSON.stringify(new Function(words + `
  const all = new Set(), add = (...t) => t.forEach(x => all.add(x)), want = he => add('אני רוצה ' + he, he + '!');
  for (const f of FOODS) { want(f.he); add((f.g === 'f' ? 'זאת ' : 'זה ') + f.he); }
  for (const o of COLORED) for (const c of o.colors) { const he = o.he + ' ' + COLORS[c].he; want(he); add('זה ' + he); }
  for (const f of COUNTED) f.many.slice(1).forEach(want);
  add(...COUNT.slice(1), ...THANKS);
  for (let m = 1; m < 2 ** TOPPINGS.length; m++) {
    const ids = TOPPINGS.filter((_, i) => m >> i & 1).map(t => t.id);
    if (ids.length <= 3) add(BURGER.order(ids));
  }
  for (const t of TOPPINGS) add(t.he + '!', BURGER.extra(t), BURGER.missing(t));
  add(BURGER.bun, BURGER.howTo, BURGER.oops, BURGER.again, BURGER.yes, BURGER.invite);
  add('שלום, ' + CHILD + '!', 'שלום, ' + CHILD + '! אני רוצה תפוח', 'כל הכבוד, ' + CHILD + '! הבטן שלי מלאה! תודה!');
  for (const a of ['הדוב', 'הארנב', 'הקוף']) add(CHILD + ', בואי נאכיל את ' + a + '!');
  return [...all];`)()));
