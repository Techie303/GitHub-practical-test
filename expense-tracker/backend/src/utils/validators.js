const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_CHARS_PATTERN = /[\u0000-\u001F\u007F]/g;

export function sanitizeString(value, maxLength = 250) {
  if (typeof value !== "string") return "";
  return value.replace(CONTROL_CHARS_PATTERN, "").trim().slice(0, maxLength);
}

export function isValidEmail(email) {
  return typeof email === "string" && EMAIL_PATTERN.test(email) && email.length <= 160;
}

export function isValidPassword(password) {
  return typeof password === "string" && password.length >= 8 && password.length <= 128;
}

export function isValidTransactionType(type) {
  return type === "income" || type === "expense";
}

export function parsePositiveAmount(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0 || num > 1000000000) {
    return null;
  }
  return Math.round(num * 100) / 100;
}

export function parseValidDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

// Escapes special regex characters so user search text cannot inject regex patterns
export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
