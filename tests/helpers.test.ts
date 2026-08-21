import assert from "node:assert/strict";
import test from "node:test";

import { extractContainerCode, normalizeContainerCode } from "@/lib/container-code";
import { buildContainerPublicUrl } from "@/lib/public-url";

test("extractContainerCode accepts direct EcoLoop codes", () => {
  assert.equal(extractContainerCode("eco-001"), "ECO-001");
  assert.equal(extractContainerCode(" ECO-123 "), "ECO-123");
});

test("extractContainerCode accepts EcoLoop public URLs", () => {
  assert.equal(extractContainerCode("https://demo.example/envase/ECO-001"), "ECO-001");
  assert.equal(extractContainerCode("http://localhost:3000/envase/eco-007"), "ECO-007");
});

test("extractContainerCode rejects unknown QR values", () => {
  assert.equal(extractContainerCode("https://demo.example/producto/ECO-001"), null);
  assert.equal(extractContainerCode("HELLO-001"), null);
  assert.equal(extractContainerCode("ECO-AB1"), null);
});

test("normalizeContainerCode validates the current demo code format", () => {
  assert.equal(normalizeContainerCode("eco-009"), "ECO-009");
  assert.equal(normalizeContainerCode("ECO-09"), null);
});

test("buildContainerPublicUrl joins the configured public base URL and code", () => {
  assert.equal(
    buildContainerPublicUrl("https://demo.example/", "eco-001"),
    "https://demo.example/envase/ECO-001",
  );
});
