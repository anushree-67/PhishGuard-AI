import type { PhishingRiskReportGenerationOutput } from "@/ai/flows/phishing-risk-report-generation";

export type ScanResult = PhishingRiskReportGenerationOutput & {
  id: string;
  userId: string;
  createdAt: string;
  rawText: string;
  inputType: 'email' | 'sms' | 'url';
};
