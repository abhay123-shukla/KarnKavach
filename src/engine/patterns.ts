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
    // 13 to 19 digits separated optionally by spaces or hyphens (Unicode-aware boundaries)
    regex:
      /(?<![+\d\p{Script=Latin}.])\d(?:[ -]?\d){12,18}(?![\d\p{Script=Latin}.])/gu,
  },
  {
    type: 'AADHAAR',
    // 12 digits starting with [2-9], optional consistent space or hyphen every 4 digits
    regex:
      /(?<![+\d\p{Script=Latin}.-]|\d[ -])[2-9]\d{3}(?:([ -]?)\d{4}\1\d{4})(?![\d\p{Script=Latin}.-]|[ -]\d)/gu,
  },
  {
    type: 'EMAIL',
    // Supports accented Latin characters and Unicode surrounding text (Devanagari, Tamil, Bengali, Arabic)
    regex:
      /(?<![\p{Script=Latin}0-9._%+-])[\p{Script=Latin}0-9](?:[\p{Script=Latin}0-9._%+-]*[\p{Script=Latin}0-9])?@(?:[\p{Script=Latin}0-9-]+\.)+[A-Za-z]{2,}(?![\p{Script=Latin}0-9])/gu,
  },
  {
    type: 'PAN',
    regex:
      /(?<![\p{Script=Latin}0-9])[A-Z]{5}[0-9]{4}[A-Z](?![\p{Script=Latin}0-9])/gu,
  },
  {
    type: 'IP_ADDRESS',
    subtype: 'ipv4',
    regex:
      /(?<![\d\p{Script=Latin}.])(?:\d{1,3}\.){3}\d{1,3}(?![\d\p{Script=Latin}.])/gu,
  },
  {
    type: 'IP_ADDRESS',
    subtype: 'ipv6',
    regex:
      /(?<![\p{Script=Latin}0-9:])(?:(?:[A-Fa-f0-9]{1,4}:){7}[A-Fa-f0-9]{1,4}|(?:[A-Fa-f0-9]{1,4}:){1,7}:|(?:[A-Fa-f0-9]{1,4}:){1,6}:[A-Fa-f0-9]{1,4}|(?:[A-Fa-f0-9]{1,4}:){1,5}(?::[A-Fa-f0-9]{1,4}){1,2}|(?:[A-Fa-f0-9]{1,4}:){1,4}(?::[A-Fa-f0-9]{1,4}){1,3}|(?:[A-Fa-f0-9]{1,4}:){1,3}(?::[A-Fa-f0-9]{1,4}){1,4}|(?:[A-Fa-f0-9]{1,4}:){1,2}(?::[A-Fa-f0-9]{1,4}){1,5}|[A-Fa-f0-9]{1,4}:(?::[A-Fa-f0-9]{1,4}){1,6}|:(?::[A-Fa-f0-9]{1,4}){1,7})(?![\p{Script=Latin}0-9:])/gu,
  },
  {
    type: 'PHONE',
    // International E.164-style numbers starting with +
    regex:
      /(?<![\d\p{Script=Latin}+])\+[1-9]\d{0,2}(?:[\s-]?\(?\d{1,4}\)?){1,4}[\s-]?\d{3,5}(?![\d\p{Script=Latin}])/gu,
  },
  {
    type: 'PHONE',
    // Indian 10-digit mobile numbers (with optional 0 or 91 prefix)
    regex:
      /(?<![\d\p{Script=Latin}+.])(?:(?:0|91)[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?![\d\p{Script=Latin}.])/gu,
  },
  {
    type: 'PHONE',
    // Standard 10-digit formatted phone numbers such as (415) 555-0192 or 415-555-0192
    regex:
      /(?<![\d\p{Script=Latin}+.])(?:\(\d{3}\)|\d{3})[\s-]\d{3}[\s-]\d{4}(?![\d\p{Script=Latin}.])/gu,
  },
] as const;
