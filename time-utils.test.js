const test = require("node:test");
const assert = require("node:assert/strict");
const { formatTime } = require("./time-utils.js");

test("formatTime pads single-digit minutes and seconds", () => {
  assert.equal(formatTime(65), "01:05");
});

test("formatTime handles zero seconds", () => {
  assert.equal(formatTime(0), "00:00");
});

test("formatTime handles a full 50-minute session", () => {
  assert.equal(formatTime(50 * 60), "50:00");
});

test("formatTime handles less than a minute", () => {
  assert.equal(formatTime(9), "00:09");
});
