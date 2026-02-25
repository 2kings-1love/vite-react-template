import { describe, it, expect } from 'vitest';
import { redactPii } from '../../worker/guardrails/pii-redaction';

describe('PII Redaction', () => {
  it('redacts email addresses', () => {
    const { text, redacted } = redactPii('Contact me at user@example.com for details');
    expect(text).toContain('[EMAIL REDACTED]');
    expect(text).not.toContain('user@example.com');
    expect(redacted).toContain('email');
  });

  it('redacts US phone numbers', () => {
    const { text, redacted } = redactPii('Call me at 555-867-5309 anytime');
    expect(text).toContain('[PHONE REDACTED]');
    expect(redacted).toContain('phone');
  });

  it('redacts SSN patterns', () => {
    const { text, redacted } = redactPii('My SSN is 123-45-6789');
    expect(text).toContain('[SSN REDACTED]');
    expect(redacted).toContain('ssn');
  });

  it('redacts 16-digit card numbers', () => {
    const { text, redacted } = redactPii('Card: 4111 1111 1111 1111');
    expect(text).toContain('[CARD REDACTED]');
    expect(redacted).toContain('card');
  });

  it('redacts IPv4 addresses', () => {
    const { text, redacted } = redactPii('Server at 192.168.1.1');
    expect(text).toContain('[IP REDACTED]');
    expect(redacted).toContain('ipv4');
  });

  it('returns empty redacted array for clean text', () => {
    const { text, redacted } = redactPii('Hello, how are you today?');
    expect(text).toBe('Hello, how are you today?');
    expect(redacted).toHaveLength(0);
  });

  it('redacts multiple PII types in one string', () => {
    const { redacted } = redactPii('Email: a@b.com Phone: 555-123-4567');
    expect(redacted).toContain('email');
    expect(redacted).toContain('phone');
  });
});
