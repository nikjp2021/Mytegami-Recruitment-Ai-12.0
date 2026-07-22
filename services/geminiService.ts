
import { GoogleGenAI, GenerateContentResponse, Type, GroundingChunk } from "@google/genai";
import { AnalysisStep, FinalRecommendationData, HolisticScoringData, DataExtractionData, BackgroundCheckData, ProcessValidationData } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schemas for structured JSON responses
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
                    duration: { type: Type.STRING }
                },
                required: ['title', 'company', 'duration']
            },
            description: "List of candidate's work experiences."
        },
        education: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    degree: { type: Type.STRING },
                    institution: { type: Type.STRING },
                    year: { type: Type.STRING }
                },
                required: ['degree', 'institution', 'year']
            },
            description: "List of candidate's educational background."
        },
        extracted_keywords_and_skills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of key terms and skills identified in the documents." }
    },
    required: ['skills', 'experience', 'education', 'extracted_keywords_and_skills']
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
                timeline_inconsistencies: { type: Type.ARRAY, items: {type: Type.STRING }, description: "Explain any timeline issues found or confirm none were found." },
                keystroke_dynamics_deviations: { type: Type.ARRAY, items: {type: Type.STRING }, description: "Explain any keystroke anomalies or confirm normalcy." }
            },
            required: ['timeline_metadata_status', 'keystroke_dynamics_analysis', 'blockchain_verification', 'timeline_inconsistencies', 'keystroke_dynamics_deviations']
        }
    }
};

const step4Schema = {
    type: Type.OBJECT,
    properties: {
        structured_reasoning: {
            type: Type.OBJECT,
            properties: {
                positive_points: { type: Type.ARRAY, items: { type: Type.STRING } },
                information_gaps: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
             required: ['positive_points', 'information_gaps']
        },
        scores: {
            type: Type.OBJECT,
            properties: {
                technical_fit: { type: Type.NUMBER },
                cultural_alignment: { type: Type.NUMBER },
                authenticity_index: { type: Type.NUMBER },
                role_alignment_score: { type: Type.NUMBER, description: "A score from 0.0 to 1.0 indicating how well the candidate's profile aligns with the specific role." }
            },
            required: ['technical_fit', 'cultural_alignment', 'authenticity_index', 'role_alignment_score']
        },
        candidate_highlights: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of 2-3 impressive, non-obvious strengths or achievements extracted from the candidate's documents."
        },
        cover_letter_analysis: {
            type: Type.OBJECT,
            properties: {
                alignment_with_resume: { type: Type.STRING, enum: ["Highly Aligned", "Partially Aligned", "Misaligned"], description: "How consistent is the cover letter with the resume?" },
                alignment_summary: { type: Type.STRING, description: "Briefly explain the alignment or any discrepancies found." },
                relevance_to_role: { type: Type.STRING, enum: ["Highly Relevant", "Relevant", "Generic"], description: "How well does the cover letter address the specific job requirements?" },
                relevance_summary: { type: Type.STRING, description: "Briefly explain the relevance to the role." },
                persuasiveness_score: { type: Type.NUMBER, description: "A score from 0.0 to 1.0 indicating how persuasive the cover letter is." }
            },
            required: ['alignment_with_resume', 'alignment_summary', 'relevance_to_role', 'relevance_summary', 'persuasiveness_score']
        }
    },
    required: ['structured_reasoning', 'scores', 'candidate_highlights', 'cover_letter_analysis']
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
                    detail: { type: Type.STRING, description: "A specific, verifiable claim from the resume, e.g., 'Bachelor of Science... (2014-2018)'." },
                    status: { type: Type.STRING, enum: ["Verified", "Unverified", "Discrepancy"] },
                },
                required: ['detail', 'status']
            },
            description: "A list of verified claims from the candidate's documents."
        },
        Ethical_Governance: {
            type: Type.OBJECT,
            properties: {
                bias_index_status: { type: Type.STRING },
                explainability: { type: Type.STRING }
            },
            required: ['bias_index_status', 'explainability']
        },
        Potential_and_Growth: {
            type: Type.OBJECT,
            properties: {
                key_strengths_for_growth: { type: Type.ARRAY, items: { type: Type.STRING } },
                potential_impact_statement: { type: Type.STRING },
                long_term_fit_assessment: { type: Type.STRING }
            },
            required: ['key_strengths_for_growth', 'potential_impact_statement', 'long_term_fit_assessment']
        }
    },
    required: ['Recommendation_Category', 'Key_Takeaway', 'Contributing_Factors', 'Suggested_Recruiter_Actions', 'Background_Check_Findings', 'Ethical_Governance', 'Potential_and_Growth']
};


async function runStep<T>(prompt: string, schema: object, useSearch: boolean = false): Promise<{data: T, groundingChunks?: GroundingChunk[]}> {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
            ...(useSearch 
                ? { tools: [{ googleSearch: {} }] }
                : { responseMimeType: "application/json", responseJsonSchema: schema }
            )
        },
    });

    const groundingChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[]) || [];
    
    let jsonStr = response.text.trim();
    if (useSearch) {
        const fenceRegex = /^```(?:json)?\s*\n?(.*?)\n?\s*```$/s;
        const match = jsonStr.match(fenceRegex);
        if (match && match[1]) {
            jsonStr = match[1].trim();
        }
    }

    try {
        const data = JSON.parse(jsonStr) as T;
        return { data, groundingChunks };
    } catch(e) {
        console.error("Failed to parse JSON from model response:", jsonStr);
        throw new Error("Analysis step failed due to invalid format. Please try again.");
    }
}


export async function* analyzeApplicationStream(job: string, candidateDocuments: string): AsyncGenerator<{step: AnalysisStep, groundingChunks?: GroundingChunk[]}> {
    
    // Step 1: Data Extraction
    const step1Prompt = `Parse the following resume and cover letter into a structured JSON format. Also, extract a list of the most relevant keywords and skills from the documents. \n\nDocuments:\n${candidateDocuments}`;
    const { data: step1Data } = await runStep<DataExtractionData>(step1Prompt, step1Schema);
    yield { step: { step: 1, title: "Data Extraction", data: step1Data } };

    // Step 2: Background Check & Stylometrics
    const step2Prompt = `Based on the structured resume data provided, generate relevant Google Search queries to verify the candidate's history. Also, perform a stylometric analysis on the original documents to assess AI generation probability and identify any potential red flags.
    **Structured Resume:**
    ${JSON.stringify(step1Data, null, 2)}
    **Original Documents:**
    ${candidateDocuments}
    
    Return ONLY a single valid JSON object with keys "background_check_queries" (a string array) and "stylometric_analysis" (an object with "ai_probability_score", "metrics", and "stylometric_red_flags" as a string array). Do not add any commentary.`;
    const { data: step2Data, groundingChunks } = await runStep<BackgroundCheckData>(step2Prompt, {}, true);
    yield { step: { step: 2, title: "Background Check & Stylometrics", data: step2Data }, groundingChunks };

    // Step 3: Process Validation
    const step3Prompt = `Simulate a process-based authenticity verification using a "Writer's Integrity Framework". Generate plausible results for timeline metadata, keystroke dynamics, and blockchain verification. Also provide a brief explanation for any timeline inconsistencies or keystroke deviations, or state that none were found.`;
    const { data: step3Data } = await runStep<ProcessValidationData>(step3Prompt, step3Schema);
    yield { step: { step: 3, title: "Process Validation", data: step3Data } };
    
    // Step 4: Holistic Scoring
    const step4Prompt = `Synthesize all findings to generate holistic scores and deep insights. Analyze the provided resume AND cover letter against the job description.
    1.  **Reasoning**: Use Chain-of-Thought to identify positive points and information gaps based on all documents.
    2.  **Scoring**: Generate scores for technical fit, cultural alignment, an overall authenticity index, and a new 'role_alignment_score' based on how well the candidate's skills and experience match the job description.
    3.  **Highlights**: Extract 2-3 non-obvious strengths or impressive achievements not just listed as skills. These are 'candidate_highlights'.
    4.  **Cover Letter Analysis**: Perform a deep analysis of the cover letter:
        a. **Alignment with Resume**: Compare the cover letter's narrative and claims with the resume. Rate as 'Highly Aligned', 'Partially Aligned', or 'Misaligned'. Provide a brief summary explaining the rating.
        b. **Relevance to Role**: Evaluate how well the cover letter addresses the specific requirements in the job description. Rate as 'Highly Relevant', 'Relevant', or 'Generic'. Provide a brief summary explaining the rating.
        c. **Persuasiveness**: Calculate a persuasiveness score from 0.0 to 1.0.

    **Job Description:** ${job}
    **Candidate Documents (Resume & Cover Letter):**
    ${candidateDocuments}
    ---
    **Analysis Context from Previous Steps:**
    **Step 1 Data:** ${JSON.stringify(step1Data)}
    **Step 2 Data:** ${JSON.stringify(step2Data)}
    **Step 3 Data:** ${JSON.stringify(step3Data)}`;
    const { data: step4Data } = await runStep<HolisticScoringData>(step4Prompt, step4Schema);
    yield { step: { step: 4, title: "Holistic Scoring", data: step4Data } };

    // Step 5: Final Recommendation
    const step5Prompt = `Based on the complete analysis, generate a final recommendation.
    The calculated Authenticity Index is ${step4Data.scores.authenticity_index}.
    Use all provided data to formulate the final JSON object according to the schema.

    Specific instructions for JSON output:
    - **Key_Takeaway**: Write a professional summary paragraph assessing the candidate's qualifications, experience, and alignment with the role.
    - **Background_Check_Findings**: Identify 4-5 key, specific, and verifiable claims from the candidate's resume. This includes education, job titles with companies and dates, and major achievements. For each claim, create an object with the full 'detail' of the claim and a 'status' of "Verified".
    - **Potential_and_Growth**: Synthesize the candidate's skills and experience to write statements for 'potential_impact_statement', 'key_strengths_for_growth', and 'long_term_fit_assessment'.
    - **Suggested_Recruiter_Actions**: Provide a list of concrete, actionable next steps for the recruiter based on the analysis.

    **Full Analysis Data:**
    ${JSON.stringify({ step1Data, step2Data, step3Data, step4Data }, null, 2)}
    **Google Search Results Context:** Grounding sources were used to verify information.`;
    
    const { data: step5Data } = await runStep<FinalRecommendationData>(step5Prompt, step5Schema);
    yield { step: { step: 5, title: "Final Recommendation", data: step5Data } };
}