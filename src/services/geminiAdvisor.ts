import { GoogleGenAI, Type } from '@google/genai';
import type { PIIType, RedactionMode } from '../engine/patterns';

export type RiskRating = 'Low' | 'Medium' | 'High' | 'Critical';

export interface ComplianceAdvice {
  riskRating: RiskRating;
  summary: string;
  recommendations: string[];
  source: 'gemini' | 'local-heuristic';
  frameworks: ('DPDP Act 2023' | 'GDPR')[];
}

const VALID_RISK_RATINGS: readonly RiskRating[] = [
  'Low',
  'Medium',
  'High',
  'Critical',
];

const PLACEHOLDER_API_KEY = 'your_optional_gemini_api_key_here';

/**
 * Normalizes aggregate counts into plain non-negative integers so only
 * numeric entity metadata (never raw text or PII strings) can leave the device.
 */
function sanitizeCounts(
  counts: Record<PIIType, number>,
): Record<PIIType, number> {
  return {
    EMAIL: Math.max(0, Math.floor(Number(counts.EMAIL) || 0)),
    PHONE: Math.max(0, Math.floor(Number(counts.PHONE) || 0)),
    IP_ADDRESS: Math.max(0, Math.floor(Number(counts.IP_ADDRESS) || 0)),
    PAN: Math.max(0, Math.floor(Number(counts.PAN) || 0)),
    AADHAAR: Math.max(0, Math.floor(Number(counts.AADHAAR) || 0)),
    CREDIT_CARD: Math.max(0, Math.floor(Number(counts.CREDIT_CARD) || 0)),
  };
}

/**
 * Deterministic client-side compliance heuristic used when no Gemini API key is configured,
 * when the browser is offline, or if the remote API call fails.
 */
export function buildLocalComplianceAdvice(
  rawCounts: Record<PIIType, number>,
  mode: RedactionMode,
): ComplianceAdvice {
  const counts = sanitizeCounts(rawCounts);
  const totalEntities =
    counts.EMAIL +
    counts.PHONE +
    counts.IP_ADDRESS +
    counts.PAN +
    counts.AADHAAR +
    counts.CREDIT_CARD;

  const hasGovernmentId = counts.AADHAAR > 0 || counts.PAN > 0;
  const hasFinancialData = counts.CREDIT_CARD > 0;

  let riskRating: RiskRating = 'Low';
  if (totalEntities === 0) {
    riskRating = 'Low';
  } else if (
    (hasFinancialData && hasGovernmentId) ||
    counts.CREDIT_CARD >= 2 ||
    totalEntities >= 10
  ) {
    riskRating = 'Critical';
  } else if (hasFinancialData || hasGovernmentId || totalEntities >= 5) {
    riskRating = 'High';
  } else {
    riskRating = 'Medium';
  }

  if (totalEntities === 0) {
    return {
      riskRating: 'Low',
      summary:
        'No structured PII entities were detected in the scanned payload. Maintain preventive controls prior to downstream storage or LLM sharing.',
      recommendations: [
        'Keep pre-ingestion client-side scanning enabled to enforce GDPR Art. 5(1)(c) data minimization.',
        'Retain sanitization timestamps and zero-finding audit records to demonstrate DPDP Act 2023 accountability.',
        'Verify unstructured free-text fields (names, addresses) manually before external model prompts.',
      ],
      source: 'local-heuristic',
      frameworks: ['DPDP Act 2023', 'GDPR'],
    };
  }

  const recommendations: string[] = [];

  if (counts.AADHAAR > 0 || counts.PAN > 0) {
    recommendations.push(
      'Apply full masking or irreversible pseudonymization for Aadhaar/PAN identifiers to align with UIDAI masking rules and India DPDP Act 2023 security safeguards.',
    );
  }

  if (counts.CREDIT_CARD > 0) {
    recommendations.push(
      'Remove or tokenize payment card numbers before logging or analytics to stay within PCI-DSS scope minimization and GDPR Art. 32 technical controls.',
    );
  }

  if (mode === 'partial') {
    recommendations.push(
      'Prefer Full Mask or Consistent Pseudonymization over Partial Mask when exporting data outside trusted internal systems to prevent re-identification.',
    );
  } else if (mode === 'pseudonymize') {
    recommendations.push(
      'Store the generated pseudonym lookup map strictly in an access-controlled vault separated from sanitized outputs per GDPR Art. 4(5) & Art. 32.',
    );
  } else {
    recommendations.push(
      'Verify downstream consumers cannot recover original values and document purpose limitation under DPDP Act 2023 Section 6.',
    );
  }

  if (recommendations.length < 3) {
    recommendations.push(
      'Enforce retention limits and role-based access controls on any raw source logs containing contact or network identifiers (email, phone, IP).',
    );
  }

  return {
    riskRating,
    summary: `Detected ${totalEntities} PII entities prior to ${mode} redaction. Evaluated locally against India DPDP Act 2023 and GDPR risk thresholds.`,
    recommendations: recommendations.slice(0, 3),
    source: 'local-heuristic',
    frameworks: ['DPDP Act 2023', 'GDPR'],
  };
}

/**
 * Generates an India DPDP Act 2023 & GDPR compliance assessment using ONLY aggregate PII entity counts
 * and the selected redaction mode. Never accepts or transmits raw document text or PII values.
 *
 * @param counts - Numeric per-type entity counts from the local redaction engine.
 * @param mode - Active redaction mode ('full', 'partial', or 'pseudonymize').
 * @returns Compliance risk rating, summary, and 3 actionable recommendations.
 */
export async function getComplianceAdvice(
  counts: Record<PIIType, number>,
  mode: RedactionMode,
): Promise<ComplianceAdvice> {
  const safeCounts = sanitizeCounts(counts);
  const apiKey = (import.meta.env?.VITE_GEMINI_API_KEY ?? '').trim();

  const isOffline =
    typeof navigator !== 'undefined' && navigator.onLine === false;

  if (!apiKey || apiKey === PLACEHOLDER_API_KEY || isOffline) {
    return buildLocalComplianceAdvice(safeCounts, mode);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    // Only aggregate numeric counts and redaction mode are ever included in the prompt.
    const metadataPayload = JSON.stringify({
      redactionMode: mode,
      entityCounts: safeCounts,
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        'You are a privacy compliance advisor specializing in India DPDP Act 2023 and EU GDPR.',
        'Evaluate the following strictly aggregate, metadata-only PII detection counts (no raw text or PII values exist in this payload).',
        'Return a concise riskRating ("Low", "Medium", "High", or "Critical"), a one-sentence summary, and exactly 3 concise actionable compliance recommendations.',
        `Metadata: ${metadataPayload}`,
      ].join('\n'),
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskRating: {
              type: Type.STRING,
              enum: ['Low', 'Medium', 'High', 'Critical'],
            },
            summary: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['riskRating', 'summary', 'recommendations'],
        },
      },
    });

    const rawJson = response.text?.trim();
    if (!rawJson) {
      return buildLocalComplianceAdvice(safeCounts, mode);
    }

    const parsed = JSON.parse(rawJson) as {
      riskRating?: string;
      summary?: string;
      recommendations?: unknown;
    };

    const riskRating = VALID_RISK_RATINGS.includes(
      parsed.riskRating as RiskRating,
    )
      ? (parsed.riskRating as RiskRating)
      : buildLocalComplianceAdvice(safeCounts, mode).riskRating;

    const summary =
      typeof parsed.summary === 'string' && parsed.summary.trim().length > 0
        ? parsed.summary.trim()
        : buildLocalComplianceAdvice(safeCounts, mode).summary;

    const recommendations = Array.isArray(parsed.recommendations)
      ? parsed.recommendations
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim())
          .slice(0, 3)
      : [];

    if (recommendations.length < 3) {
      const fallback = buildLocalComplianceAdvice(safeCounts, mode);
      while (recommendations.length < 3) {
        const nextItem = fallback.recommendations[recommendations.length];
        if (!nextItem) break;
        recommendations.push(nextItem);
      }
    }

    return {
      riskRating,
      summary,
      recommendations,
      source: 'gemini',
      frameworks: ['DPDP Act 2023', 'GDPR'],
    };
  } catch {
    return buildLocalComplianceAdvice(safeCounts, mode);
  }
}
