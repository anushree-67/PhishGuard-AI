'use server';

import { generatePhishingRiskReport } from "@/ai/flows/phishing-risk-report-generation";
import { auth, firestore } from "@/firebase/server";
import { PhishingRiskReportGenerationInput } from "@/ai/flows/phishing-risk-report-generation";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ScanResult } from "@/lib/types";

export async function analyzeContent(input: PhishingRiskReportGenerationInput): Promise<{result?: ScanResult, error?: string}> {
  const user = auth.currentUser;
  
  if (!user) {
    return { error: 'You must be logged in to perform a scan.' };
  }

  try {
    const report = await generatePhishingRiskReport(input);

    // Save to Firestore
    const scanDocRef = await addDoc(collection(firestore, "users", user.uid, "scans"), {
      userId: user.uid,
      inputType: input.inputType,
      rawText: input.text,
      createdAt: serverTimestamp(),
      ...report,
    });
    
    const result: ScanResult = {
      ...report,
      id: scanDocRef.id,
      userId: user.uid,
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
