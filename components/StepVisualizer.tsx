
import React, { useState, useEffect } from 'react';
import { AnalysisStep } from '../types';
import { BrainCircuitIcon, BookUserIcon, CheckCircleIcon, GaugeCircleIcon, ListChecksIcon, TargetIcon, AlertTriangleIcon, LightbulbIcon } from '../constants';

const Section: React.FC<{ title: string, icon: React.ReactNode, children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="mb-6">
        <h4 className="text-md font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="text-indigo-500">{icon}</span>
            {title}
        </h4>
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
                <span className="text-sm font-medium text-slate-700">{label}</span>
                <span className="text-sm font-medium text-slate-700">{percentage.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
                <div className={`${colorClass} h-2 rounded-full transition-all duration-1000 ease-out`} style={{ width: `${width}%` }}></div>
            </div>
        </div>
    );
};

const DataExtractionView: React.FC<{ data: any }> = ({ data }) => (
    <div>
        <Section title="Extracted Skills" icon={<BrainCircuitIcon className="w-5 h-5" />}>
            <div className="flex flex-wrap gap-2">
                {data.skills?.map((skill: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-800">{skill}</span>
                ))}
            </div>
        </Section>
        <Section title="Work Experience" icon={<BookUserIcon className="w-5 h-5" />}>
            <ul className="space-y-4">
                {data.experience?.map((exp: any, i: number) => (
                    <li key={i} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <p className="font-semibold text-slate-800">{exp.title} at {exp.company}</p>
                        <p className="text-sm text-slate-500">{exp.duration}</p>
                    </li>
                ))}
            </ul>
        </Section>
         <Section title="Education" icon={<BookUserIcon className="w-5 h-5" />}>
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

const BackgroundCheckView: React.FC<{ data: any }> = ({ data }) => {
    const score = parseFloat(data.stylometric_analysis?.ai_probability_score) || 0;
    return (
        <div>
            <Section title="Stylometric Analysis" icon={<GaugeCircleIcon className="w-5 h-5" />}>
                 <ProgressBar value={1 - score} label="Human-like Writing Probability" />
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-center">
                    <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-500">Lexical Diversity</p>
                        <p className="text-lg font-semibold text-indigo-600">{data.stylometric_analysis?.metrics?.lexical_diversity}</p>
                    </div>
                     <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-500">Syntactic Complexity</p>
                        <p className="text-lg font-semibold text-indigo-600">{data.stylometric_analysis?.metrics?.syntactic_complexity}</p>
                    </div>
                 </div>
            </Section>
            <Section title="Background Check Queries" icon={<ListChecksIcon className="w-5 h-5" />}>
                <ul className="space-y-2">
                    {data.background_check_queries?.map((query: string, i: number) => (
                        <li key={i} className="text-sm text-slate-600 bg-slate-100 p-2 rounded-md">
                           {query}
                        </li>
                    ))}
                </ul>
            </Section>
        </div>
    );
};

const ProcessValidationView: React.FC<{ data: any }> = ({ data }) => {
    const getStatusIcon = (status: string) => status === 'Present' || status === 'Normal' || status === 'Verified Human' 
        ? <CheckCircleIcon className="w-5 h-5 text-green-500" />
        : <AlertTriangleIcon className="w-5 h-5 text-amber-500" />;

    const framework = data.writers_integrity_framework;

    return (
        <Section title="Writer's Integrity Framework" icon={<ListChecksIcon className="w-5 h-5" />}>
           <ul className="space-y-3">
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
        </Section>
    );
};

const HolisticScoringView: React.FC<{ data: any }> = ({ data }) => (
    <div>
        <Section title="Holistic Scores" icon={<TargetIcon className="w-5 h-5" />}>
            <div className="space-y-4">
                <ProgressBar value={parseFloat(data.scores?.technical_fit) || 0} label="Technical Fit" />
                <ProgressBar value={parseFloat(data.scores?.cultural_alignment) || 0} label="Cultural Alignment" />
                <ProgressBar value={parseFloat(data.scores?.authenticity_index) || 0} label="Authenticity Index" />
            </div>
        </Section>

        {data.candidate_highlights && (
            <Section title="Candidate Highlights" icon={<LightbulbIcon className="w-5 h-5" />}>
                <ul className="space-y-2">
                    {data.candidate_highlights.map((highlight: string, i: number) => (
                        <li key={i} className="text-sm p-3 bg-indigo-50/70 border-l-4 border-indigo-300 text-indigo-800 rounded-r-md">
                           {highlight}
                        </li>
                    ))}
                </ul>
            </Section>
        )}

        {data.cover_letter_analysis && (
            <Section title="Cover Letter Analysis" icon={<BookUserIcon className="w-5 h-5" />}>
                 <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <h5 className="font-semibold text-slate-700">Alignment with Resume</h5>
                        <p className="text-xl font-bold text-indigo-600 mt-1">{data.cover_letter_analysis.alignment_with_resume}</p>
                        <p className="text-sm text-slate-600 mt-2">{data.cover_letter_analysis.alignment_summary}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <h5 className="font-semibold text-slate-700">Relevance to Role</h5>
                        <p className="text-xl font-bold text-indigo-600 mt-1">{data.cover_letter_analysis.relevance_to_role}</p>
                        <p className="text-sm text-slate-600 mt-2">{data.cover_letter_analysis.relevance_summary}</p>
                    </div>
                    <div>
                        <ProgressBar value={parseFloat(data.cover_letter_analysis.persuasiveness_score) || 0} label="Persuasiveness Score" />
                    </div>
                 </div>
            </Section>
        )}

        {data.structured_reasoning && (
             <Section title="AI Reasoning Path" icon={<BrainCircuitIcon className="w-5 h-5" />}>
                <div className="space-y-4 bg-slate-100 p-3 rounded-md border border-slate-200">
                    <div>
                        <h5 className="font-semibold text-slate-700 mb-2 flex items-center gap-2 text-sm">
                            <CheckCircleIcon className="w-4 h-4 text-green-500" />
                            Positive Indicators
                        </h5>
                        <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 pl-2">
                           {data.structured_reasoning.positive_points?.map((point: string, i: number) => <li key={i}>{point}</li>)}
                        </ul>
                    </div>
                     {data.structured_reasoning.information_gaps?.length > 0 && (
                        <div className="mt-4">
                            <h5 className="font-semibold text-slate-700 mb-2 flex items-center gap-2 text-sm">
                                <AlertTriangleIcon className="w-4 h-4 text-amber-500" />
                                Information Gaps & Red Flags
                            </h5>
                            <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 pl-2">
                               {data.structured_reasoning.information_gaps?.map((point: string, i: number) => <li key={i}>{point}</li>)}
                            </ul>
                        </div>
                     )}
                </div>
            </Section>
        )}
    </div>
);


const StepVisualizer: React.FC<{ step: AnalysisStep }> = ({ step }) => {
  const renderStepContent = () => {
    switch (step.step) {
      case 1:
        return <DataExtractionView data={step.data} />;
      case 2:
        return <BackgroundCheckView data={step.data} />;
      case 3:
        return <ProcessValidationView data={step.data} />;
      case 4:
        return <HolisticScoringView data={step.data} />;
      default:
        return <pre className="p-4 bg-slate-800 text-slate-200 rounded-md text-sm">{JSON.stringify(step.data, null, 2)}</pre>;
    }
  };

  return (
    <div className="p-4 sm:p-6 animate-fade-in h-full overflow-y-auto">
      <h3 className="text-xl font-semibold text-slate-800 mb-6">{step.title}</h3>
      {renderStepContent()}
    </div>
  );
};

export default StepVisualizer;