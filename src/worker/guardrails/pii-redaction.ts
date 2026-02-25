/**
 * PII Redaction – removes or masks common PII patterns before any
 * tool/agent processing in minor mode.
 *
 * Patterns covered:
 *   - Email addresses
 *   - Phone numbers (US & international)
 *   - Social Security Numbers (US)
 *   - Credit/debit card numbers (16-digit)
 *   - IP addresses (v4)
 */

const PII_PATTERNS: { label: string; pattern: RegExp; replacement: string }[] = [
  {
    label: "email",
    pattern: /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g,
    replacement: "[EMAIL REDACTED]",
  },
  {
    label: "phone",
    pattern: /(\+?1[-.\s]?)?(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/g,
    replacement: "[PHONE REDACTED]",
  },
  {
    label: "ssn",
    pattern: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
    replacement: "[SSN REDACTED]",
  },
  {
    label: "card",
    pattern: /\b(?:\d[ \-]?){15,16}\b/g,
    replacement: "[CARD REDACTED]",
  },
  {
    label: "ipv4",
    pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
    replacement: "[IP REDACTED]",
  },
];

/** Redact PII from a string. Returns the sanitized string and list of labels that matched. */
export function redactPii(input: string): { text: string; redacted: string[] } {
  let text = input;
  const redacted: string[] = [];
  for (const { label, pattern, replacement } of PII_PATTERNS) {
    const before = text;
    text = text.replace(pattern, replacement);
    if (text !== before) redacted.push(label);
  }
  return { text, redacted };
}
