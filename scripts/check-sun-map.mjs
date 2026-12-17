// Free sun map checks (M16 part 2). Run: npm run test:sunmap
import assert from "node:assert/strict";
import { townOf, cardText, headline, overLimit, publicSunOpen } from "../src/lib/sunmap.ts";
let n = 0; const test = (name, fn) => { fn(); n++; console.log("ok", name); };
test("town is the city and state, never the street", () => {
  assert.equal(townOf("48 Sample Lane, Meriden, CT 06450"), "Meriden, CT");
  assert.equal(townOf("48 Sample Lane, Meriden, CT 06450", "CT"), "Meriden, CT");
  assert.equal(townOf("Dropped pin, 41.5, -72.8"), null);
  assert.equal(townOf("Meriden"), null);
});
test("card says enough for tomatoes at 6 hrs or more, Shade-smart under 6", () => {
  assert.match(cardText(7.2, "Summer", "West Hartford, CT").line, /Enough for tomatoes/);
  const low = cardText(4.4, "Summer", null);
  assert.match(low.line, /Shade-smart garden/); assert.doesNotMatch(low.line, /tomatoes/);
  assert.equal(low.title, "MY YARD · SUMMER");
  assert.equal(cardText(7.2, "Summer", "West Hartford, CT").title, "WEST HARTFORD, CT · SUMMER");
});
test("headline: no patches, one short patch, one full patch", () => {
  assert.equal(headline(null).hours, null);
  assert.match(headline([]).text, /no open spot/);
  assert.match(headline([{ hours: 5.3, reaches6: false, metres: 10, dir: "east" }]).text, /Under 6 hours/);
  const h = headline([{ hours: 7.24, reaches6: true, metres: 10, dir: "east" }]);
  assert.equal(h.hours, 7.2); assert.match(h.text, /33 ft east/);
});
test("rate limit trips after 40 calls a minute and resets", () => {
  for (let i = 0; i < 40; i++) assert.equal(overLimit("a", 1000), false);
  assert.equal(overLimit("a", 2000), true);
  assert.equal(overLimit("a", 70000), false);
  assert.equal(overLimit("b", 2000), false);
});
test("public sun map is closed unless PUBLIC_SUN_MAP=1", () => {
  delete process.env.PUBLIC_SUN_MAP; assert.equal(publicSunOpen(), false);
  process.env.PUBLIC_SUN_MAP = "1"; assert.equal(publicSunOpen(), true);
});
console.log(`${n} checks passed`);
