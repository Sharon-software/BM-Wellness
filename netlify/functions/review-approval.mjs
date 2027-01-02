import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "./lib/admin-firestore.mjs";
import { isTrustedOrigin, jsonResponse, readJsonBody } from "./lib/http.mjs";
import { hashApprovalToken } from "./lib/review-utils.mjs";

function isValidToken(token) {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
}

function tokenExpired(tokenData) {
  return (
    !tokenData.expiresAt ||
    typeof tokenData.expiresAt.toMillis !== "function" ||
    tokenData.expiresAt.toMillis() <= Date.now()
  );
}

async function lookupPendingReview(db, token) {
  if (!isValidToken(token)) return null;

  const tokenRef = db
    .collection("reviewApprovalTokens")
    .doc(hashApprovalToken(token));
  const tokenSnapshot = await tokenRef.get();
  if (!tokenSnapshot.exists) return null;

  const tokenData = tokenSnapshot.data();
  if (!tokenData.active || tokenExpired(tokenData)) return null;

  const reviewRef = db.collection("reviews").doc(tokenData.reviewId);
  const reviewSnapshot = await reviewRef.get();
  if (!reviewSnapshot.exists) return null;

  const review = reviewSnapshot.data();
  if (review.approved === true || review.moderationStatus !== "pending") {
    return null;
  }

  return {
    tokenRef,
    reviewRef,
    review: {
      name: review.name,
      rating: review.rating,
      review: review.review,
    },
  };
}

export default async function handler(request) {
  if (request.method !== "POST") {
    return jsonResponse(405, { message: "Method not allowed." });
  }
  if (!isTrustedOrigin(request)) {
    return jsonResponse(403, { message: "This request is not allowed." });
  }

  let input;
  try {
    input = await readJsonBody(request);
  } catch (error) {
    return jsonResponse(error.status ?? 400, { message: error.message });
  }

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return jsonResponse(400, { message: "Review approval details are required." });
  }
  if (!isValidToken(input.token)) {
    return jsonResponse(400, { message: "This approval link is invalid." });
  }
  if (!["lookup", "approve", "reject"].includes(input.action)) {
    return jsonResponse(400, { message: "Choose a valid review action." });
  }

  let db;
  try {
    db = getAdminFirestore();
  } catch (error) {
    console.error("Firebase Admin is not ready for review approval.", error);
    return jsonResponse(503, {
      message: "Review approval is not configured yet. Please try again later.",
    });
  }

  if (input.action === "lookup") {
    try {
      const pendingReview = await lookupPendingReview(db, input.token);
      if (!pendingReview) {
        return jsonResponse(410, {
          message: "This approval link is invalid, expired, or already used.",
        });
      }
      return jsonResponse(200, { review: pendingReview.review });
    } catch (error) {
      console.error("Failed to load the pending review for approval.", error);
      return jsonResponse(500, { message: "The review could not be loaded." });
    }
  }

  const tokenRef = db
    .collection("reviewApprovalTokens")
    .doc(hashApprovalToken(input.token));
  let actionFailed = false;

  try {
    await db.runTransaction(async (transaction) => {
      const tokenSnapshot = await transaction.get(tokenRef);
      if (!tokenSnapshot.exists) {
        actionFailed = true;
        return;
      }

      const tokenData = tokenSnapshot.data();
      if (!tokenData.active || tokenExpired(tokenData)) {
        actionFailed = true;
        return;
      }

      const reviewRef = db.collection("reviews").doc(tokenData.reviewId);
      const reviewSnapshot = await transaction.get(reviewRef);
      if (
        !reviewSnapshot.exists ||
        reviewSnapshot.data().approved === true ||
        reviewSnapshot.data().moderationStatus !== "pending"
      ) {
        actionFailed = true;
        return;
      }

      transaction.update(reviewRef, {
        approved: input.action === "approve",
        moderationStatus: input.action === "approve" ? "approved" : "rejected",
        moderatedAt: FieldValue.serverTimestamp(),
      });
      transaction.update(tokenRef, {
        active: false,
        usedAt: FieldValue.serverTimestamp(),
      });
    });
  } catch (error) {
    console.error("Failed to apply the review moderation decision.", error);
    return jsonResponse(500, { message: "The review decision could not be saved." });
  }

  if (actionFailed) {
    return jsonResponse(410, {
      message: "This approval link is invalid, expired, or already used.",
    });
  }

  return jsonResponse(200, {
    decision: input.action,
    message:
      input.action === "approve"
        ? "Review approved and published."
        : "Review rejected and kept private.",
  });
}
