import { createWhatsAppTemplatePayload } from "./review-utils.mjs";

function requiredSetting(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
}

export async function sendReviewApprovalMessage({ rating, review, token }) {
  const apiVersion = requiredSetting("META_GRAPH_API_VERSION");
  if (!/^v\d+\.\d+$/.test(apiVersion)) {
    throw new Error("META_GRAPH_API_VERSION must look like vXX.0.");
  }

  const phoneNumberId = requiredSetting("META_WHATSAPP_PHONE_NUMBER_ID");
  if (!/^\d+$/.test(phoneNumberId)) {
    throw new Error("META_WHATSAPP_PHONE_NUMBER_ID must contain digits only.");
  }

  const payload = createWhatsAppTemplatePayload({
    ownerNumber: requiredSetting("REVIEW_APPROVER_WHATSAPP"),
    rating,
    review,
    templateName: requiredSetting("META_WHATSAPP_TEMPLATE_NAME"),
    templateLanguage: requiredSetting("META_WHATSAPP_TEMPLATE_LANGUAGE"),
    token,
  });

  const response = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${requiredSetting("META_WHATSAPP_ACCESS_TOKEN")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    },
  );

  const responseText = await response.text();
  let result;
  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    console.error("Meta WhatsApp API returned invalid JSON.", response.status);
    throw new Error("WhatsApp did not accept the notification.");
  }

  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("WhatsApp did not accept the notification.");
  }
  const messageId = result.messages?.[0]?.id;
  if (!response.ok || typeof messageId !== "string") {
    console.error(
      "Meta WhatsApp API rejected a review notification.",
      response.status,
      result.error?.code,
      result.error?.type,
    );
    throw new Error("WhatsApp did not accept the notification.");
  }

  return messageId;
}
