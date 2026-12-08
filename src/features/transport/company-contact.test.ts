import { describe, expect, it } from 'vitest';
import { companyPhoneEmail, companyUsername, isPhoneIdentifier, normalizeCompanyPhone } from './company-contact';

describe('Company contact access', () => {
  it('turns an Egyptian local mobile into an international login number', () => {
    expect(normalizeCompanyPhone('01012345678')).toBe('+201012345678');
  });
  it('accepts an international mobile and removes spaces', () => {
    expect(normalizeCompanyPhone('+20 101 234 5678')).toBe('+201012345678');
  });
  it('rejects a malformed mobile number', () => {
    expect(() => normalizeCompanyPhone('123')).toThrow('رقم موبايل صحيح');
  });
  it('distinguishes a phone login from an email or username', () => {
    expect(isPhoneIdentifier('01012345678')).toBe(true);
    expect(isPhoneIdentifier('company@example.com')).toBe(false);
    expect(isPhoneIdentifier('company_user')).toBe(false);
  });
  it('generates a valid unique username without asking the administrator for one', () => {
    expect(companyUsername('123e4567-e89b-42d3-a456-426614174000')).toBe('company_123e4567e89b42d3a456');
  });
  it('turns a mobile number into a stable internal login email', () => {
    expect(companyPhoneEmail('01012345678')).toBe('phone_201012345678@company.thabet-trip.app');
    expect(companyPhoneEmail('+20 101 234 5678')).toBe('phone_201012345678@company.thabet-trip.app');
  });
  it('never leaks the phone formatting characters into the internal email', () => {
    const email = companyPhoneEmail('01012345678');
    expect(email).not.toContain('+');
    expect(email.split('@')).toHaveLength(2);
  });
});
