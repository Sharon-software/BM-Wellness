import { createHash, createHmac, randomBytes } from "node:crypto";

export const MAX_REVIEW_LENGTH = 1000;

export function validateReviewInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Review details are required.");
  }

  const review = typeof input.review === "string" ? input.review.trim() : "";
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new Error("Choose a rating from 1 to 5.");
  }
  if (!review || review.length > MAX_REVIEW_LENGTH) {
    throw new Error(`Enter a review between 1 and ${MAX_REVIEW_LENGTH} characters.`);
  }

  return { rating: input.rating, review };
}

export function createApprovalToken() {
  return randomBytes(32).toString("base64url");
}

export function hashApprovalToken(token) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function hashClientAddress(address, secret) {
  if (typeof secret !== "string" || !secret) {
    throw new Error("A secret is required to hash a client address.");
  }
  return createHmac("sha256", secret).update(address, "utf8").digest("hex");
}

export function normalizeWhatsAppNumber(number) {
  const normalized = typeof number === "string" ? number.replace(/[\s()-]/g, "") : "";
  if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
    throw new Error("The owner WhatsApp number must use international format.");
  }
  return normalized.slice(1);
}

export function createWhatsAppTemplatePayload({
  ownerNumber,
  rating,
  review,
  templateName,
  templateLanguage,
  token,
}) {
  return {
    messaging_product: "whatsapp",
    to: normalizeWhatsAppNumber(ownerNumber),
    type: "template",
    template: {
      name: templateName,
      language: { code: templateLanguage },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: review },
            { type: "text", text: String(rating) },
          ],
        },
        {
          type: "button",
          sub_type: "url",
          index: "0",
          parameters: [{ type: "text", text: token }],
        },
      ],
    },
  };
}
