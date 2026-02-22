'use server';

import { generatePhishingRiskReport, PhishingRiskReportGenerationInput } from "@/ai/flows/phishing-risk-report-generation";
import { firestore } from "@/firebase/server";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ScanResult } from "@/lib/types";

interface AnalyzeContentInput {
  inputType: 'email' | 'sms' | 'url';
  text: string;
  userId: string;
}

export async function analyzeContent(input: AnalyzeContentInput): Promise<{results?: ScanResult[], error?: string}> {
  const { userId, inputType, text } = input;
  
  if (!userId) {
    return { error: 'You must be logged in to perform a scan.' };
  }

  const itemsToScan = text.split('\n').map(t => t.trim()).filter(t => t.length > 0);

  if (itemsToScan.length === 0) {
    return { error: 'No content provided to scan. Please enter at least one item per line.' };
  }

  const results: ScanResult[] = [];
  try {
    for (const itemText of itemsToScan) {
      const phishingInput: PhishingRiskReportGenerationInput = {
        inputType,
        text: itemText,
      };
      const report = await generatePhishingRiskReport(phishingInput);

      // Save to Firestore
      const scanDocRef = await addDoc(collection(firestore, "users", userId, "scans"), {
        userId: userId,
        inputType: inputType,
        rawText: itemText,
        createdAt: serverTimestamp(),
        ...report,
      });
      
      const result: ScanResult = {
        ...report,
        id: scanDocRef.id,
        userId: userId,
        createdAt: new Date().toISOString(),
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
