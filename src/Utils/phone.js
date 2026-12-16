export function normalizePhoneNumber(value) {
  return String(value ?? '').replace(/\D/g, '');
}

export function isValidPhoneNumber(value) {
  return /^\d{8,15}$/.test(normalizePhoneNumber(value));
}
