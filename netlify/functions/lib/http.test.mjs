import assert from "node:assert/strict";
import test from "node:test";
import { readJsonBody } from "./http.mjs";

test("JSON body parser accepts JSON with parameters", async () => {
  const request = new Request("https://example.test", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ action: "lookup" }),
  });

  assert.deepEqual(await readJsonBody(request), { action: "lookup" });
});

test("JSON body parser rejects JSONP and bodies that exceed the limit", async () => {
  const jsonpRequest = new Request("https://example.test", {
    method: "POST",
    headers: { "Content-Type": "application/jsonp" },
    body: "{}",
  });
  const largeRequest = new Request("https://example.test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: "too long" }),
  });

  await assert.rejects(readJsonBody(jsonpRequest), { status: 415 });
  await assert.rejects(readJsonBody(largeRequest, 8), { status: 413 });
});
