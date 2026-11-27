/**
 * Realistic noisy sample datasets for testing compliance and zero-false-positive validation.
 */

export interface SampleDataset {
  id: string;
  label: string;
  description: string;
  content: string;
}

export const SAMPLE_DATASETS: readonly SampleDataset[] = [
  {
    id: 'support-ticket',
    label: 'Support Ticket',
    description:
      'Recurring customer email, Indian mobile, valid Luhn Visa card, and a non-Luhn 16-digit Order Reference ID.',
    content: `[Ticket #INC-4092] Priority: High
Customer: Ananya Verma (ananya.verma@fintech-user.in)
Callback Number: +91 98201 44512
Order Reference ID: 9876543210123456 (non-Luhn reference - should NOT be flagged)

Issue Summary:
Customer attempted payment with Visa ending in 0366 (4532 0151 1283 0366) at 14:22 IST, but the gateway timed out before capturing settlement.
Follow-up confirmation must be sent back to ananya.verma@fintech-user.in once reversed.`,
  },
  {
    id: 'clinical-note',
    label: 'Clinical Note',
    description:
      'Patient intake note containing Aadhaar, phone, recurring emails, and clinical identifiers.',
    content: `OUTPATIENT CONSULTATION RECORD — DEPT. OF GENERAL MEDICINE
Patient Name: Rajeshwar Kulkarni
Aadhaar KYC ID: 4582 9103 7741
Contact Phone: +91-98112-33490
Patient Portal Email: r.kulkarni78@healthmail.in
Attending Physician: dr.kapoor@apollo-care.org

Assessment & Plan:
Vitals stable (BP 122/78 mmHg, HR 72 bpm). Prescribed routine lipid profile.
Verified Aadhaar 4582 9103 7741 on discharge summary; digital lab report queued for r.kulkarni78@healthmail.in.`,
  },
  {
    id: 'resume',
    label: 'Resume',
    description:
      'Applicant profile with email, phone, Indian PAN, and submission IP address.',
    content: `ROHAN MEHTA — Senior Platform Engineer
Email: rohan.mehta.dev@gmail.com | Mobile: +91 99001 77823
Tax / KYC Identifier (PAN): BNZPM2501F
Portal Submission Origin IP: 103.21.124.88

Experience:
- Built distributed payment reconciliation services handling ISO-8583 settlement feeds.
- Led zero-trust secret rotation and SOC2 Type II audit readiness across Kubernetes clusters.`,
  },
  {
    id: 'server-logs',
    label: 'Server Logs',
    description:
      'Production logs with IPv4, IPv6, emails, leaked card payload, and invalid IP 999.999.1.1.',
    content: `2026-11-27T09:14:02Z INFO  auth-gateway src_ip=192.168.14.22 user=devops.alert@kavach.internal status=200
2026-11-27T09:14:19Z WARN  edge-proxy client_v6=2001:0db8:85a3:0000:0000:8a2e:0370:7334 peer=10.24.0.81
2026-11-27T09:15:01Z ERROR parser malformed_header="X-Forwarded-For: 999.999.1.1" (invalid IP ignored)
2026-11-27T09:15:44Z ALERT dlp-scanner actor=siddharth.rao@enterprise.co raw_payload="card=5425-2334-3010-9903"`,
  },
] as const;
