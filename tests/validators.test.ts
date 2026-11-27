import { describe, expect, it } from 'vitest';
import {
  isValidAadhaarFormat,
  isValidIndianPAN,
  isValidIPv4,
  isValidLuhn,
} from '../src/engine/validators';

describe('isValidLuhn', () => {
  it('accepts valid Visa, MasterCard, and Amex test numbers with spaces, hyphens, or plain digits', () => {
    // Visa (16 digits)
    expect(isValidLuhn('4111111111111111')).toBe(true);
    expect(isValidLuhn('4532 0151 1283 0366')).toBe(true);
    expect(isValidLuhn('4532-0151-1283-0366')).toBe(true);

    // MasterCard (16 digits)
    expect(isValidLuhn('5425233430109903')).toBe(true);
    expect(isValidLuhn('5425 2334 3010 9903')).toBe(true);
    expect(isValidLuhn('5425-2334-3010-9903')).toBe(true);

    // Amex (15 digits)
    expect(isValidLuhn('378282246310005')).toBe(true);
    expect(isValidLuhn('3782-822463-10005')).toBe(true);
    expect(isValidLuhn('3714 496353 98431')).toBe(true);
  });

  it('rejects invalid Luhn checksums and random 16-digit numeric strings', () => {
    expect(isValidLuhn('9876543210123456')).toBe(false);
    expect(isValidLuhn('4532 0151 1283 0367')).toBe(false);
    expect(isValidLuhn('5425-2334-3010-9904')).toBe(false);
    expect(isValidLuhn('378282246310006')).toBe(false);
  });

  it('rejects all-zeros and all-identical digit strings', () => {
    expect(isValidLuhn('0000000000000000')).toBe(false);
    expect(isValidLuhn('0000 0000 0000 0000')).toBe(false);
    expect(isValidLuhn('1111111111111111')).toBe(false);
    expect(isValidLuhn('5555-5555-5555-5555')).toBe(false);
  });

  it('rejects too-short, too-long, and non-numeric strings', () => {
    expect(isValidLuhn('411111111111')).toBe(false); // 12 digits
    expect(isValidLuhn('41111111111111111111')).toBe(false); // 20 digits
    expect(isValidLuhn('4532 0151 1283 ABCD')).toBe(false);
    expect(isValidLuhn('')).toBe(false);
  });
});

describe('isValidIPv4', () => {
  it('accepts valid IPv4 addresses across full octet range', () => {
    expect(isValidIPv4('192.168.1.1')).toBe(true);
    expect(isValidIPv4('10.0.0.255')).toBe(true);
    expect(isValidIPv4('0.0.0.0')).toBe(true);
    expect(isValidIPv4('255.255.255.255')).toBe(true);
    expect(isValidIPv4('172.16.254.1')).toBe(true);
  });

  it('rejects out-of-range octets, leading zeros, and malformed strings', () => {
    expect(isValidIPv4('999.999.1.1')).toBe(false);
    expect(isValidIPv4('256.0.0.1')).toBe(false);
    expect(isValidIPv4('192.168.01.1')).toBe(false);
    expect(isValidIPv4('01.02.03.04')).toBe(false);
    expect(isValidIPv4('192.168.1')).toBe(false);
    expect(isValidIPv4('192.168.1.1.1')).toBe(false);
    expect(isValidIPv4('192.168.1.-1')).toBe(false);
    expect(isValidIPv4('not.an.ip.addr')).toBe(false);
    expect(isValidIPv4('')).toBe(false);
  });
});

describe('isValidIndianPAN', () => {
  it('accepts valid 10-character uppercase PAN strings', () => {
    expect(isValidIndianPAN('ABCDE1234F')).toBe(true);
    expect(isValidIndianPAN('BNZPM2501F')).toBe(true);
  });

  it('rejects invalid formats, lowercase letters, and wrong lengths', () => {
    expect(isValidIndianPAN('12345ABCDE')).toBe(false);
    expect(isValidIndianPAN('abcde1234f')).toBe(false);
    expect(isValidIndianPAN('ABCDE123F')).toBe(false);
    expect(isValidIndianPAN('ABCDE12345F')).toBe(false);
    expect(isValidIndianPAN('ABCD12345F')).toBe(false);
    expect(isValidIndianPAN('ABCDE12341')).toBe(false);
    expect(isValidIndianPAN('')).toBe(false);
  });
});

describe('isValidAadhaarFormat', () => {
  it('accepts valid 12-digit Aadhaar formats (plain, spaced, hyphenated)', () => {
    expect(isValidAadhaarFormat('234567890123')).toBe(true);
    expect(isValidAadhaarFormat('4582 9103 7741')).toBe(true);
    expect(isValidAadhaarFormat('4582-9103-7741')).toBe(true);
    expect(isValidAadhaarFormat('9999 8888 7777')).toBe(true);
  });

  it('rejects Aadhaar candidates starting with 0 or 1 or with invalid structure', () => {
    expect(isValidAadhaarFormat('034567890123')).toBe(false);
    expect(isValidAadhaarFormat('1345 6789 0123')).toBe(false);
    expect(isValidAadhaarFormat('0582-9103-7741')).toBe(false);
    expect(isValidAadhaarFormat('2345 6789 012')).toBe(false);
    expect(isValidAadhaarFormat('2345 6789 01234')).toBe(false);
    expect(isValidAadhaarFormat('2345 6789-0123')).toBe(false);
    expect(isValidAadhaarFormat('')).toBe(false);
  });
});
