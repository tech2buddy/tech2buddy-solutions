import assert from "node:assert/strict";
import { test } from "node:test";
import { mayEnter, passFor, rightPin } from "@/lib/hq/gate";

const pin = "000111";

test("only the exact PIN is right", () => {
  for (const x of ["", "00011", "0001110", "000112", " 000111", null, undefined, 111, {}]) assert.equal(rightPin(x, pin), false);
  assert.equal(rightPin(pin, pin), true);
});

test("the cookie lets you in only for the current PIN, and the PIN itself is no cookie", () => {
  assert.equal(mayEnter(passFor(pin), pin), true);
  for (const x of [undefined, "", pin, passFor("000112")]) assert.equal(mayEnter(x, pin), false);
});
