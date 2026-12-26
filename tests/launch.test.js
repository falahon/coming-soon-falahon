import assert from "node:assert/strict";
import test from "node:test";
import {
  LAUNCH_AT,
  SEASON_DAYS,
  SEASON_START,
  describeDay,
  growth,
  seasonDay,
  timeLeft,
} from "../js/launch.js";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

test("season runs from 1 December 2026 to 1 February 2027 inclusive", () => {
  assert.equal(SEASON_DAYS, 63);
});

test("time left splits into days, hours, minutes and seconds", () => {
  const now = LAUNCH_AT - (3 * DAY + 4 * HOUR + 5 * 60_000 + 6_000);
  assert.deepEqual(timeLeft(now), {
    days: 3,
    hours: 4,
    minutes: 5,
    seconds: 6,
    launched: false,
  });
});

test("time left stops at zero once launched", () => {
  assert.equal(timeLeft(LAUNCH_AT - 1).launched, false);
  assert.equal(timeLeft(LAUNCH_AT).launched, true);
  assert.equal(timeLeft(LAUNCH_AT + DAY).days, 0);
});

test("season day changes at midnight in Dhaka and stays in range", () => {
  assert.equal(seasonDay(SEASON_START - 1), -1);
  assert.equal(seasonDay(SEASON_START), 0);
  assert.equal(seasonDay(Date.parse("2026-12-26T00:00:00+06:00")), 25);
  assert.equal(seasonDay(LAUNCH_AT), SEASON_DAYS - 1);
  assert.equal(seasonDay(LAUNCH_AT + 30 * DAY), SEASON_DAYS - 1);
});

test("future days are seeds and older days are taller", () => {
  assert.equal(growth(26, 25), 0);
  assert.ok(growth(25, 25) > 0);
  assert.ok(growth(10, 25) > growth(20, 25));
  assert.equal(growth(0, 62), 1);
});

test("days are described with their date and distance to launch", () => {
  assert.equal(describeDay(61, 25), "31 January 2027: 1 day before we open.");
  assert.equal(describeDay(62, 25), "1 February 2027: the day we open.");
  assert.equal(describeDay(25, 25), "Today, 26 December 2026: 37 days before we open.");
});
