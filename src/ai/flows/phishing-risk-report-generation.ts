'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a comprehensive phishing risk report.
 * It takes an email, SMS, or URL text as input and provides an assessment including risk level,
 * score, confidence, detailed explanation, highlighted suspicious elements, extracted URL analysis,
 * and attacker's goal.
 *
 * - generatePhishingRiskReport - The main function to call the Genkit flow.
 * - PhishingRiskReportGenerationInput - The input type for the flow.
 * - PhishingRiskReportGenerationOutput - The output type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

/**
 * Schema for a single analyzed URL.
 */
const ScanUrlSchema = z.object({
  originalUrl: z.string().describe('The original URL extracted from the input.'),
  finalUrl: z.string().describe('The final URL after following redirects.'),
  redirectCount: z.number().describe('The number of redirects encountered.'),
  lookalikeScore: z.number().min(0).max(100).describe('A score (0-100) indicating how similar the URL is to a legitimate domain.'),
  flags: z.array(z.string()).describe('A list of suspicious flags found in the URL (e.g., "shortener", "ip_url", "suspicious_params").'),
});

/**
 * Input schema for the phishing risk report generation flow.
 */
const PhishingRiskReportGenerationInputSchema = z.object({
  inputType: z.enum(['email', 'sms', 'url']).describe('The type of content being scanned: email, SMS, or URL.'),
  text: z.string().describe('The email content, SMS message, or URL to be scanned for phishing.'),
});
export type PhishingRiskReportGenerationInput = z.infer<typeof PhishingRiskReportGenerationInputSchema>;

const HighlightCategorySchema = z.enum(['Urgency', 'Threat', 'Credential Request', 'Payment Request', 'Other']);

/**
 * Output schema for the phishing risk report generation flow.
 */
const PhishingRiskReportGenerationOutputSchema = z.object({
  riskLevel: z.enum(['Low', 'Medium', 'High', 'Critical']).describe('The overall risk level of the input content.'),
  riskScore: z.number().min(0).max(100).describe('A numerical score (0-100) representing the phishing risk.'),
  confidence: z.number().min(0).max(100).describe('The model\u2019s confidence in its risk assessment (0-100%).'),
  explanation: z.string().describe('A detailed explanation of the phishing risk and the reasons for the assessment.'),
  highlightedSpans: z.array(
    z.object({
      text: z.string().describe('The suspicious snippet of text.'),
      reason: z.string().describe('The reason why this text snippet is considered suspicious.'),
      category: HighlightCategorySchema.describe('The category of the suspicious highlight (e.g., Urgency, Threat, Credential Request, Payment Request, Other).'),
      startIndex: z.number().describe('The starting index of the suspicious text in the original input.'),
      endIndex: z.number().describe('The ending index of the suspicious text in the original input.'),
    })
  ).describe('An array of objects identifying and explaining suspicious parts of the input text.'),
  extractedUrls: z.array(ScanUrlSchema).describe('A list of URLs extracted from the input, along with their analysis.'),
  attackerGoal: z.enum(['credentials', 'money', 'otp', 'app_install', 'unknown']).describe('The likely goal of the attacker if this is a phishing attempt.'),
});
export type PhishingRiskReportGenerationOutput = z.infer<typeof PhishingRiskReportGenerationOutputSchema>;

/**
 * Placeholder tool for analyzing a URL for phishing indicators.
 * In a real application, this would involve network requests, URL parsing, and external intelligence lookups.
 */
const analyzeUrlTool = ai.defineTool(
  {
    name: 'analyzeUrl',
    description: 'Analyzes a given URL for phishing indicators, including following redirects, computing lookalike scores, and detecting suspicious parameters.',
    inputSchema: z.object({
      url: z.string().describe('The URL to analyze.'),
    }),
    outputSchema: ScanUrlSchema,
  },
  async (input) => {
    // --- Placeholder Implementation ---
    // In a real application, this would involve:
    // 1. Making HTTP requests to follow redirects safely (with timeouts and referrer policies).
    // 2. Parsing the final URL to extract domain, path, and query parameters.
    // 3. Implementing logic to detect URL shorteners (e.g., bit.ly, tinyurl.com).
    // 4. Computing a lookalike score using character similarity algorithms (e.g., Levenshtein distance, homoglyph detection).
    // 5. Checking for suspicious query parameters (e.g., 'login', 'verify', 'reset', 'token', 'otp').
    // 6. Checking for IP addresses in the domain part of the URL.
    // For this example, we'll return mock data based on simple heuristics.

    const originalUrl = input.url;
    let finalUrl = originalUrl;
    let redirectCount = 0;
    const flags: string[] = [];
    let lookalikeScore = Math.floor(Math.random() * 50); // Default to a lower score

    // Simulate URL shortener detection
    if (/(bit\.ly|tinyurl\.com|ow\.ly|goo\.gl)/.test(originalUrl)) {
      flags.push('shortener');
      // Simulate expansion, for demo purposes, just change the final URL slightly
      finalUrl = originalUrl.replace(/(bit\.ly|tinyurl\.com|ow\.ly|goo\.gl).*?(\/?.*)/, 'https://example.com/expanded-url$2');
      redirectCount = 1;
    }

    // Simulate suspicious parameter detection
    if (/(login|verify|reset|token|otp|password)=/i.test(originalUrl)) {
      flags.push('suspicious_params');
      lookalikeScore += 20; // Increase risk for suspicious params
    }

    // Simulate IP address in URL detection
    if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(originalUrl.split('/')[2] || '')) {
      flags.push('ip_url');
      lookalikeScore += 30; // Significantly increase risk for IP URLs
    }

    // Basic lookalike score simulation (e.g., if contains known phishing terms or is very short)
    if (/(paypal|appleid|amazon|microsoft|google|bank)/i.test(originalUrl) && !originalUrl.includes('officialdomain')) {
      lookalikeScore += 25;
    }
    if (originalUrl.length < 20 && !flags.includes('shortener')) { // Very short non-shortened URLs can be suspicious
      lookalikeScore += 10;
    }

    lookalikeScore = Math.min(100, lookalikeScore); // Cap at 100

    return {
      originalUrl,
      finalUrl,
      redirectCount,
      lookalikeScore,
      flags,
    };
  }
);

/**
 * Defines the prompt for generating a phishing risk report.
 * It uses the analyzeUrl tool to get detailed information about any URLs found.
 */
const phishingRiskReportPrompt = ai.definePrompt({
  name: 'phishingRiskReportPrompt',
  input: { schema: PhishingRiskReportGenerationInputSchema },
  output: { schema: PhishingRiskReportGenerationOutputSchema },
  tools: [analyzeUrlTool],
  prompt: `You are PhishGuard AI, an expert in detecting and explaining phishing attempts.
Your goal is to analyze the provided {{{inputType}}} content and generate a comprehensive phishing risk report.

Input Type: {{{inputType}}}
Content to analyze: """{{{text}}}"""

Carefully analyze the content for common phishing indicators such as:
- Urgency or threats
- Requests for personal information (passwords, OTPs, financial details)
- Unsolicited messages or offers
- Generic greetings instead of personalized ones
- Grammatical errors or spelling mistakes
- Suspicious sender addresses (for email/sms)
- Discrepancies between link text and actual URLs
- Use of URL shorteners or IP addresses in URLs

Instructions:
1.  **Extract URLs**: Identify all URLs present in the content. For each URL, call the 'analyzeUrl' tool to get a detailed analysis. Include all analyzed URLs in the 'extractedUrls' array of the output.
2.  **Risk Assessment**: Based on all findings (textual and URL analysis), determine the 'riskLevel' (Low, Medium, High, Critical), 'riskScore' (0-100), and your 'confidence' in this assessment (0-100%).
3.  **Explanation**: Provide a clear, concise, and detailed 'explanation' for your assessment, pointing out specific reasons why the content is suspicious or safe.
4.  **Highlight Suspicious Elements**: Identify specific phrases or elements in the original 'text' that contribute to the risk. For each, provide the exact 'text' snippet, a 'reason' why it's suspicious, its 'startIndex' and 'endIndex' within the original 'text', and classify it into a 'category'. The possible categories are: 'Urgency', 'Threat', 'Credential Request', 'Payment Request', 'Other'.
5.  **Attacker Goal**: Classify the most likely 'attackerGoal' (e.g., 'credentials', 'money', 'otp', 'app_install', 'unknown').

Your response MUST be a JSON object conforming strictly to the PhishingRiskReportGenerationOutputSchema. Do not include any other text or formatting outside of the JSON.`,
});

/**
 * Defines the Genkit flow for generating a phishing risk report.
 * This flow uses the phishingRiskReportPrompt to analyze the input and produce a structured report.
 */
const phishingRiskReportGenerationFlow = ai.defineFlow(
  {
    name: 'phishingRiskReportGenerationFlow',
    inputSchema: PhishingRiskReportGenerationInputSchema,
    outputSchema: PhishingRiskReportGenerationOutputSchema,
  },
  async (input) => {
    const { output } = await phishingRiskReportPrompt(input);
    if (!output) {
      throw new Error('Failed to generate phishing risk report.');
    }
    return output;
  }
);

/**
 * Wrapper function to call the phishing risk report generation flow.
 * @param input The input for the phishing risk report generation.
 * @returns A promise that resolves to the phishing risk report output.
 */
export async function generatePhishingRiskReport(input: PhishingRiskReportGenerationInput): Promise<PhishingRiskReportGenerationOutput> {
  return phishingRiskReportGenerationFlow(input);
}
