import React, { useState, useCallback } from "react";
import InputPanel from "./components/InputPanel";
import AnalysisPanel from "./components/AnalysisPanel";
import IntegrationsPage from "./components/IntegrationsPage";
import DashboardPage from "./components/DashboardPage";
import TeamPage from "./components/TeamPage";
import BulkPipelinePage from "./components/BulkPipelinePage";
import OrgSwitcher from "./components/OrgSwitcher";
import { useAuth } from "./contexts/AuthContext";
import { useOrg } from "./contexts/OrgContext";
import { runAnalysis } from "./services/apiClient";
import { AnalysisStep, GroundingChunk } from "./types";
import {
  BrainCircuitIcon,
  SAMPLE_JOB_DESCRIPTION,
  SAMPLE_RESUME,
  SAMPLE_COVER_LETTER,
  SAMPLE_ANALYSIS_DATA,
} from "./constants";

type View = "dashboard" | "analysis" | "integrations" | "team" | "pipeline";

const App: React.FC = () => {
  const { user, signOut } = useAuth();
  const { currentOrg } = useOrg();
  const [view, setView] = useState<View>("dashboard");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [coverLetterText, setCoverLetterText] = useState("");
  const [analysisSteps, setAnalysisSteps] = useState<AnalysisStep[]>([]);
  const [groundingChunks, setGroundingChunks] = useState<GroundingChunk[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setAnalysisSteps([]);
    setGroundingChunks([]);

    try {
      const result = await runAnalysis({
        jobDescription,
        resumeText,
        coverLetterText,
      });

      setAnalysisSteps(result.steps.map((s: any) => s.step));
      setGroundingChunks(result.groundingChunks || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [jobDescription, resumeText, coverLetterText]);

  const handleReset = useCallback(() => {
    setJobDescription("");
    setResumeText("");
    setCoverLetterText("");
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

  const navItems: { key: View; label: string }[] = [
    { key: "dashboard", label: "Dashboard" },
    { key: "analysis", label: "Analyze" },
    { key: "pipeline", label: "Pipeline" },
    { key: "integrations", label: "Integrations" },
    { key: "team", label: "Team" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <BrainCircuitIcon className="h-7 w-7 text-indigo-600" />
                <span className="text-lg font-bold text-slate-800 hidden sm:inline">MyTegami</span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <OrgSwitcher />
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setView(item.key)}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition ${
                    view === item.key
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 hidden lg:inline">
                {currentOrg?.role}
              </span>
              <span className="text-sm text-slate-500 hidden sm:inline">{user?.email}</span>
              <button
                onClick={signOut}
                className="text-sm text-slate-400 hover:text-red-600 transition font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Mobile nav */}
          <div className="md:hidden flex gap-1 pb-2 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setView(item.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition ${
                  view === item.key
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col">
        {view === "dashboard" && <DashboardPage onNavigate={(v) => setView(v as View)} />}
        {view === "integrations" && <IntegrationsPage onBack={() => setView("dashboard")} />}
        {view === "team" && <TeamPage />}
        {view === "pipeline" && <BulkPipelinePage />}
        {view === "analysis" && (
          <div className="flex-grow flex flex-col lg:flex-row">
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
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
