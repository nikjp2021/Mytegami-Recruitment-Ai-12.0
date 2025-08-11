
import React, { useState, useCallback } from 'react';
import InputPanel from './components/InputPanel';
import AnalysisPanel from './components/AnalysisPanel';
import { analyzeApplicationStream } from './services/geminiService';
import { AnalysisStep, GroundingChunk } from './types';
import { BrainCircuitIcon, SAMPLE_JOB_DESCRIPTION, SAMPLE_RESUME, SAMPLE_COVER_LETTER, SAMPLE_ANALYSIS_DATA } from './constants';

const App: React.FC = () => {
  const [jobDescription, setJobDescription] = useState<string>('');
  const [resumeText, setResumeText] = useState<string>('');
  const [coverLetterText, setCoverLetterText] = useState<string>('');
  const [analysisSteps, setAnalysisSteps] = useState<AnalysisStep[]>([]);
  const [groundingChunks, setGroundingChunks] = useState<GroundingChunk[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setAnalysisSteps([]);
    setGroundingChunks([]);

    try {
      const candidateDocuments = [resumeText, coverLetterText].filter(Boolean).join('\n\n---\n\n');
      const stream = analyzeApplicationStream(jobDescription, candidateDocuments);
      for await (const result of stream) {
        setAnalysisSteps(prev => [...prev, result.step]);
        if (result.groundingChunks) {
          setGroundingChunks(prev => [...prev, ...result.groundingChunks]);
        }
      }
    } catch (e) {
        if (e instanceof Error) {
            setError(e.message);
        } else {
            setError('An unknown error occurred.');
        }
    } finally {
      setIsLoading(false);
    }
  }, [jobDescription, resumeText, coverLetterText]);
  
  const handleReset = useCallback(() => {
    setJobDescription('');
    setResumeText('');
    setCoverLetterText('');
    setAnalysisSteps([]);
    setGroundingChunks([]);
    setError(null);
    setIsLoading(false);
  }, []);

  const handleLoadSample = useCallback(() => {
    handleReset();
    setJobDescription(SAMPLE_JOB_DESCRIPTION);
    setResumeText(SAMPLE_RESUME);
    setCoverLetterText(SAMPLE_COVER_LETTER);
    setAnalysisSteps(SAMPLE_ANALYSIS_DATA.steps);
    setGroundingChunks(SAMPLE_ANALYSIS_DATA.groundingChunks);
    setIsLoading(false);
  }, [handleReset]);


  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
               <BrainCircuitIcon className="h-8 w-8 text-indigo-600" />
              <h1 className="text-2xl font-bold text-slate-800">
                MyTegami Recruitment Analyst
              </h1>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-grow flex flex-col lg:flex-row">
        <InputPanel
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
          resumeText={resumeText}
          setResumeText={setResumeText}
          coverLetterText={coverLetterText}
          setCoverLetterText={setCoverLetterText}
          onAnalyze={handleAnalyze}
          isLoading={isLoading}
          onReset={handleReset}
          onLoadSample={handleLoadSample}
        />
        <AnalysisPanel 
            analysisSteps={analysisSteps}
            isLoading={isLoading}
            error={error}
            groundingChunks={groundingChunks}
            jobDescription={jobDescription}
            resumeText={resumeText}
            coverLetterText={coverLetterText}
        />
      </main>
    </div>
  );
};

export default App;
