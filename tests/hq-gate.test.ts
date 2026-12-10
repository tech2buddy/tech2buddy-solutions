import assert from "node:assert/strict";
import { test } from "node:test";
import { gate } from "@/lib/hq/gate";

const sample = "just-for-this-test";
const basic = (x: string) => `Basic ${Buffer.from(x).toString("base64")}`;

test("HQ stays closed without a password, or with a short one", () => {
  assert.equal(gate(undefined, null), "closed");
  assert.equal(gate("", basic("me:")), "closed");
  assert.equal(gate("short", basic("me:short")), "closed");
});

test("HQ asks until the password is right", () => {
  for (const a of [null, "", "Basic", "Basic !!!", `Bearer ${sample}`, basic("me:wrong"), basic(sample), basic(`me:${sample} `)]) assert.equal(gate(sample, a), "ask");
  assert.equal(gate(sample, basic(`me:${sample}`)), "open");
  assert.equal(gate(`a:${sample}`, basic(`me:a:${sample}`)), "open");
});
