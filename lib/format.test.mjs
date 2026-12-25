import test from "node:test";
import assert from "node:assert/strict";
import { prettyChapter } from "./format";

test("plain numbered chapter", () => {
  assert.equal(
    prettyChapter("99-eng-li", "the-ultimate-shut-in-chapter-99-eng-li"),
    "Chapter 99"
  );
});

test("decimal chapter", () => {
  assert.equal(
    prettyChapter("12.5-eng-li", "series-chapter-12.5-eng-li"),
    "Chapter 12.5"
  );
});

test("chapter with an extra qualifier keeps it", () => {
  assert.equal(
    prettyChapter("0-spoiler-eng-li", "sl-ragnorak-chapter-0-spoiler-eng-li"),
    "Chapter 0 — Spoiler"
  );
});

test("suffixed number (68a)", () => {
  assert.equal(prettyChapter("68a-eng-li", "series-chapter-68a-eng-li"), "Chapter 68a");
});

test("non-numeric chapters fall back to the word form", () => {
  assert.equal(prettyChapter("prologue-eng-li", "series-prologue-eng-li"), "Prologue");
});

test("label without a number is pulled out of the slug", () => {
  assert.equal(prettyChapter("", "series-chapter-14-eng-li"), "Chapter 14");
});

test("falls back to whatever it was given", () => {
  assert.equal(prettyChapter("", ""), "");
  assert.equal(prettyChapter("Chapter 7", "whatever"), "Chapter 7");
});
