export function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function isTrustedOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  const configuredOrigins = [
    process.env.PUBLIC_SITE_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
  ]
    .filter(Boolean)
    .map((value) => {
      try {
        return new URL(value).origin;
      } catch {
        return "";
      }
    });

  if (process.env.NODE_ENV !== "production") {
    configuredOrigins.push(
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:8888",
      "http://127.0.0.1:8888",
    );
  }

  return configuredOrigins.includes(origin);
}

export async function readJsonBody(request, maxBytes = 4096) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw Object.assign(new Error("Request body is too large."), { status: 413 });
  }

  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    throw Object.assign(new Error("Expected a JSON request."), { status: 415 });
  }

  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > maxBytes) {
    throw Object.assign(new Error("Request body is too large."), { status: 413 });
  }

  try {
    return JSON.parse(body);
  } catch {
    throw Object.assign(new Error("Request body must be valid JSON."), { status: 400 });
  }
}
