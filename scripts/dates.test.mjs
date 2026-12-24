import test from "node:test";
import assert from "node:assert/strict";
import { isValidDate, hasRathausIce, formatDate, validDates, makeMessage, localDateString } from "../src/dates.ts";

test("accepts genuine calendar dates only", () => {
  assert.equal(isValidDate("2027-01-22"), true);
  assert.equal(isValidDate("2027-02-29"), false);
  assert.equal(isValidDate("2028-02-29"), true);
  assert.equal(isValidDate("2027-13-01"), false);
  assert.equal(isValidDate("2027-1-2"), false);
  assert.equal(isValidDate(""), false);
});
test("date availability includes the announced rink closure", () => {
  assert.equal(hasRathausIce("2026-12-30"), true);
  assert.equal(hasRathausIce("2026-12-31"), false);
  assert.equal(hasRathausIce("2027-01-06"), true);
  assert.equal(hasRathausIce("2027-01-07"), false);
  assert.equal(hasRathausIce("2027-01-14"), false);
  assert.equal(hasRathausIce("2027-01-22"), true);
  assert.equal(hasRathausIce("2027-03-07"), true);
  assert.equal(hasRathausIce("2027-03-08"), false);
});
test("dates are deduplicated and sorted, invalid and past dates excluded", () => {
  assert.deepEqual(validDates(["2027-02-26", "2026-12-30", "2027-01-14", "2027-01-14", "2026-12-01", "oops"], "2026-12-24"),
    ["2026-12-30", "2027-01-14", "2027-02-26"]);
  assert.deepEqual(validDates([], "2026-12-24"), []);
});
test("formatting uses Austrian calendar dates, without timezone shifts", () => {
  assert.match(formatDate("2027-01-14"), /14.*Jänner.*2027/);
  assert.equal(localDateString(new Date(2027, 0, 4, 10)), "2027-01-04");
});
test("message contains selected dates, never auto sends", () => {
  const message = makeMessage(["2027-01-14", "2027-02-26"]);
  assert.match(message, /14.*Jänner.*2027/);
  assert.match(message, /26.*Februar.*2027/);
  assert.equal(makeMessage([]), "");
});
