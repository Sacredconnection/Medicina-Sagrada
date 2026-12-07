import assert from "node:assert/strict";
import test from "node:test";
import { cookiePreference } from "../lib/cookie-consent.ts";
test("only versioned explicit choices allow optional purposes", () => {
  for (const bits of ["00", "10", "01", "11"]) {
    assert.equal(cookiePreference("ms_cart=a; ms_cookie_preferences=v1." + bits + "; foo=1"), "v1." + bits);
  }
  for (const invalid of ["", "accepted", "v1.111", "v2.11", "v1.1", "on"]) {
    assert.equal(cookiePreference("ms_cookie_preferences=" + invalid), "");
  }
  assert.equal(cookiePreference("other_ms_cookie_preferences=v1.11"), "");
});
