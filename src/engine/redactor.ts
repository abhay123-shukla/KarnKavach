import {
  ALL_PII_TYPES,
  PII_PATTERNS,
  type PatternSpec,
  type PIIMatch,
  type PIIType,
  type RedactionMode,
  type RedactionResult,
} from './patterns';
import {
  isValidAadhaarFormat,
  isValidIndianPAN,
  isValidIPv4,
  isValidLuhn,
} from './validators';

/**
 * Overlap resolution precedence: higher weight wins when two detected spans intersect.
 * CREDIT_CARD > AADHAAR > EMAIL > PAN > IP_ADDRESS > PHONE
 */
const PII_PRIORITY: Record<PIIType, number> = {
  CREDIT_CARD: 6,
  AADHAAR: 5,
  EMAIL: 4,
  PAN: 3,
  IP_ADDRESS: 2,
  PHONE: 1,
};

const PSEUDONYM_PREFIX: Record<PIIType, string> = {
  EMAIL: 'EMAIL',
  PHONE: 'PHONE',
  CREDIT_CARD: 'CARD',
  PAN: 'PAN',
  AADHAAR: 'AADHAAR',
  IP_ADDRESS: 'IP',
};

function createEmptyCounts(): Record<PIIType, number> {
  return {
    EMAIL: 0,
    PHONE: 0,
    IP_ADDRESS: 0,
    PAN: 0,
    AADHAAR: 0,
    CREDIT_CARD: 0,
  };
}

function isCandidateValid(spec: PatternSpec, candidate: string): boolean {
  switch (spec.type) {
    case 'CREDIT_CARD':
      return isValidLuhn(candidate);
    case 'IP_ADDRESS':
      return spec.subtype === 'ipv4' ? isValidIPv4(candidate) : true;
    case 'PAN':
      return isValidIndianPAN(candidate);
    case 'AADHAAR':
      return isValidAadhaarFormat(candidate);
    case 'PHONE': {
      const digitCount = candidate.replace(/\D/g, '').length;
      return digitCount >= 10 && digitCount <= 15;
    }
    case 'EMAIL':
      return true;
  }
}

/**
 * Scans input text for enabled PII types, validates candidates, and resolves overlapping spans
 * deterministically by type priority (CREDIT_CARD > AADHAAR > EMAIL > PAN > IP_ADDRESS > PHONE)
 * and then longest match length.
 *
 * @param text - Raw input text to inspect.
 * @param enabledTypes - Optional set of PII types to detect. Defaults to all 6 types.
 * @returns Non-overlapping PII matches sorted in ascending order of appearance.
 */
export function detectPII(
  text: string,
  enabledTypes?: Set<PIIType>,
): PIIMatch[] {
  if (!text) {
    return [];
  }

  const activeTypes = enabledTypes ?? new Set<PIIType>(ALL_PII_TYPES);
  if (activeTypes.size === 0) {
    return [];
  }

  const candidates: PIIMatch[] = [];

  for (const spec of PII_PATTERNS) {
    if (!activeTypes.has(spec.type)) {
      continue;
    }

    spec.regex.lastIndex = 0;
    for (const match of text.matchAll(spec.regex)) {
      const value = match[0];
      const start = match.index;
      if (start === undefined || !isCandidateValid(spec, value)) {
        continue;
      }

      candidates.push({
        type: spec.type,
        value,
        start,
        end: start + value.length,
        replacement: '',
      });
    }
  }

  // Sort by highest priority first, then longest span, then earliest start index
  candidates.sort((a, b) => {
    const priorityDiff = PII_PRIORITY[b.type] - PII_PRIORITY[a.type];
    if (priorityDiff !== 0) {
      return priorityDiff;
    }
    const lengthDiff = b.end - b.start - (a.end - a.start);
    if (lengthDiff !== 0) {
      return lengthDiff;
    }
    return a.start - b.start;
  });

  const resolved: PIIMatch[] = [];
  for (const candidate of candidates) {
    const overlapsExisting = resolved.some(
      (existing) =>
        candidate.start < existing.end && candidate.end > existing.start,
    );
    if (!overlapsExisting) {
      resolved.push(candidate);
    }
  }

  resolved.sort((a, b) => a.start - b.start);
  return resolved;
}

function formatPartialMask(type: PIIType, value: string): string {
  switch (type) {
    case 'CREDIT_CARD': {
      const digits = value.replace(/\D/g, '');
      return `XXXX-XXXX-XXXX-${digits.slice(-4)}`;
    }
    case 'AADHAAR': {
      const digits = value.replace(/\D/g, '');
      return `XXXX-XXXX-${digits.slice(-4)}`;
    }
    case 'PAN':
      return `${value.slice(0, 5)}****${value.slice(9)}`;
    case 'PHONE': {
      const digits = value.replace(/\D/g, '');
      const maskLength = Math.max(6, digits.length - 4);
      return `${'X'.repeat(maskLength)}${digits.slice(-4)}`;
    }
    case 'EMAIL': {
      const atIndex = value.indexOf('@');
      const local = value.slice(0, atIndex);
      const domain = value.slice(atIndex + 1);
      const visiblePrefix = local.length > 2 ? local.slice(0, 2) : local.slice(0, 1);
      return `${visiblePrefix}***@${domain}`;
    }
    case 'IP_ADDRESS': {
      if (value.includes('.')) {
        const octets = value.split('.');
        return `${octets[0]}.${octets[1]}.***.***`;
      }
      const segments = value.split(':').filter((part) => part.length > 0);
      const prefix = segments.slice(0, 2).join(':');
      return prefix ? `${prefix}:****:****` : '****:****';
    }
  }
}

/**
 * Detects and redacts PII in `text` using the selected redaction strategy.
 * Executes completely client-side and measures execution time via `performance.now()`.
 *
 * @param text - Raw input text to sanitize.
 * @param mode - Redaction strategy: 'full', 'partial', or 'pseudonymize'.
 * @param enabledTypes - Optional set of PII types to include. Defaults to all 6 types.
 * @returns Sanitized text, resolved matches with replacements, per-type counts, pseudonym map, and timing.
 */
export function redactText(
  text: string,
  mode: RedactionMode,
  enabledTypes?: Set<PIIType>,
): RedactionResult {
  const startTime = performance.now();
  const detected = detectPII(text, enabledTypes);
  const counts = createEmptyCounts();
  const pseudonymMap: Record<string, string> = {};
  const valueToToken = new Map<string, string>();
  const typeCounters = createEmptyCounts();

  const segments: string[] = [];
  let cursor = 0;

  const matches: PIIMatch[] = detected.map((match) => {
    counts[match.type] += 1;

    let replacement: string;
    if (mode === 'full') {
      replacement = '[REDACTED]';
    } else if (mode === 'partial') {
      replacement = formatPartialMask(match.type, match.value);
    } else {
      const mapKey = `${match.type}::${match.value}`;
      let token = valueToToken.get(mapKey);
      if (!token) {
        typeCounters[match.type] += 1;
        const suffix = String(typeCounters[match.type]).padStart(2, '0');
        token = `${PSEUDONYM_PREFIX[match.type]}_${suffix}`;
        valueToToken.set(mapKey, token);
      }
      pseudonymMap[match.value] = token;
      replacement = token;
    }

    segments.push(text.slice(cursor, match.start), replacement);
    cursor = match.end;

    return {
      ...match,
      replacement,
    };
  });

  segments.push(text.slice(cursor));

  const processingTimeMs = Math.max(0, performance.now() - startTime);

  return {
    sanitizedText: segments.join(''),
    matches,
    counts,
    pseudonymMap,
    processingTimeMs,
  };
}

/**
 * Escapes a CSV cell value and neutralizes formula injection payloads (=, +, -, @, tab, CR)
 * so exported audit reports cannot execute spreadsheet formulas.
 *
 * @param value - Raw cell string to sanitize for CSV export.
 * @returns CSV-safe escaped string.
 */
export function escapeCsvCell(value: string): string {
  const str = String(value);
  const formulaSafe = /^[\t\r ]*[=+\-@]|^[\t\r]/.test(str) ? `'${str}` : str;

  if (/[",\r\n]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }

  return formulaSafe;
}

/**
 * Parses CSV text safely and re-encodes every cell through `escapeCsvCell`
 * to prevent spreadsheet formula injection on `.csv` downloads.
 *
 * @param csvText - Redacted CSV document text.
 * @returns Formula-safe RFC-4180 CSV string.
 */
export function sanitizeCsvDocument(csvText: string): string {
  if (!csvText) {
    return '';
  }

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];

    if (inQuotes) {
      if (ch === '"') {
        if (csvText[i + 1] === '"') {
          currentCell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentCell);
      currentCell = '';
    } else if (ch === '\r') {
      if (csvText[i + 1] === '\n') {
        i += 1;
      }
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else if (ch === '\n') {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\n');
}
