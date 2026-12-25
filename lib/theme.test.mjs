import test from "node:test";
import assert from "node:assert/strict";
import {
  THEME_KEY,
  THEME_MODES,
  isThemeMode,
  normaliseMode,
  resolveTheme,
} from "./theme-core";
import { themeInitScript } from "./themeScript";

test("explicit choices beat the system preference", () => {
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("light", false), "light");
  assert.equal(resolveTheme("dark", true), "dark");
  assert.equal(resolveTheme("dark", false), "dark");
});

test("auto follows the OS", () => {
  assert.equal(resolveTheme("auto", true), "dark");
  assert.equal(resolveTheme("auto", false), "light");
});

test("anything unrecognised falls back to auto", () => {
  assert.equal(normaliseMode(null), "auto");
  assert.equal(normaliseMode(undefined), "auto");
  assert.equal(normaliseMode(""), "auto");
  assert.equal(normaliseMode("Dark"), "auto", "matching must be case-sensitive");
  assert.equal(normaliseMode("solarized"), "auto");
  for (const mode of THEME_MODES) assert.equal(normaliseMode(mode), mode);
});

test("isThemeMode guards the stored value", () => {
  assert.equal(isThemeMode("light"), true);
  assert.equal(isThemeMode("nope"), false);
  assert.equal(isThemeMode(1), false);
});

test("the storage key is stable", () => {
  assert.equal(THEME_KEY, "gekowave:theme:v1");
});

test("the pre-paint script implements the same rules as the core helpers", () => {
  assert.ok(themeInitScript.includes(THEME_KEY), "script must read the same storage key");
  for (const mode of THEME_MODES) {
    assert.ok(
      themeInitScript.includes(`"${mode}"`),
      `script must recognise the "${mode}" mode`
    );
  }
  assert.ok(
    themeInitScript.includes("prefers-color-scheme: dark"),
    "auto mode must consult the OS preference"
  );
  assert.ok(
    themeInitScript.includes('classList.toggle("dark"'),
    "script must flip the dark class on <html>"
  );
  assert.ok(themeInitScript.startsWith("(function(){try{"), "script must be fail-safe");
});
