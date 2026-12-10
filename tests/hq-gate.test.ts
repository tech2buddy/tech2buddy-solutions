import assert from "node:assert/strict";
import { test } from "node:test";
import { mayEnter } from "@/lib/hq/gate";

const pin = "000111";
const basic = (x: string) => `Basic ${Buffer.from(x).toString("base64")}`;

test("HQ opens only with the right PIN", () => {
  for (const a of [null, "", "Basic", "Basic !!!", `Bearer ${pin}`, basic("me:"), basic("me:wrong"), basic(pin), basic(`me:${pin} `)]) assert.equal(mayEnter(pin, a), false);
  assert.equal(mayEnter(pin, basic(`me:${pin}`)), true);
  assert.equal(mayEnter(pin, basic(`:${pin}`)), true);
  assert.equal(mayEnter("", basic("me:")), false);
});
