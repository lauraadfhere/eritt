import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';

export interface AiPreScreenResult {
  summary: string;
  suggestedSpecialty: string;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';
  extractedSymptoms: string[];
  redFlags: string[];
  suggestedQuestionsForPatient: string[];
  disclaimer: string;
  processedAt: string;
}

export interface AiCaseSummaryResult {
  caseSummary: string;
  keyFindings: string[];
  suggestedDifferentials: string[];
  missingInformation: string[];
  disclaimer: string;
}

export interface AiReportDraftResult {
  diagnosisDraft: string;
  findingsDraft: string;
  recommendationsDraft: string;
  followUpDraft: string;
  disclaimer: string;
}

@Injectable()
export class AiClinicalService {
  private readonly logger = new Logger(AiClinicalService.name);
  private readonly client: OpenAI | null;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.client = new OpenAI({ apiKey });
    } else {
      this.logger.warn(
        'OPENAI_API_KEY is not set — AI features will return structured rule-based fallbacks.',
      );
      this.client = null;
    }
  }

  /**
   * Performs the initial clinical intake pre-screen when a patient submits a case.
   * Extracts symptoms, flags urgency, suggests the correct specialty, and generates
   * clarifying questions for the patient. Output is stored on the ConsultationRequest
   * and surfaced in the doctor portal as a structured case brief.
   */
  async preScreenCase(input: {
    reason: string;
    descriptionHtml?: string;
    specialization: string;
    patientAge?: number;
    patientGender?: string;
  }): Promise<AiPreScreenResult> {
    const fallback = this.buildFallbackPreScreen(input);
    if (!this.client) return fallback;

    try {
      const prompt = `You are a clinical intake assistant for a telemedicine platform. 
Your role is to organize and summarize patient-submitted medical information for a verified physician.
You are NOT a doctor and must NOT diagnose or prescribe.

Patient submission:
- Chief complaint: ${input.reason}
- Patient description: ${input.descriptionHtml ? this.stripHtml(input.descriptionHtml) : 'Not provided'}
- Requested specialty: ${input.specialization}
${input.patientAge ? `- Patient age: ${input.patientAge}` : ''}
${input.patientGender ? `- Patient gender: ${input.patientGender}` : ''}

Return a JSON object with exactly these fields:
{
  "summary": "2-3 sentence clinical summary for the reviewing physician",
  "suggestedSpecialty": "The most appropriate medical specialty based on the presentation",
  "urgency": "LOW | MEDIUM | HIGH | EMERGENCY",
  "extractedSymptoms": ["list", "of", "identified", "symptoms"],
  "redFlags": ["any concerning symptoms that warrant attention"],
  "suggestedQuestionsForPatient": ["up to 5 clarifying questions the doctor may want answered"],
  "disclaimer": "This AI summary is for physician assistance only and does not constitute a clinical assessment."
}

Urgency guide:
- EMERGENCY: Symptoms suggesting stroke, MI, severe respiratory distress, or immediate life threat
- HIGH: Rapid deterioration, severe pain, high fever, significant functional impairment
- MEDIUM: Persistent or worsening symptoms not immediately life-threatening
- LOW: Mild, stable, or improving symptoms

Return only the JSON object, no other text.`;

      const response = await this.client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.2,
        max_tokens: 800,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) return fallback;

      const parsed = JSON.parse(content);
      return {
        ...parsed,
        processedAt: new Date().toISOString(),
      };
    } catch (err) {
      this.logger.error('AI pre-screen failed', err);
      return fallback;
    }
  }

  /**
   * Generates a structured case summary for the doctor portal, combining patient
   * description, AI pre-screen, and uploaded file metadata into a brief.
   */
  async generateDoctorCaseSummary(input: {
    preScreen: AiPreScreenResult | null;
    reason: string;
    descriptionHtml?: string;
    fileCount: number;
    specialization: string;
  }): Promise<AiCaseSummaryResult> {
    const fallback: AiCaseSummaryResult = {
      caseSummary: input.reason,
      keyFindings: input.preScreen?.extractedSymptoms ?? [],
      suggestedDifferentials: [],
      missingInformation: input.preScreen?.suggestedQuestionsForPatient ?? [],
      disclaimer:
        'This AI summary is for physician reference only. Clinical judgment rests with the reviewing physician.',
    };

    if (!this.client) return fallback;

    try {
      const prompt = `You are a clinical documentation assistant helping a telemedicine physician review a case.

Case information:
- Chief complaint: ${input.reason}
- Specialty: ${input.specialization}
- Patient description: ${input.descriptionHtml ? this.stripHtml(input.descriptionHtml) : 'Not provided'}
- Uploaded files: ${input.fileCount}
- AI intake summary: ${input.preScreen ? JSON.stringify(input.preScreen) : 'Not available'}

Return a JSON object with exactly these fields:
{
  "caseSummary": "A concise 3-4 sentence clinical summary for the reviewing physician",
  "keyFindings": ["key clinical points from the patient's submission"],
  "suggestedDifferentials": ["possible differential diagnoses to consider, clearly labeled as suggestions only"],
  "missingInformation": ["information that would help the physician review this case"],
  "disclaimer": "This AI-generated summary is for physician reference only. All clinical decisions remain with the reviewing physician."
}

Return only the JSON object.`;

      const response = await this.client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.2,
        max_tokens: 700,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) return fallback;
      return JSON.parse(content);
    } catch (err) {
      this.logger.error('AI case summary failed', err);
      return fallback;
    }
  }

  /**
   * Assists the doctor in drafting a report. The doctor reviews, edits, and approves
   * before submission. The AI never submits a report directly.
   */
  async draftReportAssistance(input: {
    caseSummary: string;
    doctorNotes: string;
    specialization: string;
  }): Promise<AiReportDraftResult> {
    const fallback: AiReportDraftResult = {
      diagnosisDraft: '',
      findingsDraft: '',
      recommendationsDraft: '',
      followUpDraft: '',
      disclaimer:
        'AI-assisted draft. The physician must review, edit, and approve all content before submission.',
    };

    if (!this.client) return fallback;

    try {
      const prompt = `You are a medical documentation assistant helping a physician draft a telemedicine report.
The physician will review, edit, and approve everything before it reaches the patient.

Specialization: ${input.specialization}
Case summary: ${input.caseSummary}
Physician notes: ${input.doctorNotes}

Return a JSON object:
{
  "diagnosisDraft": "Draft diagnosis/impression statement for the physician to review",
  "findingsDraft": "Draft clinical findings based on the case",
  "recommendationsDraft": "Draft recommendations for the physician to review",
  "followUpDraft": "Suggested follow-up plan",
  "disclaimer": "AI-assisted draft. The physician must review, edit, and approve all content before submission."
}

Write in professional medical language appropriate for a physician's report.
Return only the JSON object.`;

      const response = await this.client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.3,
        max_tokens: 900,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) return fallback;
      return JSON.parse(content);
    } catch (err) {
      this.logger.error('AI report draft failed', err);
      return fallback;
    }
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 2000);
  }

  private buildFallbackPreScreen(input: {
    reason: string;
    specialization: string;
  }): AiPreScreenResult {
    const lower = (input.reason || '').toLowerCase();
    const urgency = /severe|emergency|chest pain|difficulty breathing|unconscious|stroke/i.test(lower)
      ? ('EMERGENCY' as const)
      : /moderate|persistent|worsening|high fever/i.test(lower)
        ? ('HIGH' as const)
        : ('MEDIUM' as const);

    return {
      summary: `Patient presents with: ${input.reason}. Requested specialty: ${input.specialization}.`,
      suggestedSpecialty: input.specialization,
      urgency,
      extractedSymptoms: [],
      redFlags: urgency === 'EMERGENCY' ? ['Potentially urgent — requires immediate physician review'] : [],
      suggestedQuestionsForPatient: [
        'When did these symptoms first appear?',
        'Are the symptoms constant or intermittent?',
        'Have you taken any medications for this condition?',
        'Do you have any relevant past medical history?',
      ],
      disclaimer:
        'This intake summary is for physician reference only and does not constitute a clinical assessment.',
      processedAt: new Date().toISOString(),
    };
  }
}
