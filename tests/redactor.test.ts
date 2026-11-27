import { describe, expect, it } from 'vitest';
import {
  detectPII,
  escapeCsvCell,
  redactText,
} from '../src/engine/redactor';
import { SAMPLE_DATASETS } from '../src/engine/samples';

describe('detectPII', () => {
  it('accurately detects all 6 supported PII types', () => {
    const text = [
      'Email: priya.nair@acme.in',
      'Phone: +91 98201 44512',
      'IPv4: 192.168.1.42',
      'IPv6: 2001:0db8:85a3:0000:0000:8a2e:0370:7334',
      'PAN: ABCDE1234F',
      'Aadhaar: 4582 9103 7741',
      'Card: 4532-0151-1283-0366',
    ].join('\n');

    const matches = detectPII(text);
    const detectedTypes = new Set(matches.map((m) => m.type));

    expect(detectedTypes).toEqual(
      new Set([
        'EMAIL',
        'PHONE',
        'IP_ADDRESS',
        'PAN',
        'AADHAAR',
        'CREDIT_CARD',
      ]),
    );
    expect(matches.filter((m) => m.type === 'IP_ADDRESS')).toHaveLength(2);
  });

  it('produces zero false positives on non-Luhn 16-digit order IDs and invalid IPs like 999.999.1.1', () => {
    const noisyText = [
      'Order Reference ID: 9876543210123456',
      'Spaced Reference: 9876 5432 1012 3456',
      'Malformed Header IP: 999.999.1.1',
      'Invalid Octet IP: 256.10.0.1',
      'Zeros Card: 0000 0000 0000 0000',
    ].join('\n');

    expect(detectPII(noisyText)).toEqual([]);

    const support = SAMPLE_DATASETS.find((s) => s.id === 'support-ticket')!;
    const supportMatches = detectPII(support.content);
    expect(
      supportMatches.some((m) => m.value.includes('9876543210123456')),
    ).toBe(false);

    const logs = SAMPLE_DATASETS.find((s) => s.id === 'server-logs')!;
    const logMatches = detectPII(logs.content);
    expect(logMatches.some((m) => m.value === '999.999.1.1')).toBe(false);
  });

  it('resolves overlapping matches deterministically with no corrupted indices or double-replacements', () => {
    const text =
      'Card 4532 0151 1283 0366 | Aadhaar 4582 9103 7741 | Phone +91 98201 44512 | Mail user9820144512@example.com';
    const matches = detectPII(text);

    for (let i = 1; i < matches.length; i++) {
      expect(matches[i].start).toBeGreaterThanOrEqual(matches[i - 1].end);
    }

    expect(matches.map((m) => m.type)).toEqual([
      'CREDIT_CARD',
      'AADHAAR',
      'PHONE',
      'EMAIL',
    ]);
    expect(matches[0].value).toBe('4532 0151 1283 0366');
    expect(matches[3].value).toBe('user9820144512@example.com');
  });

  it('filters detections when enabledTypes is provided', () => {
    const text = 'Contact: dev@kavach.io, PAN: ABCDE1234F, IP: 10.0.0.1';
    const matches = detectPII(text, new Set(['PAN', 'IP_ADDRESS']));

    expect(matches.map((m) => m.type)).toEqual(['PAN', 'IP_ADDRESS']);
  });

  it('detects PII accurately when surrounded by Devanagari, Tamil, Bengali, Arabic, and accented Latin text', () => {
    const multilingual = [
      'ईमेल:ananya@acme.in। पैन:ABCDE1234F।',
      'தொலைபேசி:+91 98201 44512 | ஆதார்:4582-9103-7741',
      'কার্ড:4532-0151-1283-0366',
      'الهاتف:+91 98112 33490، الشبكة:192.168.1.42',
      'Correo: josé@empresa.es.',
    ].join('\n');

    const matches = detectPII(multilingual);
    expect(matches.some((m) => m.value === 'ananya@acme.in')).toBe(true);
    expect(matches.some((m) => m.value === 'ABCDE1234F')).toBe(true);
    expect(matches.some((m) => m.value === '+91 98201 44512')).toBe(true);
    expect(matches.some((m) => m.value === '4582-9103-7741')).toBe(true);
    expect(matches.some((m) => m.value === '4532-0151-1283-0366')).toBe(true);
    expect(matches.some((m) => m.value === '192.168.1.42')).toBe(true);
    expect(matches.some((m) => m.value === 'josé@empresa.es')).toBe(true);
  });
});

describe('redactText', () => {
  it('replaces all matches with [REDACTED] in full mode', () => {
    const input = 'Email alice@example.com and PAN ABCDE1234F';
    const result = redactText(input, 'full');

    expect(result.sanitizedText).toBe('Email [REDACTED] and PAN [REDACTED]');
    expect(result.counts.EMAIL).toBe(1);
    expect(result.counts.PAN).toBe(1);
    expect(result.matches.every((m) => m.replacement === '[REDACTED]')).toBe(
      true,
    );
    expect(result.processingTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('retains safe partial context in partial mode', () => {
    const input = [
      'Card: 4532 0151 1283 0366',
      'Aadhaar: 4582 9103 7741',
      'PAN: ABCDE1234F',
      'Phone: +91 98201 44512',
      'Email: alice@domain.com',
      'IP: 192.168.14.22',
    ].join(' | ');

    const result = redactText(input, 'partial');

    expect(result.sanitizedText).toContain('XXXX-XXXX-XXXX-0366');
    expect(result.sanitizedText).toContain('XXXX-XXXX-7741');
    expect(result.sanitizedText).toContain('ABCDE****F');
    expect(result.sanitizedText).toContain('XXXXXXXX4512');
    expect(result.sanitizedText).toContain('al***@domain.com');
    expect(result.sanitizedText).toContain('192.168.***.***');
    expect(result.sanitizedText).not.toContain('4532 0151');
    expect(result.sanitizedText).not.toContain('4582 9103');
  });

  it('consistently pseudonymizes recurring values while incrementing distinct values', () => {
    const input = [
      'Primary: alice@example.com',
      'Secondary: bob@example.com',
      'Repeat Primary: alice@example.com',
      'Card: 4532 0151 1283 0366',
      'Aadhaar: 4582 9103 7741 and again 4582 9103 7741',
      'PAN: ABCDE1234F',
      'Phone: +91 98201 44512',
      'IP: 192.168.1.42',
    ].join('\n');

    const result = redactText(input, 'pseudonymize');

    expect(result.pseudonymMap).toEqual({
      'alice@example.com': 'EMAIL_01',
      'bob@example.com': 'EMAIL_02',
      '4532 0151 1283 0366': 'CARD_01',
      '4582 9103 7741': 'AADHAAR_01',
      ABCDE1234F: 'PAN_01',
      '+91 98201 44512': 'PHONE_01',
      '192.168.1.42': 'IP_01',
    });
    expect(result.sanitizedText.match(/EMAIL_01/g)).toHaveLength(2);
    expect(result.sanitizedText.match(/EMAIL_02/g)).toHaveLength(1);
    expect(result.sanitizedText.match(/AADHAAR_01/g)).toHaveLength(2);
  });
});

describe('escapeCsvCell', () => {
  it('neutralizes formula-injection prefixes (=, +, -, @) and escapes CSV delimiters', () => {
    expect(escapeCsvCell('=CMD()')).toBe("'=CMD()");
    expect(escapeCsvCell('+1-555-0199')).toBe("'+1-555-0199");
    expect(escapeCsvCell('-SUM(A1:A2)')).toBe("'-SUM(A1:A2)");
    expect(escapeCsvCell('@evil.formula')).toBe("'@evil.formula");
    expect(escapeCsvCell('  =1+1')).toBe("'  =1+1");
    expect(escapeCsvCell('=HYPERLINK("http://x","y")')).toBe(
      '"\'=HYPERLINK(""http://x"",""y"")"',
    );
    expect(escapeCsvCell('safe, "quoted" value')).toBe(
      '"safe, ""quoted"" value"',
    );
    expect(escapeCsvCell('clean')).toBe('clean');
  });
});
