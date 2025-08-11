
export interface AnalysisStep {
  step: number;
  title: string;
  data: any;
}

export type RecommendationCategory = "Verified Human" | "Review for Nuance" | "High AI Probability";

export interface BackgroundCheckFinding {
  detail: string;
  status: "Verified" | "Unverified" | "Discrepancy";
  source_url?: string;
}

export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}

export interface StructuredReasoning {
  positive_points: string[];
  information_gaps: string[];
}

export interface CoverLetterAnalysis {
    alignment_with_resume: "Highly Aligned" | "Partially Aligned" | "Misaligned";
    alignment_summary: string;
    relevance_to_role: "Highly Relevant" | "Relevant" | "Generic";
    relevance_summary: string;
    persuasiveness_score: number; // A score from 0 to 1
}

export interface HolisticScoringData {
    structured_reasoning: StructuredReasoning;
    scores: {
        technical_fit: number;
        cultural_alignment: number;
        authenticity_index: number;
        role_alignment_score: number;
    };
    candidate_highlights: string[];
    cover_letter_analysis: CoverLetterAnalysis;
}

export interface PotentialAndGrowth {
    key_strengths_for_growth: string[];
    potential_impact_statement: string;
    long_term_fit_assessment: string;
}

export interface FinalRecommendationData {
  Recommendation_Category: RecommendationCategory;
  Key_Takeaway: string;
  Contributing_Factors: string[];
  Suggested_Recruiter_Actions: string[];
  Background_Check_Findings: BackgroundCheckFinding[];
  Ethical_Governance: {
    bias_index_status: string;
    explainability: string;
  };
  Potential_and_Growth: PotentialAndGrowth;
}

// Specific types for each step's data
export interface DataExtractionData {
    skills: string[];
    experience: { title: string; company: string; duration: string; }[];
    education: { degree: string; institution: string; year: string; }[];
    extracted_keywords_and_skills: string[];
}

export interface StylometricAnalysis {
    ai_probability_score: string;
    metrics: { lexical_diversity: string; syntactic_complexity: string };
    stylometric_red_flags: string[];
}

export interface BackgroundCheckData {
    background_check_queries: string[];
    stylometric_analysis: StylometricAnalysis;
}

export interface ProcessValidationData {
    writers_integrity_framework: {
        timeline_metadata_status: "Present" | "Missing";
        keystroke_dynamics_analysis: "Normal" | "Anomalous - Too consistent";
        blockchain_verification: "Verified Human" | "Not Found" | "Hash Mismatch";
        timeline_inconsistencies: string[];
        keystroke_dynamics_deviations: string[];
    };
}


declare global {
  const pdfjsLib: any;
  const mammoth: any;
}