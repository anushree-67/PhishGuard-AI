'use server';

import { generatePhishingRiskReport, PhishingRiskReportGenerationInput } from "@/ai/flows/phishing-risk-report-generation";
import { firestore } from "@/firebase/server";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ScanResult } from "@/lib/types";

interface AnalyzeContentInput extends PhishingRiskReportGenerationInput {
  userId: string;
}

export async function analyzeContent(input: AnalyzeContentInput): Promise<{result?: ScanResult, error?: string}> {
  const { userId, ...phishingInput } = input;
  
  if (!userId) {
    return { error: 'You must be logged in to perform a scan.' };
  }

  try {
    const report = await generatePhishingRiskReport(phishingInput);

    // Save to Firestore
    const scanDocRef = await addDoc(collection(firestore, "users", userId, "scans"), {
      userId: userId,
      inputType: input.inputType,
      rawText: input.text,
      createdAt: serverTimestamp(),
      ...report,
    });
    
    const result: ScanResult = {
      ...report,
      id: scanDocRef.id,
      userId: userId,
      createdAt: new Date().toISOString(),
      rawText: input.text,
      inputType: input.inputType,
    };
    
    return { result };

  } catch (error) {
    console.error("Error during scan:", error);
    if (error instanceof Error) {
        return { error: error.message };
    }
    return { error: 'An unknown error occurred during the analysis.' };
  }
}
