import { timingSafeEqual } from "crypto";

const HHV_API_TOKEN_ENV_KEY = "HHV_API_TOKEN";

function getBearerToken(value: string | null) {
  if (!value) {
    return null;
  }

  const [scheme, ...tokenParts] = value.trim().split(" ");

  if (scheme.toLowerCase() !== "bearer" || tokenParts.length === 0) {
    return null;
  }

  const token = tokenParts.join(" ").trim();

  return token || null;
}

export function getHhvApiToken() {
  const token = process.env[HHV_API_TOKEN_ENV_KEY]?.trim();

  if (!token || token.length < 24) {
    throw new Error(
      "HHV_API_TOKEN wajib diisi di .env.local dengan panjang minimal 24 karakter.",
    );
  }

  return token;
}

export function isValidHhvApiToken(request: Request) {
  const expectedToken = getHhvApiToken();
  const providedToken =
    request.headers.get("x-api-token")?.trim() ??
    getBearerToken(request.headers.get("authorization"));

  if (!providedToken) {
    return false;
  }

  const expectedBuffer = Buffer.from(expectedToken);
  const providedBuffer = Buffer.from(providedToken);

  return (
    expectedBuffer.length === providedBuffer.length &&
    timingSafeEqual(expectedBuffer, providedBuffer)
  );
}
