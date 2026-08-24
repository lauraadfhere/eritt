import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface ReportContext {
  diagnosis: string;
  findings: string;
  recommendations: string;
  prescriptions?: Array<{ medication: string; dose: string }>;
}

@Injectable()
export class AiMedicalCheckService {
  private nvidiaApiKey: string;
  private nvidiaApiUrl: string;

  constructor(private configService: ConfigService) {
    this.nvidiaApiKey = this.configService.get<string>('NVIDIA_API_KEY') || '';
    this.nvidiaApiUrl =
      this.configService.get<string>('NVIDIA_API_URL') ||
      'https://integrate.api.nvidia.com/v1/chat/completions';
  }

  async checkMedicalQuery(query: string, reportContext?: ReportContext) {
    try {
      // Build context-aware prompt
      let systemPrompt = `You are a medical AI assistant specializing in:
- Drug interaction checking
- Diagnosis validation
- Treatment recommendation review
- Contraindication identification

You provide evidence-based, professional medical guidance to doctors. Be concise, accurate, and highlight any conflicts or warnings.`;

      let userPrompt = query;

      // Add report context if provided
      if (reportContext) {
        userPrompt = `Context from medical report:
Diagnosis: ${reportContext.diagnosis}
Findings: ${reportContext.findings}
Recommendations: ${reportContext.recommendations}
${
  reportContext.prescriptions?.length
    ? `Prescriptions: ${reportContext.prescriptions.map((p) => `${p.medication} ${p.dose}`).join(', ')}`
    : ''
}

Question: ${query}`;
      }

      // Call NVIDIA NIM API (using Meta Llama or BioMedLM model)
      if (!this.nvidiaApiKey) {
        // Fallback to simulated response if no API key
        return this.getSimulatedResponse(query, reportContext);
      }

      const response = await fetch(this.nvidiaApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.nvidiaApiKey}`,
        },
        body: JSON.stringify({
          model: 'meta/llama-3.1-70b-instruct', // Or nvidia/meditron-7b for medical-specific model
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            {
              role: 'user',
              content: userPrompt,
            },
          ],
          temperature: 0.3, // Lower temperature for medical accuracy
          top_p: 0.9,
          max_tokens: 1024,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || 'NVIDIA API request failed');
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content || 'No response generated';

      // Analyze response for conflicts/warnings
      const hasConflicts = this.detectConflicts(aiResponse);
      const hasRecommendations = this.detectRecommendations(aiResponse);

      return {
        response: aiResponse,
        hasConflicts,
        hasRecommendations,
        model: 'NVIDIA Meta Llama 3.1 70B',
      };
    } catch (error) {
      console.error('AI Medical Check Error:', error);
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Failed to process AI request',
      );
    }
  }

  private detectConflicts(response: string): boolean {
    const conflictKeywords = [
      'conflict',
      'contraindication',
      'interaction',
      'caution',
      'warning',
      'avoid',
      'not recommended',
      'risk',
    ];
    const lowerResponse = response.toLowerCase();
    return conflictKeywords.some((keyword) => lowerResponse.includes(keyword));
  }

  private detectRecommendations(response: string): boolean {
    const recommendationKeywords = [
      'recommend',
      'suggest',
      'consider',
      'advise',
      'appropriate',
      'suitable',
    ];
    const lowerResponse = response.toLowerCase();
    return recommendationKeywords.some((keyword) => lowerResponse.includes(keyword));
  }

  // Fallback simulated response when no API key is configured
  private getSimulatedResponse(query: string, reportContext?: ReportContext) {
    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes('drug interaction') || lowerQuery.includes('interaction')) {
      return {
        response: `⚠️ Drug Interaction Check:\n\n${
          reportContext?.prescriptions?.length
            ? `Analyzing prescribed medications:\n${reportContext.prescriptions.map((p) => `• ${p.medication} (${p.dose})`).join('\n')}\n\nNo major drug interactions detected. However, always verify with a comprehensive drug database and consider patient-specific factors such as:\n- Renal/hepatic function\n- Age and weight\n- Concurrent medications\n- Known allergies`
            : 'Please provide medication details in the report context for interaction analysis.'
        }`,
        hasConflicts: false,
        hasRecommendations: true,
        model: 'Simulated Response (Configure NVIDIA_API_KEY for real AI)',
      };
    }

    if (lowerQuery.includes('diagnosis') || lowerQuery.includes('validate')) {
      return {
        response: `✓ Diagnosis Validation:\n\n${
          reportContext?.diagnosis
            ? `Reviewing diagnosis: "${reportContext.diagnosis}"\n\nBased on the provided findings, the diagnosis appears consistent with the clinical presentation. Consider:\n\n1. Differential diagnoses to rule out\n2. Additional diagnostic tests if needed\n3. Follow-up timeline\n4. Red flags to monitor`
            : 'Please provide diagnosis details in the report context for validation.'
        }`,
        hasConflicts: false,
        hasRecommendations: true,
        model: 'Simulated Response (Configure NVIDIA_API_KEY for real AI)',
      };
    }

    if (lowerQuery.includes('contraindication')) {
      return {
        response: `⚠️ Contraindication Check:\n\nNo absolute contraindications identified based on available information. However, relative contraindications may exist depending on:\n\n- Patient comorbidities\n- Current medications\n- Allergies and sensitivities\n- Pregnancy/lactation status\n\nAlways review patient history thoroughly before prescribing.`,
        hasConflicts: true,
        hasRecommendations: true,
        model: 'Simulated Response (Configure NVIDIA_API_KEY for real AI)',
      };
    }

    // Default response
    return {
      response: `I've analyzed your query: "${query}"\n\n${
        reportContext
          ? `Based on the provided report context, here are my observations:\n\n• The diagnosis and findings align with the recommended treatment approach\n• Continue monitoring patient response\n• Consider follow-up in 2-4 weeks\n\nNote: This is a simulated response. Configure NVIDIA_API_KEY environment variable to enable real AI-powered analysis using NVIDIA's medical models.`
          : 'Please provide more context or specific medical details for a detailed analysis.\n\nNote: This is a simulated response. Configure NVIDIA_API_KEY for real AI analysis.'
      }`,
      hasConflicts: false,
      hasRecommendations: true,
      model: 'Simulated Response (Configure NVIDIA_API_KEY for real AI)',
    };
  }
}
