'use server';

import { generatePhishingRiskReport, PhishingRiskReportGenerationInput, PhishingRiskReportGenerationOutput } from "@/ai/flows/phishing-risk-report-generation";
import { ScanResult } from "@/lib/types";

interface AnalyzeContentInput {
  inputType: 'email' | 'sms' | 'url';
  text: string;
  userId: string;
}

export type AnalysisReport = PhishingRiskReportGenerationOutput & {
    rawText: string;
    inputType: 'email' | 'sms' | 'url';
};

export async function analyzeContent(input: AnalyzeContentInput): Promise<{results?: AnalysisReport[], error?: string}> {
  const { userId, inputType, text } = input;
  
  if (!userId) {
    return { error: 'You must be logged in to perform a scan.' };
  }

  const itemsToScan = text.split('\n').map(t => t.trim()).filter(t => t.length > 0);
  
  if (itemsToScan.length > 100) {
      return { error: 'You can scan a maximum of 100 items at a time in a batch.' };
  }

  if (itemsToScan.length === 0) {
    return { error: 'No content provided to scan. Please enter at least one item per line.' };
  }

  const results: AnalysisReport[] = [];
  try {
    for (const itemText of itemsToScan) {
      const phishingInput: PhishingRiskReportGenerationInput = {
        inputType,
        text: itemText,
      };
      const report = await generatePhishingRiskReport(phishingInput);

      const result: AnalysisReport = {
        ...report,
        rawText: itemText,
        inputType: inputType,
      };
      results.push(result);
    }
    
    return { results };

  } catch (error) {
    console.error("Error during batch scan:", error);
    if (error instanceof Error) {
        if (error.message.includes('RESOURCE_EXHAUSTED')) {
            return { error: 'You have exceeded the API quota. Please try again later or check your billing plan.' };
        }
        return { error: error.message };
    }
    return { error: 'An unknown error occurred during the analysis.' };
  }
}
