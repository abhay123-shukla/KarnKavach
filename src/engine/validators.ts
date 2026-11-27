/**
 * Validators for structured PII candidates to minimize false positives.
 * All validation executes 100% locally in the browser with zero network calls.
 */

/**
 * Validates a payment card number using the standard Luhn (mod 10) checksum algorithm.
 * Strips spaces and hyphens, enforces 13–19 digits, and rejects all-identical digit strings.
 *
 * @param cardNumber - Raw card candidate string (may contain spaces or hyphens).
 * @returns True if the candidate is a syntactically valid Luhn card number.
 */
export function isValidLuhn(cardNumber: string): boolean {
  const digits = cardNumber.replace(/[\s-]/g, '');

  if (!/^\d{13,19}$/.test(digits)) {
    return false;
  }

  // Reject degenerate all-same-digit strings such as 0000000000000000
  if (/^(\d)\1+$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Validates an IPv4 address strictly: 4 numeric octets in [0, 255] with no invalid leading zeros.
 *
 * @param ip - Candidate IPv4 string.
 * @returns True if the string is a valid dotted-quad IPv4 address.
 */
export function isValidIPv4(ip: string): boolean {
  const octets = ip.split('.');
  if (octets.length !== 4) {
    return false;
  }

  for (const octet of octets) {
    if (!/^(0|[1-9]\d{0,2})$/.test(octet)) {
      return false;
    }
    const value = Number(octet);
    if (value < 0 || value > 255) {
      return false;
    }
  }

  return true;
}

/**
 * Validates an Indian Permanent Account Number (PAN) against the strict 10-character format.
 *
 * @param pan - Candidate PAN string.
 * @returns True if the string matches ^[A-Z]{5}[0-9]{4}[A-Z]$.
 */
export function isValidIndianPAN(pan: string): boolean {
  return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan);
}

/**
 * Validates a 12-digit Indian Aadhaar number format.
 * Aadhaar numbers cannot start with 0 or 1 and may use optional spaces or hyphens every 4 digits.
 *
 * @param aadhaar - Candidate Aadhaar string.
 * @returns True if the string matches valid 12-digit Aadhaar formatting rules.
 */
export function isValidAadhaarFormat(aadhaar: string): boolean {
  return /^[2-9]\d{3}(?:([ -]?)\d{4}\1\d{4})$/.test(aadhaar);
}
