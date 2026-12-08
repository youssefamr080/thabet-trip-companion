export type CompanyContactMethod = 'email' | 'phone';

/** Accept Egyptian local mobile numbers and international E.164 numbers. */
export function normalizeCompanyPhone(raw: string) {
  const value = raw.trim().replace(/[\s().-]/g, '');
  if (/^01[0125]\d{8}$/.test(value)) return `+20${value.slice(1)}`;
  if (/^\+[1-9]\d{7,14}$/.test(value)) return value;
  throw new Error('اكتب رقم موبايل صحيح، مثل 01012345678 أو +201012345678');
}

export function isPhoneIdentifier(raw: string) {
  return /^\+?[\d\s().-]+$/.test(raw.trim()) && raw.replace(/\D/g, '').length >= 8;
}

export function companyUsername(userId: string) {
  return `company_${userId.replaceAll('-', '').slice(0, 20)}`;
}

/**
 * Internal login address for a phone-only company account.
 *
 * Supabase phone sign-in needs an SMS provider that is not connected, so the
 * account keeps the mobile number as its identity in `transport_companies`
 * while Auth stores a deterministic, undeliverable email in the background.
 * Signing in with the phone number therefore becomes an email + password sign-in.
 */
export const PHONE_LOGIN_DOMAIN = 'company.thabet-trip.app';

export function companyPhoneEmail(rawPhone: string) {
  const digits = normalizeCompanyPhone(rawPhone).replace(/\D/g, '');
  return `phone_${digits}@${PHONE_LOGIN_DOMAIN}`;
}
