
import React, { useState, useEffect } from 'react';
import { AnalysisStep, FinalRecommendationData, GroundingChunk, HolisticScoringData, RecommendationCategory, DataExtractionData, BackgroundCheckData, ProcessValidationData, BackgroundCheckFinding } from '../types';
import CodeBlock from './CodeBlock';
import { 
    AlertTriangleIcon, 
    SearchIcon, 
    BrainCircuitIcon, 
    ChevronDownIcon, 
    LightbulbIcon,
    ShieldCheckIcon,
    ShieldAlertIcon,
    CheckCircleIcon,
    TrendingUpIcon,
    BookUserIcon,
    DownloadIcon,
    FileTextIcon,
    GaugeCircleIcon,
    ListChecksIcon,
    TargetIcon,
} from '../constants';

// Re-usable components from StepVisualizer / RecommendationCard
const Section: React.FC<{ title: string, icon: React.ReactNode, children: React.ReactNode, titleClassName?: string }> = ({ title, icon, children, titleClassName }) => (
    <div>
        <h3 className={`text-xl font-bold text-slate-800 mb-4 flex items-center gap-3 ${titleClassName}`}>
            {icon}
            {title}
        </h3>
        {children}
    </div>
);

const ProgressBar: React.FC<{ value: number, label: string }> = ({ value, label }) => {
    const [width, setWidth] = useState(0);
    const percentage = Math.max(0, Math.min(100, value * 100));
    let colorClass = 'bg-red-500';
    if (percentage >= 75) colorClass = 'bg-green-500';
    else if (percentage >= 40) colorClass = 'bg-amber-500';

    useEffect(() => {
        const timer = requestAnimationFrame(() => setWidth(percentage));
        return () => cancelAnimationFrame(timer);
    }, [percentage]);

    return (
        <div>
            <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-slate-600">{label}</span>
                <span className="text-sm font-bold text-slate-800">{percentage.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
                <div className={`${colorClass} h-2 rounded-full transition-all duration-1000 ease-out`} style={{ width: `${width}%` }}></div>
            </div>
        </div>
    );
};

// TAB 1: Data Extraction
const Step1Tab: React.FC<{ data: DataExtractionData }> = ({ data }) => (
    <div className="p-6">
        <Section title="Identified Keywords & Skills" icon={<BrainCircuitIcon className="w-5 h-5" />}>
            <div className="flex flex-wrap gap-2">
                {data.extracted_keywords_and_skills?.map((skill: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-800">{skill}</span>
                ))}
            </div>
        </Section>
        <Section title="Extracted Experience" icon={<BookUserIcon className="w-5 h-5" />}>
            <ul className="space-y-4">
                {data.experience?.map((exp: any, i: number) => (
                    <li key={i} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <p className="font-semibold text-slate-800">{exp.title} at {exp.company}</p>
                        <p className="text-sm text-slate-500">{exp.duration}</p>
                    </li>
                ))}
            </ul>
        </Section>
         <Section title="Extracted Education" icon={<BookUserIcon className="w-5 h-5" />}>
            <ul className="space-y-3">
                {data.education?.map((edu: any, i: number) => (
                    <li key={i} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <p className="font-semibold text-slate-800">{edu.degree}</p>
                        <p className="text-sm text-slate-500">{edu.institution} ({edu.year})</p>
                    </li>
                ))}
            </ul>
        </Section>
    </div>
);

// TAB 2: Background Check
const Step2Tab: React.FC<{ data: BackgroundCheckData, groundingChunks: GroundingChunk[] }> = ({ data, groundingChunks }) => {
    const score = parseFloat(data.stylometric_analysis?.ai_probability_score) || 0;
    return (
        <div className="p-6">
            <Section title="Stylometric Analysis" icon={<GaugeCircleIcon className="w-5 h-5" />}>
                 <ProgressBar value={1 - score} label="Human-like Writing Probability" />
                 <div className="mt-4">
                    <h5 className="font-semibold text-slate-700 mb-2 flex items-center gap-2 text-sm">
                        <AlertTriangleIcon className="w-4 h-4 text-amber-500" />
                        Stylometric Red Flags
                    </h5>
                    {data.stylometric_analysis.stylometric_red_flags?.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 pl-2">
                            {data.stylometric_analysis.stylometric_red_flags.map((flag, i) => <li key={i}>{flag}</li>)}
                        </ul>
                    ) : <p className="text-sm text-slate-500">No significant red flags detected.</p>}
                 </div>
            </Section>
            <Section title="Generated Background Check Queries" icon={<ListChecksIcon className="w-5 h-5" />}>
                <ul className="space-y-2">
                    {data.background_check_queries?.map((query: string, i: number) => (
                        <li key={i} className="text-sm text-slate-600 bg-slate-100 p-2 rounded-md font-mono">
                           {query}
                        </li>
                    ))}
                </ul>
            </Section>
            {groundingChunks && groundingChunks.length > 0 && (
                <Section title="Sources from Google Search" icon={<SearchIcon className="w-6 h-6"/>}>
                    <ul className="space-y-2">
                        {groundingChunks
                            .filter(chunk => chunk.web?.uri)
                            .map((chunk, i) => (
                            <li key={i} className="text-sm p-2 bg-white rounded-md border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors">
                                <a href={chunk.web!.uri} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 hover:underline block truncate font-medium">
                                    {chunk.web!.title || chunk.web!.uri}
                                </a>
                            </li>
                        ))}
                    </ul>
                </Section>
            )}
        </div>
    );
};


// TAB 3: Process Validation
const Step3Tab: React.FC<{ data: ProcessValidationData }> = ({ data }) => {
    const getStatusIcon = (status: string) => status === 'Present' || status === 'Normal' || status === 'Verified Human' 
        ? <CheckCircleIcon className="w-5 h-5 text-green-500" />
        : <AlertTriangleIcon className="w-5 h-5 text-amber-500" />;
    const framework = data.writers_integrity_framework;

    return (
        <div className="p-6">
            <Section title="Writer's Integrity Framework" icon={<ListChecksIcon className="w-5 h-5" />}>
               <ul className="space-y-3 mb-4">
                    <li className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span className="font-medium text-slate-700">Timeline Metadata Status</span>
                        <span className="flex items-center gap-2 text-sm">{getStatusIcon(framework.timeline_metadata_status)} {framework.timeline_metadata_status}</span>
                    </li>
                    <li className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span className="font-medium text-slate-700">Keystroke Dynamics Analysis</span>
                        <span className="flex items-center gap-2 text-sm">{getStatusIcon(framework.keystroke_dynamics_analysis)} {framework.keystroke_dynamics_analysis}</span>
                    </li>
                     <li className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span className="font-medium text-slate-700">Portfolio Blockchain Verification</span>
                        <span className="flex items-center gap-2 text-sm">{getStatusIcon(framework.blockchain_verification)} {framework.blockchain_verification}</span>
                    </li>
               </ul>
                <div className="space-y-4">
                     <div>
                        <h5 className="font-semibold text-slate-600">Timeline Inconsistencies</h5>
                        <p className="text-sm text-slate-500 mt-1">{framework.timeline_inconsistencies?.join(' ')}</p>
                    </div>
                     <div>
                        <h5 className="font-semibold text-slate-600">Keystroke Dynamics Deviations</h5>
                        <p className="text-sm text-slate-500 mt-1">{framework.keystroke_dynamics_deviations?.join(' ')}</p>
                    </div>
                </div>
            </Section>
        </div>
    );
};

// TAB 4: Holistic Scoring
const Step4Tab: React.FC<{ data: HolisticScoringData }> = ({ data }) => (
    <div className="p-6">
        <Section title="Holistic Scores" icon={<TargetIcon className="w-5 h-5" />}>
            <div className="space-y-4">
                <ProgressBar value={data.scores?.technical_fit || 0} label="Technical Fit" />
                <ProgressBar value={data.scores?.cultural_alignment || 0} label="Cultural Alignment" />
                <ProgressBar value={data.scores?.authenticity_index || 0} label="Authenticity Index" />
                <ProgressBar value={data.scores?.role_alignment_score || 0} label="Role Alignment Score" />
            </div>
        </Section>
        {data.cover_letter_analysis && (
            <Section title="Cover Letter Analysis" icon={<BookUserIcon className="w-5 h-5" />}>
                 <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <h5 className="font-semibold text-slate-700">Alignment with Resume: <span className="text-indigo-600">{data.cover_letter_analysis.alignment_with_resume}</span></h5>
                        <p className="text-sm text-slate-600 mt-1">{data.cover_letter_analysis.alignment_summary}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <h5 className="font-semibold text-slate-700">Relevance to Role: <span className="text-indigo-600">{data.cover_letter_analysis.relevance_to_role}</span></h5>
                        <p className="text-sm text-slate-600 mt-1">{data.cover_letter_analysis.relevance_summary}</p>
                    </div>
                    <div>
                        <ProgressBar value={data.cover_letter_analysis.persuasiveness_score || 0} label="Persuasiveness Score" />
                    </div>
                 </div>
            </Section>
        )}
        {data.structured_reasoning && (
             <Section title="AI Reasoning Path (CoT)" icon={<BrainCircuitIcon className="w-5 h-5" />}>
                <div className="space-y-4">
                    <div>
                        <h5 className="font-semibold text-slate-700 mb-2 flex items-center gap-2 text-sm">
                            <CheckCircleIcon className="w-4 h-4 text-green-500" />
                            Positive Indicators
                        </h5>
                        <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 pl-2">
                           {data.structured_reasoning.positive_points?.map((point, i) => <li key={i}>{point}</li>)}
                        </ul>
                    </div>
                     {data.structured_reasoning.information_gaps?.length > 0 && (
                        <div className="mt-4">
                            <h5 className="font-semibold text-slate-700 mb-2 flex items-center gap-2 text-sm">
                                <AlertTriangleIcon className="w-4 h-4 text-amber-500" />
                                Identified Gaps
                            </h5>
                            <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 pl-2">
                               {data.structured_reasoning.information_gaps?.map((point, i) => <li key={i}>{point}</li>)}
                            </ul>
                        </div>
                     )}
                </div>
            </Section>
        )}
    </div>
);

// TAB 5: Final Recommendation (The original RecommendationCard)
interface FinalRecommendationTabProps {
  recommendation: FinalRecommendationData;
  holisticData: HolisticScoringData;
  jobDescription: string;
  resumeText: string;
  coverLetterText: string;
  onDownload: () => void;
}

const OverallScoreGauge: React.FC<{ score: number }> = ({ score }) => {
    const [offset, setOffset] = useState(2 * Math.PI * 54);
    const percentage = Math.round(score);
    const circumference = 2 * Math.PI * 54;
    
    let theme = { accentColor: 'text-slate-600' };
    if (percentage >= 80) theme = { accentColor: 'text-green-500' };
    else if (percentage >= 60) theme = { accentColor: 'text-amber-500' };
    else theme = { accentColor: 'text-red-500' };

    useEffect(() => {
        const progress = Math.max(0, Math.min(100, percentage)) / 100;
        const newOffset = circumference * (1 - progress);
        const timer = requestAnimationFrame(() => setOffset(newOffset));
        return () => cancelAnimationFrame(timer);
    }, [percentage, circumference]);

    return (
        <div className="relative w-48 h-48">
            <svg className="w-full h-full" viewBox="0 0 120 120">
                <circle className="text-slate-200" strokeWidth="10" stroke="currentColor" fill="transparent" r="54" cx="60" cy="60" />
                <circle className={theme.accentColor} strokeWidth="10" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" stroke="currentColor" fill="transparent" r="54" cx="60" cy="60" transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}/>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-bold ${theme.accentColor}`}>{percentage}</span>
                <span className="text-sm font-semibold text-slate-500 mt-1">Overall Score</span>
            </div>
        </div>
    );
};

const FinalRecommendationTab: React.FC<FinalRecommendationTabProps> = ({ recommendation, holisticData, jobDescription, resumeText, coverLetterText, onDownload }) => {
  const { scores, candidate_highlights, structured_reasoning, cover_letter_analysis } = holisticData;
  const overallScore = ((scores.technical_fit * 0.4) + (scores.authenticity_index * 0.4) + (scores.cultural_alignment * 0.2)) * 100;

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto bg-white">
        
        <div className="flex justify-between items-center mb-8 pb-6 border-b border-slate-200">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Analysis Report</h2>
                <p className="text-sm text-slate-500">Generated on {new Date().toLocaleDateString()}</p>
            </div>
            <button
                onClick={onDownload}
                className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                >
                <DownloadIcon className="w-5 h-5"/>
                <span>Download</span>
            </button>
        </div>


        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 mb-10 pb-10 border-b border-slate-200">
          <div className="flex-shrink-0">
            <OverallScoreGauge score={overallScore} />
          </div>
          <div className="text-center sm:text-left flex-grow">
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">Final Verdict</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 mt-1">{recommendation.Recommendation_Category}</h2>
            <p className="mt-4 text-slate-600">{recommendation.Key_Takeaway}</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-12">
            <Section title="Candidate Highlights" icon={<LightbulbIcon className="w-6 h-6 text-slate-500" />}>
                <ul className="space-y-4">
                    {candidate_highlights.map((highlight, i) => (
                        <li key={i} className="flex items-start">
                            <span className="text-indigo-500 mr-4 mt-1 text-xl">&#10022;</span>
                            <span className="text-slate-700">{highlight}</span>
                        </li>
                    ))}
                </ul>
            </Section>

            <Section title="Potential & Growth Trajectory" icon={<TrendingUpIcon className="w-6 h-6 text-slate-500" />}>
                <div className="space-y-6">
                    <div>
                        <h4 className="font-semibold text-slate-700">Potential Impact</h4>
                        <p className="text-slate-600 mt-1">{recommendation.Potential_and_Growth.potential_impact_statement}</p>
                    </div>
                     <div>
                        <h4 className="font-semibold text-slate-700">Key Strengths for Growth</h4>
                        <ul className="list-disc list-inside space-y-1 text-slate-600 pl-2 mt-2">
                            {recommendation.Potential_and_Growth.key_strengths_for_growth.map((point, i) => <li key={i}>{point}</li>)}
                        </ul>
                    </div>
                     <div>
                        <h4 className="font-semibold text-slate-700">Long-Term Fit</h4>
                        <p className="text-slate-600 mt-1">{recommendation.Potential_and_Growth.long_term_fit_assessment}</p>
                    </div>
                </div>
            </Section>

            <Section title="Suggested Recruiter Actions" icon={<TargetIcon className="w-5 h-5 text-slate-500"/>}>
                <ul className="space-y-4">
                    {recommendation.Suggested_Recruiter_Actions.map((action, i) => (
                        <li key={i} className="flex items-start p-3 bg-slate-50/70 rounded-lg">
                            <CheckCircleIcon className="w-6 h-6 text-indigo-500 flex-shrink-0 mr-4" />
                            <span className="text-slate-700">{action}</span>
                        </li>
                    ))}
                </ul>
            </Section>
            
            <div className="pt-8 border-t border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
                    <div className="md:col-span-3">
                         <h3 className="text-xl font-bold text-slate-800 mb-4">Detailed Scores</h3>
                         <div className="space-y-5">
                            <ProgressBar value={scores?.technical_fit || 0} label="Technical Fit" />
                            <ProgressBar value={scores?.cultural_alignment || 0} label="Cultural Alignment" />
                            <ProgressBar value={scores?.authenticity_index || 0} label="Authenticity Index" />
                         </div>
                    </div>
                    <div className="md:col-span-2">
                        <h3 className="text-xl font-bold text-slate-800 mb-4">Cover Letter Analysis</h3>
                        <div className="space-y-4">
                           <div>
                                <p className="text-sm font-medium text-slate-500">Alignment with Resume</p>
                                <p className="text-lg font-semibold text-indigo-600">{cover_letter_analysis.alignment_with_resume}</p>
                           </div>
                           <div>
                                <p className="text-sm font-medium text-slate-500">Relevance to Role</p>
                                <p className="text-lg font-semibold text-indigo-600">{cover_letter_analysis.relevance_to_role}</p>
                           </div>
                           <div>
                                <p className="text-sm font-medium text-slate-500">Persuasiveness Score</p>
                                <p className="text-lg font-semibold text-indigo-600">{(cover_letter_analysis.persuasiveness_score * 100).toFixed(0)}%</p>
                           </div>
                        </div>
                    </div>
                    <div className="md:col-span-5 pt-8 border-t border-slate-200">
                         <details className="group">
                            <summary className="flex items-center justify-between font-semibold text-lg text-slate-800 cursor-pointer list-none hover:text-indigo-600 transition">
                              Show Detailed Analysis & Sources
                              <ChevronDownIcon className="w-6 h-6 text-slate-500 group-open:rotate-180 transition-transform"/>
                            </summary>
                            <div className="mt-6 pt-6 border-t border-slate-200 space-y-10">
                               <Section title="Background Check" icon={<ShieldCheckIcon className="w-5 h-5 text-slate-500" />} titleClassName="text-lg">
                                    <ul className="space-y-3">
                                        {recommendation.Background_Check_Findings.map((finding, i) => (
                                            <li key={i} className="flex items-center text-slate-700">
                                                <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0 mr-3"/>
                                                <span className="font-semibold text-green-700 mr-2">[Verified]</span>
                                                <span>{finding.detail}</span>
                                            </li>
                                        ))}
                                    </ul>
                               </Section>
                               <Section title="Detailed Authenticity Analysis" icon={<BrainCircuitIcon className="w-5 h-5 text-slate-500" />} titleClassName="text-lg">
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                                <CheckCircleIcon className="w-5 h-5 text-green-500" />
                                                Positive Indicators
                                            </h4>
                                            <ul className="list-disc list-inside space-y-1 text-slate-600 pl-4">
                                            {structured_reasoning.positive_points?.map((point, i) => <li key={i}>{point}</li>)}
                                            </ul>
                                        </div>
                                        {structured_reasoning.information_gaps?.length > 0 && (
                                            <div>
                                                <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                                    <AlertTriangleIcon className="w-5 h-5 text-amber-500" />
                                                    Information Gaps & Red Flags
                                                </h4>
                                                <ul className="list-disc list-inside space-y-1 text-slate-600 pl-4">
                                                {structured_reasoning.information_gaps?.map((point, i) => <li key={i}>{point}</li>)}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                               </Section>
                            </div>
                         </details>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};


// MAIN COMPONENT: Tabbed Report Container
interface TabbedReportProps {
  analysisSteps: AnalysisStep[];
  groundingChunks: GroundingChunk[];
  jobDescription: string;
  resumeText: string;
  coverLetterText: string;
}

const TabbedReport: React.FC<TabbedReportProps> = ({ analysisSteps, groundingChunks, jobDescription, resumeText, coverLetterText }) => {
  const [activeTab, setActiveTab] = useState(5);
  
  const TABS = [
    { id: 1, title: "Data Extraction" },
    { id: 2, title: "Background & Stylometrics" },
    { id: 3, title: "Process Validation" },
    { id: 4, title: "Holistic Scoring" },
    { id: 5, title: "Final Recommendation" },
  ];

  const generateCsvContent = () => {
    const sanitize = (text: any) => `"${String(text || '').replace(/"/g, '""')}"`;
    let rows: (string | number)[][] = [];
    
    // Step 5
    const s5 = analysisSteps[4].data as FinalRecommendationData;
    const s4 = analysisSteps[3].data as HolisticScoringData;
    const overallScore = (s4.scores.technical_fit * 0.4) + (s4.scores.authenticity_index * 0.4) + (s4.scores.cultural_alignment * 0.2);
    rows.push(['--- FINAL RECOMMENDATION (Step 5) ---']);
    rows.push(['Category', s5.Recommendation_Category]);
    rows.push(['Key Takeaway', s5.Key_Takeaway]);
    rows.push(['Overall Score', `${(overallScore * 100).toFixed(0)}%`]);
    s5.Suggested_Recruiter_Actions.forEach(a => rows.push(['Suggested Action', a]));
    
    // Step 4
    rows.push([]);
    rows.push(['--- HOLISTIC SCORING (Step 4) ---']);
    rows.push(['Technical Fit', s4.scores.technical_fit]);
    rows.push(['Cultural Alignment', s4.scores.cultural_alignment]);
    rows.push(['Authenticity Index', s4.scores.authenticity_index]);
    rows.push(['Role Alignment Score', s4.scores.role_alignment_score]);
    s4.candidate_highlights.forEach(h => rows.push(['Candidate Highlight', h]));
    s4.structured_reasoning.information_gaps.forEach(g => rows.push(['Identified Gap', g]));

    // Step 3
    const s3 = analysisSteps[2].data as ProcessValidationData;
    rows.push([]);
    rows.push(['--- PROCESS VALIDATION (Step 3) ---']);
    rows.push(['Timeline Status', s3.writers_integrity_framework.timeline_metadata_status, s3.writers_integrity_framework.timeline_inconsistencies.join(' ')]);
    rows.push(['Keystroke Analysis', s3.writers_integrity_framework.keystroke_dynamics_analysis, s3.writers_integrity_framework.keystroke_dynamics_deviations.join(' ')]);

    // Step 2
    const s2 = analysisSteps[1].data as BackgroundCheckData;
    rows.push([]);
    rows.push(['--- BACKGROUND & STYLOMETRICS (Step 2) ---']);
    rows.push(['AI Probability', s2.stylometric_analysis.ai_probability_score]);
    s2.stylometric_analysis.stylometric_red_flags.forEach(f => rows.push(['Stylometric Red Flag', f]));

    // Step 1
    const s1 = analysisSteps[0].data as DataExtractionData;
    rows.push([]);
    rows.push(['--- DATA EXTRACTION (Step 1) ---']);
    s1.extracted_keywords_and_skills.forEach(s => rows.push(['Extracted Keyword', s]));

    return rows.map(row => row.map(sanitize).join(',')).join('\n');
  };

  const handleDownload = () => {
    const csvContent = generateCsvContent();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'MyTegami_Analysis_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const renderTabContent = () => {
    switch(activeTab) {
        case 1: return <Step1Tab data={analysisSteps[0].data as DataExtractionData} />;
        case 2: return <Step2Tab data={analysisSteps[1].data as BackgroundCheckData} groundingChunks={groundingChunks}/>;
        case 3: return <Step3Tab data={analysisSteps[2].data as ProcessValidationData} />;
        case 4: return <Step4Tab data={analysisSteps[3].data as HolisticScoringData} />;
        case 5: return <FinalRecommendationTab onDownload={handleDownload} recommendation={analysisSteps[4].data as FinalRecommendationData} holisticData={analysisSteps[3].data as HolisticScoringData} jobDescription={jobDescription} resumeText={resumeText} coverLetterText={coverLetterText} />;
        default: return null;
    }
  }

  return (
    <div className="w-full h-full bg-slate-50 rounded-xl shadow-lg border border-slate-200/80 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-slate-200/80 bg-white">
            <nav className="flex space-x-2" aria-label="Tabs">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`
                            ${activeTab === tab.id ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}
                            px-3 py-2 font-medium text-sm rounded-md transition-colors
                        `}
                        aria-current={activeTab === tab.id ? 'page' : undefined}
                    >
                        <span className="hidden sm:inline">{`Step ${tab.id} - `}</span>{tab.title}
                    </button>
                ))}
            </nav>
        </div>
        
        <div className="flex-grow overflow-y-auto bg-white">
            {renderTabContent()}
        </div>
    </div>
  );
};

export default TabbedReport;
