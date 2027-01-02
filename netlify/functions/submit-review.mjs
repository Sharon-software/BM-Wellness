import {
  FieldValue,
  Timestamp,
} from "firebase-admin/firestore";
import { getAdminFirestore } from "./lib/admin-firestore.mjs";
import { isTrustedOrigin, jsonResponse, readJsonBody } from "./lib/http.mjs";
import {
  createApprovalToken,
  hashApprovalToken,
  hashClientAddress,
  validateReviewInput,
} from "./lib/review-utils.mjs";
import { sendReviewApprovalMessage } from "./lib/whatsapp.mjs";

const rateLimitWindowMs = 60 * 60 * 1000;
const maximumReviewsPerWindow = 5;
const approvalTokenLifetimeMs = 24 * 60 * 60 * 1000;

class ReviewRateLimitError extends Error {}

function getClientAddress(request) {
  return request.headers.get("x-nf-client-connection-ip")?.trim() ?? "";
}

export default async function handler(request) {
  if (request.method !== "POST") {
    return jsonResponse(405, { saved: false, message: "Method not allowed." });
  }
  if (!isTrustedOrigin(request)) {
    return jsonResponse(403, { saved: false, message: "This request is not allowed." });
  }

  let input;
  let reviewInput;
  try {
    input = await readJsonBody(request);
    reviewInput = validateReviewInput(input);
  } catch (error) {
    return jsonResponse(error.status ?? 400, {
      saved: false,
      message: error.message,
    });
  }

  const clientAddress = getClientAddress(request);
  if (!clientAddress) {
    return jsonResponse(503, {
      saved: false,
      message: "Review submission could not be verified. Please try again later.",
    });
  }

  let db;
  try {
    db = getAdminFirestore();
  } catch (error) {
    console.error("Firebase Admin is not ready for review submission.", error);
    return jsonResponse(503, {
      saved: false,
      message: "Review submission is not configured yet. Please try again later.",
    });
  }

  const reviewRef = db.collection("reviews").doc();
  const approvalToken = createApprovalToken();
  const tokenRef = db
    .collection("reviewApprovalTokens")
    .doc(hashApprovalToken(approvalToken));
  const rateLimitRef = db
    .collection("reviewSubmissionLimits")
    .doc(
      hashClientAddress(
        clientAddress,
        process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
      ),
    );
  const now = Date.now();

  try {
    await db.runTransaction(async (transaction) => {
      const rateLimitSnapshot = await transaction.get(rateLimitRef);
      const rateLimit = rateLimitSnapshot.data();
      const windowStartedAt =
        rateLimit?.windowStartedAt &&
        typeof rateLimit.windowStartedAt.toMillis === "function"
          ? rateLimit.windowStartedAt.toMillis()
          : 0;
      const withinWindow =
        windowStartedAt <= now && now - windowStartedAt < rateLimitWindowMs;
      const currentCount = withinWindow ? rateLimit.count ?? 0 : 0;

      if (currentCount >= maximumReviewsPerWindow) {
        throw new ReviewRateLimitError();
      }

      transaction.set(rateLimitRef, {
        count: currentCount + 1,
        windowStartedAt: Timestamp.fromMillis(
          withinWindow ? windowStartedAt : now,
        ),
      });
      transaction.create(reviewRef, {
        name: "Anonymous",
        rating: reviewInput.rating,
        review: reviewInput.review,
        approved: false,
        moderationStatus: "pending",
        notificationStatus: "sending",
        createdAt: FieldValue.serverTimestamp(),
      });
      transaction.create(tokenRef, {
        reviewId: reviewRef.id,
        active: true,
        expiresAt: Timestamp.fromMillis(now + approvalTokenLifetimeMs),
      });
    });
  } catch (error) {
    if (error instanceof ReviewRateLimitError) {
      return jsonResponse(429, {
        saved: false,
        message: "Too many reviews were submitted from this connection. Please try again later.",
      });
    }
    console.error("Failed to save a pending review.", error);
    return jsonResponse(500, {
      saved: false,
      message: "Your review could not be saved. Please try again later.",
    });
  }

  try {
    await sendReviewApprovalMessage({
      rating: reviewInput.rating,
      review: reviewInput.review,
      token: approvalToken,
    });
  } catch (error) {
    console.error("Failed to send the review approval WhatsApp message.", error);
    try {
      await reviewRef.update({ notificationStatus: "failed" });
    } catch (updateError) {
      console.error("Failed to record the WhatsApp notification error.", updateError);
    }

    return jsonResponse(202, {
      saved: true,
      notificationSent: false,
      message:
        "Your review was saved and is pending approval, but the owner’s WhatsApp notification could not be sent.",
    });
  }

  try {
    await reviewRef.update({
      notificationStatus: "sent",
      notificationSentAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.error("WhatsApp was sent, but notification status could not be saved.", error);
  }

  return jsonResponse(201, {
    saved: true,
    notificationSent: true,
    message: "Your review was sent to the owner for approval.",
  });
}
