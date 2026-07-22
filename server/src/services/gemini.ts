import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const step1Schema = {
  type: Type.OBJECT,
  properties: {
    skills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of candidate's skills." },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          company: { type: Type.STRING },
          duration: { type: Type.STRING },
        },
        required: ["title", "company", "duration"],
      },
      description: "List of candidate's work experiences.",
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          degree: { type: Type.STRING },
          institution: { type: Type.STRING },
          year: { type: Type.STRING },
        },
        required: ["degree", "institution", "year"],
      },
      description: "List of candidate's educational background.",
    },
    extracted_keywords_and_skills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of key terms and skills identified in the documents." },
  },
  required: ["skills", "experience", "education", "extracted_keywords_and_skills"],
};

const step3Schema = {
  type: Type.OBJECT,
  properties: {
    writers_integrity_framework: {
      type: Type.OBJECT,
      properties: {
        timeline_metadata_status: { type: Type.STRING, enum: ["Present", "Missing"] },
        keystroke_dynamics_analysis: { type: Type.STRING, enum: ["Normal", "Anomalous - Too consistent"] },
        blockchain_verification: { type: Type.STRING, enum: ["Verified Human", "Not Found", "Hash Mismatch"] },
        timeline_inconsistencies: { type: Type.ARRAY, items: { type: Type.STRING } },
        keystroke_dynamics_deviations: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["timeline_metadata_status", "keystroke_dynamics_analysis", "blockchain_verification", "timeline_inconsistencies", "keystroke_dynamics_deviations"],
    },
  },
};

const step4Schema = {
  type: Type.OBJECT,
  properties: {
    structured_reasoning: {
      type: Type.OBJECT,
      properties: {
        positive_points: { type: Type.ARRAY, items: { type: Type.STRING } },
        information_gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["positive_points", "information_gaps"],
    },
    scores: {
      type: Type.OBJECT,
      properties: {
        technical_fit: { type: Type.NUMBER },
        cultural_alignment: { type: Type.NUMBER },
        authenticity_index: { type: Type.NUMBER },
        role_alignment_score: { type: Type.NUMBER },
      },
      required: ["technical_fit", "cultural_alignment", "authenticity_index", "role_alignment_score"],
    },
    candidate_highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
    cover_letter_analysis: {
      type: Type.OBJECT,
      properties: {
        alignment_with_resume: { type: Type.STRING, enum: ["Highly Aligned", "Partially Aligned", "Misaligned"] },
        alignment_summary: { type: Type.STRING },
        relevance_to_role: { type: Type.STRING, enum: ["Highly Relevant", "Relevant", "Generic"] },
        relevance_summary: { type: Type.STRING },
        persuasiveness_score: { type: Type.NUMBER },
      },
      required: ["alignment_with_resume", "alignment_summary", "relevance_to_role", "relevance_summary", "persuasiveness_score"],
    },
  },
  required: ["structured_reasoning", "scores", "candidate_highlights", "cover_letter_analysis"],
};

const step5Schema = {
  type: Type.OBJECT,
  properties: {
    Recommendation_Category: { type: Type.STRING, enum: ["Verified Human", "Review for Nuance", "High AI Probability"] },
    Key_Takeaway: { type: Type.STRING },
    Contributing_Factors: { type: Type.ARRAY, items: { type: Type.STRING } },
    Suggested_Recruiter_Actions: { type: Type.ARRAY, items: { type: Type.STRING } },
    Background_Check_Findings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          detail: { type: Type.STRING },
          status: { type: Type.STRING, enum: ["Verified", "Unverified", "Discrepancy"] },
        },
        required: ["detail", "status"],
      },
    },
    Ethical_Governance: {
      type: Type.OBJECT,
      properties: {
        bias_index_status: { type: Type.STRING },
        explainability: { type: Type.STRING },
      },
      required: ["bias_index_status", "explainability"],
    },
    Potential_and_Growth: {
      type: Type.OBJECT,
      properties: {
        key_strengths_for_growth: { type: Type.ARRAY, items: { type: Type.STRING } },
        potential_impact_statement: { type: Type.STRING },
        long_term_fit_assessment: { type: Type.STRING },
      },
      required: ["key_strengths_for_growth", "potential_impact_statement", "long_term_fit_assessment"],
    },
  },
  required: ["Recommendation_Category", "Key_Takeaway", "Contributing_Factors", "Suggested_Recruiter_Actions", "Background_Check_Findings", "Ethical_Governance", "Potential_and_Growth"],
};

async function runStep<T>(prompt: string, schema: object, useSearch = false): Promise<{ data: T; groundingChunks?: any[] }> {
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      ...(useSearch
        ? { tools: [{ googleSearch: {} }] }
        : { responseMimeType: "application/json", responseJsonSchema: schema }),
    },
  });

  const groundingChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks as any[]) || [];

  let jsonStr = (response.text ?? "").trim();
  if (useSearch) {
    const fenceRegex = /^```(?:json)?\s*\n?(.*?)\n?\s*```$/s;
    const match = jsonStr.match(fenceRegex);
    if (match?.[1]) jsonStr = match[1].trim();
  }

  try {
    const data = JSON.parse(jsonStr) as T;
    return { data, groundingChunks };
  } catch {
    throw new Error("Analysis step failed due to invalid format. Please try again.");
  }
}

export interface AnalysisResult {
  step: { step: number; title: string; data: any };
  groundingChunks?: any[];
}

export async function runFullAnalysis(
  job: string,
  candidateDocuments: string
): Promise<{ steps: AnalysisResult[]; groundingChunks: any[] }> {
  const allSteps: AnalysisResult[] = [];
  const allGroundingChunks: any[] = [];

  // Step 1
  const step1Prompt = `Parse the following resume and cover letter into a structured JSON format. Also, extract a list of the most relevant keywords and skills from the documents.\n\nDocuments:\n${candidateDocuments}`;
  const { data: step1Data } = await runStep<any>(step1Prompt, step1Schema);
  allSteps.push({ step: { step: 1, title: "Data Extraction", data: step1Data } });

  // Step 2
  const step2Prompt = `Based on the structured resume data provided, generate relevant Google Search queries to verify the candidate's history. Also, perform a stylometric analysis on the original documents to assess AI generation probability and identify any potential red flags.
  **Structured Resume:**
  ${JSON.stringify(step1Data, null, 2)}
  **Original Documents:**
  ${candidateDocuments}
  Return ONLY a single valid JSON object with keys "background_check_queries" (a string array) and "stylometric_analysis" (an object with "ai_probability_score", "metrics", and "stylometric_red_flags" as a string array). Do not add any commentary.`;
  const { data: step2Data, groundingChunks: gc2 } = await runStep<any>(step2Prompt, {}, true);
  allSteps.push({ step: { step: 2, title: "Background Check & Stylometrics", data: step2Data }, groundingChunks: gc2 });
  if (gc2) allGroundingChunks.push(...gc2);

  // Step 3
  const step3Prompt = `Simulate a process-based authenticity verification using a "Writer's Integrity Framework". Generate plausible results for timeline metadata, keystroke dynamics, and blockchain verification. Also provide a brief explanation for any timeline inconsistencies or keystroke deviations, or state that none were found.`;
  const { data: step3Data } = await runStep<any>(step3Prompt, step3Schema);
  allSteps.push({ step: { step: 3, title: "Process Validation", data: step3Data } });

  // Step 4
  const step4Prompt = `Synthesize all findings to generate holistic scores and deep insights. Analyze the provided resume AND cover letter against the job description.
  1.  **Reasoning**: Use Chain-of-Thought to identify positive points and information gaps based on all documents.
  2.  **Scoring**: Generate scores for technical fit, cultural alignment, an overall authenticity index, and a new 'role_alignment_score' based on how well the candidate's skills and experience match the job description.
  3.  **Highlights**: Extract 2-3 non-obvious strengths or impressive achievements not just listed as skills.
  4.  **Cover Letter Analysis**: Perform a deep analysis of the cover letter.

  **Job Description:** ${job}
  **Candidate Documents (Resume & Cover Letter):**
  ${candidateDocuments}
  ---
  **Step 1 Data:** ${JSON.stringify(step1Data)}
  **Step 2 Data:** ${JSON.stringify(step2Data)}
  **Step 3 Data:** ${JSON.stringify(step3Data)}`;
  const { data: step4Data } = await runStep<any>(step4Prompt, step4Schema);
  allSteps.push({ step: { step: 4, title: "Holistic Scoring", data: step4Data } });

  // Step 5
  const step5Prompt = `Based on the complete analysis, generate a final recommendation.
  The calculated Authenticity Index is ${step4Data.scores.authenticity_index}.
  **Full Analysis Data:**
  ${JSON.stringify({ step1Data, step2Data, step3Data, step4Data }, null, 2)}`;
  const { data: step5Data } = await runStep<any>(step5Prompt, step5Schema);
  allSteps.push({ step: { step: 5, title: "Final Recommendation", data: step5Data } });

  return { steps: allSteps, groundingChunks: allGroundingChunks };
}
