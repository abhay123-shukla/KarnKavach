/**
 * Core PII types, redaction modes, result contracts, and pre-compiled regex patterns.
 */

export type PIIType =
  | 'EMAIL'
  | 'PHONE'
  | 'IP_ADDRESS'
  | 'PAN'
  | 'AADHAAR'
  | 'CREDIT_CARD';

export type RedactionMode = 'full' | 'partial' | 'pseudonymize';

export interface PIIMatch {
  type: PIIType;
  value: string;
  start: number;
  end: number;
  replacement: string;
}

export interface RedactionResult {
  sanitizedText: string;
  matches: PIIMatch[];
  counts: Record<PIIType, number>;
  pseudonymMap: Record<string, string>;
  processingTimeMs: number;
}

export interface PatternSpec {
  type: PIIType;
  regex: RegExp;
  subtype?: 'ipv4' | 'ipv6';
}

export const ALL_PII_TYPES: readonly PIIType[] = [
  'CREDIT_CARD',
  'AADHAAR',
  'EMAIL',
  'PAN',
  'IP_ADDRESS',
  'PHONE',
] as const;

export interface PIITypeMeta {
  label: string;
  shortLabel: string;
  severity: 'critical' | 'medium';
}

export const PII_TYPE_META: Record<PIIType, PIITypeMeta> = {
  CREDIT_CARD: { label: 'Credit Card', shortLabel: 'CARD', severity: 'critical' },
  AADHAAR: { label: 'Aadhaar', shortLabel: 'AADHAAR', severity: 'critical' },
  PAN: { label: 'Indian PAN', shortLabel: 'PAN', severity: 'critical' },
  EMAIL: { label: 'Email', shortLabel: 'EMAIL', severity: 'medium' },
  PHONE: { label: 'Phone', shortLabel: 'PHONE', severity: 'medium' },
  IP_ADDRESS: { label: 'IP Address', shortLabel: 'IP', severity: 'medium' },
};

/**
 * Pre-compiled regex specifications for each supported PII entity.
 * Patterns are intentionally broad enough to capture formatted variants,
 * then strictly verified by checksum/format validators in the detection engine.
 */
export const PII_PATTERNS: readonly PatternSpec[] = [
  {
    type: 'CREDIT_CARD',
    // 13 to 19 digits separated optionally by spaces or hyphens
    regex: /(?<![+\dA-Za-z.])\d(?:[ -]?\d){12,18}(?![\dA-Za-z.])/g,
  },
  {
    type: 'AADHAAR',
    // 12 digits starting with [2-9], optional consistent space or hyphen every 4 digits
    regex:
      /(?<![+\dA-Za-z.-]|\d[ -])[2-9]\d{3}(?:([ -]?)\d{4}\1\d{4})(?![\dA-Za-z.-]|[ -]\d)/g,
  },
  {
    type: 'EMAIL',
    regex:
      /\b[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}\b/g,
  },
  {
    type: 'PAN',
    regex: /(?<![A-Za-z0-9])[A-Z]{5}[0-9]{4}[A-Z](?![A-Za-z0-9])/g,
  },
  {
    type: 'IP_ADDRESS',
    subtype: 'ipv4',
    regex: /(?<![\dA-Za-z.])(?:\d{1,3}\.){3}\d{1,3}(?![\dA-Za-z.])/g,
  },
  {
    type: 'IP_ADDRESS',
    subtype: 'ipv6',
    regex:
      /(?<![A-Za-z0-9:])(?:(?:[A-Fa-f0-9]{1,4}:){7}[A-Fa-f0-9]{1,4}|(?:[A-Fa-f0-9]{1,4}:){1,7}:|(?:[A-Fa-f0-9]{1,4}:){1,6}:[A-Fa-f0-9]{1,4}|(?:[A-Fa-f0-9]{1,4}:){1,5}(?::[A-Fa-f0-9]{1,4}){1,2}|(?:[A-Fa-f0-9]{1,4}:){1,4}(?::[A-Fa-f0-9]{1,4}){1,3}|(?:[A-Fa-f0-9]{1,4}:){1,3}(?::[A-Fa-f0-9]{1,4}){1,4}|(?:[A-Fa-f0-9]{1,4}:){1,2}(?::[A-Fa-f0-9]{1,4}){1,5}|[A-Fa-f0-9]{1,4}:(?::[A-Fa-f0-9]{1,4}){1,6}|:(?::[A-Fa-f0-9]{1,4}){1,7})(?![A-Za-z0-9:])/g,
  },
  {
    type: 'PHONE',
    // International E.164-style numbers starting with +
    regex:
      /(?<![\dA-Za-z+])\+[1-9]\d{0,2}(?:[\s-]?\(?\d{1,4}\)?){1,4}[\s-]?\d{3,5}(?![\dA-Za-z])/g,
  },
  {
    type: 'PHONE',
    // Indian 10-digit mobile numbers (with optional 0 or 91 prefix)
    regex:
      /(?<![\dA-Za-z+.])(?:(?:0|91)[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?![\dA-Za-z.])/g,
  },
  {
    type: 'PHONE',
    // Standard 10-digit formatted phone numbers such as (415) 555-0192 or 415-555-0192
    regex:
      /(?<![\dA-Za-z+.])(?:\(\d{3}\)|\d{3})[\s-]\d{3}[\s-]\d{4}(?![\dA-Za-z.])/g,
  },
] as const;
