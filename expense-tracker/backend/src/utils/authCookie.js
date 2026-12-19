export const AUTH_COOKIE_NAME = "authToken";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const ALLOWED_SAME_SITE = new Set(["lax", "strict", "none"]);

function resolveSameSite(isProduction) {
  const configured = (process.env.COOKIE_SAME_SITE || "").trim().toLowerCase();
  if (ALLOWED_SAME_SITE.has(configured)) {
    return configured;
  }
  // Use "lax" when frontend proxies /api through the same origin (recommended).
  // Set COOKIE_SAME_SITE=none on Render only if the frontend calls Render cross-site directly.
  return isProduction ? "lax" : "lax";
}

function getBaseCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  const sameSite = resolveSameSite(isProduction);

  return {
    httpOnly: true, // Prevents JavaScript (XSS) from reading the token
    // Browsers require Secure=true whenever SameSite=None or running in HTTPS production
    secure: isProduction || sameSite === "none",
    sameSite,
    path: "/",
  };
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getBaseCookieOptions(),
    maxAge: SEVEN_DAYS_MS,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, getBaseCookieOptions());
}
