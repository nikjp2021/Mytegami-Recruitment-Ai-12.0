
import React from 'react';
import { STEP_TITLES } from '../constants';
import { AnalysisStep, GroundingChunk, FinalRecommendationData } from '../types';
import TabbedReport from './RecommendationCard';
import StepVisualizer from './StepVisualizer';

interface StepperProps {
  steps: string[];
  currentStep: number;
}

const Stepper: React.FC<StepperProps> = ({ steps, currentStep }) => (
  <nav aria-label="Progress">
    <ol role="list" className="space-y-4 md:flex md:space-y-0 md:space-x-8">
      {steps.map((step, index) => (
        <li key={step} className="md:flex-1">
          {index < currentStep ? (
            <div className="group flex flex-col border-l-4 border-indigo-600 py-2 pl-4 md:border-l-0 md:border-t-4 md:pl-0 md:pt-4 md:pb-0 transition-colors">
              <span className="text-sm font-medium text-indigo-600">{`Step ${index + 1}`}</span>
              <span className="text-sm font-medium text-slate-700">{step}</span>
            </div>
          ) : index === currentStep ? (
            <div className="flex flex-col border-l-4 border-indigo-600 py-2 pl-4 md:border-l-0 md:border-t-4 md:pl-0 md:pt-4 md:pb-0" aria-current="step">
              <span className="text-sm font-medium text-indigo-600">{`Step ${index + 1}`}</span>
              <span className="text-sm font-medium text-slate-700">{step}</span>
            </div>
          ) : (
            <div className="group flex flex-col border-l-4 border-slate-200 py-2 pl-4 md:border-l-0 md:border-t-4 md:pl-0 md:pt-4 md:pb-0 transition-colors">
              <span className="text-sm font-medium text-slate-500">{`Step ${index + 1}`}</span>
              <span className="text-sm font-medium text-slate-500">{step}</span>
            </div>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

interface AnalysisPanelProps {
  analysisSteps: AnalysisStep[];
  isLoading: boolean;
  error: string | null;
  groundingChunks: GroundingChunk[];
  jobDescription: string;
  resumeText: string;
  coverLetterText: string;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ 
    analysisSteps, 
    isLoading, 
    error, 
    groundingChunks, 
    jobDescription,
    resumeText,
    coverLetterText
}) => {
  const currentStepIndex = analysisSteps.length > 0 ? analysisSteps.length - 1 : 0;
  const stepperCurrentStep = isLoading ? analysisSteps.length : (analysisSteps.length === STEP_TITLES.length ? STEP_TITLES.length : analysisSteps.length);
  const isFinished = !isLoading && analysisSteps.length === STEP_TITLES.length;

  const renderContent = () => {
    if (isLoading && analysisSteps.length === 0) {
      return (
        <div className="text-center py-10">
          <p className="text-lg font-medium text-slate-600">Performing multi-step analysis...</p>
          <p className="text-sm text-slate-500 mt-2">This may take a moment. Please wait.</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="m-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <h3 className="font-bold">Analysis Failed</h3>
          <p>{error}</p>
        </div>
      );
    }

    if (isFinished) {
      return (
        <div className="p-1 sm:p-2 animate-fade-in flex justify-center items-start h-full">
            <TabbedReport
                analysisSteps={analysisSteps}
                groundingChunks={groundingChunks}
                jobDescription={jobDescription}
                resumeText={resumeText}
                coverLetterText={coverLetterText}
            />
        </div>
      );
    }
    
    if (analysisSteps.length > 0) {
        const displayedStep = analysisSteps[currentStepIndex];
        return <StepVisualizer key={currentStepIndex} step={displayedStep} />;
    }


    if (analysisSteps.length === 0 && !isLoading) {
      return (
        <div className="text-center py-10 px-4">
          <div className="mx-auto h-12 w-12 text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
            </svg>
          </div>
          <h3 className="mt-2 text-lg font-medium text-slate-800">Ready for Analysis</h3>
          <p className="mt-1 text-sm text-slate-500">
            Fill in the details on the left and click "Analyze Application" to begin the authenticity verification process.
          </p>
        </div>
      );
    }
    
    return null; // Should not be reached in normal flow
  };
  
  return (
    <div className="lg:w-2/3 xl:w-3/5 p-6 h-full overflow-y-auto flex flex-col">
      <div className="mb-8">
        <Stepper steps={STEP_TITLES} currentStep={stepperCurrentStep} />
      </div>
      <div className="bg-white rounded-lg border border-slate-200 flex-grow overflow-hidden">
        {renderContent()}
      </div>
    </div>
  );
};

export default AnalysisPanel;
