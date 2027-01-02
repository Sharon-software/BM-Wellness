import assert from "node:assert/strict";
import test from "node:test";
import {
  createApprovalToken,
  createWhatsAppTemplatePayload,
  hashApprovalToken,
  hashClientAddress,
  normalizeWhatsAppNumber,
  validateReviewInput,
} from "./review-utils.mjs";

test("review validation trims text and preserves a valid 5-star rating", () => {
  assert.deepEqual(
    validateReviewInput({ rating: 5, review: "  Felt supported.  " }),
    { rating: 5, review: "Felt supported." },
  );
});

test("review validation rejects invalid ratings, blank text, and overlong reviews", () => {
  assert.throws(() => validateReviewInput({ rating: 0, review: "Review" }));
  assert.throws(() => validateReviewInput({ rating: 5, review: "  " }));
  assert.throws(() =>
    validateReviewInput({ rating: 5, review: "x".repeat(1001) }),
  );
});

test("approval tokens are random bearer values stored only as a hash", () => {
  const token = createApprovalToken();
  const hash = hashApprovalToken(token);

  assert.match(token, /^[A-Za-z0-9_-]{43}$/);
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.notEqual(hash, token);
  assert.notEqual(createApprovalToken(), token);
});

test("client address hashes are keyed so they cannot be reversed from stored values", () => {
  const hash = hashClientAddress("203.0.113.8", "private-server-secret");

  assert.equal(
    hashClientAddress("203.0.113.8", "private-server-secret"),
    hash,
  );
  assert.notEqual(hashClientAddress("203.0.113.8", "different-secret"), hash);
  assert.throws(() => hashClientAddress("203.0.113.8", ""));
});

test("Meta WhatsApp template includes the review, rating, recipient, and link token", () => {
  const payload = createWhatsAppTemplatePayload({
    ownerNumber: "+27 (72) 218-4787",
    rating: 4,
    review: "The support was thoughtful.",
    templateName: "bm_wellness_review_approval",
    templateLanguage: "en_US",
    token: "a".repeat(43),
  });

  assert.equal(payload.to, "27722184787");
  assert.equal(payload.template.components[0].parameters[0].text, "The support was thoughtful.");
  assert.equal(payload.template.components[0].parameters[1].text, "4");
  assert.equal(
    payload.template.components[1].parameters[0].text,
    "a".repeat(43),
  );
  assert.throws(() =>
    normalizeWhatsAppNumber("not-a-phone-number"),
  );
});
