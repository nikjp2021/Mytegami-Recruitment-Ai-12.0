import React, { useState, useEffect, useCallback } from "react";
import * as api from "../services/apiClient";
import type { AnalysisRecord, InboundMessageRecord, JobPostRecord } from "../services/apiClient";
import { useOrg } from "../contexts/OrgContext";

interface DashboardPageProps {
  onNavigate: (view: string) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { currentOrg } = useOrg();
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [jobPosts, setJobPosts] = useState<JobPostRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!currentOrg) return;
    try {
      const [a, jp] = await Promise.all([
        api.getAnalyses(),
        api.getJobPosts(),
      ]);
      setAnalyses(a);
      setJobPosts(jp);
    } catch (e: any) {
      console.error("Dashboard load error:", e);
    } finally {
      setLoading(false);
    }
  }, [currentOrg]);

  useEffect(() => { refresh(); }, [refresh]);

  const totalAnalyses = analyses.length;
  const verifiedCount = analyses.filter((a) => a.finalRecommendation?.Recommendation_Category === "Verified Human").length;
  const aiDetectedCount = analyses.filter((a) => a.finalRecommendation?.Recommendation_Category === "High AI Probability").length;
  const avgScore = totalAnalyses > 0
    ? Math.round(analyses.reduce((sum, a) => sum + (a.overallScore || 0), 0) / totalAnalyses)
    : 0;

  const recentAnalyses = analyses.slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-slate-400 text-sm">Loading dashboard…</div>
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          {currentOrg?.name} Dashboard
        </h1>
        <p className="text-slate-500 mt-1">Overview of your recruitment pipeline</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KPICard
          label="Total Analyses"
          value={totalAnalyses.toString()}
          icon="📊"
          color="indigo"
        />
        <KPICard
          label="Verified Human"
          value={verifiedCount.toString()}
          icon="✅"
          color="green"
        />
        <KPICard
          label="AI Detected"
          value={aiDetectedCount.toString()}
          icon="🤖"
          color="red"
        />
        <KPICard
          label="Avg Score"
          value={`${avgScore}%`}
          icon="📈"
          color="amber"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <ActionCard
          title="Manual Scan"
          description="Analyze a single candidate profile"
          icon="🔍"
          onClick={() => onNavigate("analysis")}
        />
        <ActionCard
          title="Bulk Pipeline"
          description="View all incoming applications"
          icon="📬"
          onClick={() => onNavigate("pipeline")}
        />
        <ActionCard
          title="Job Posts"
          description="Manage job listings & webhooks"
          icon="💼"
          onClick={() => onNavigate("integrations")}
        />
      </div>

      {/* Recent Analyses */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">Recent Analyses</h2>
          <button
            onClick={() => onNavigate("analysis")}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            View All →
          </button>
        </div>

        {recentAnalyses.length === 0 ? (
          <div className="text-center text-slate-400 py-12">
            <p className="text-lg mb-2">No analyses yet</p>
            <p className="text-sm">Run your first analysis to see results here.</p>
            <button
              onClick={() => onNavigate("analysis")}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
            >
              Start Analyzing
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentAnalyses.map((a) => (
              <div key={a.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 text-sm truncate">
                    {a.candidateName || "Anonymous Candidate"}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {a.source === "manual" ? "Manual" : a.source === "webhook" ? "Webhook" : a.source === "bulk" ? "Bulk" : a.source} · {" "}
                    {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  {a.overallScore !== null && (
                    <span className={`text-sm font-semibold ${
                      a.overallScore >= 70 ? "text-green-600" :
                      a.overallScore >= 40 ? "text-amber-600" : "text-red-600"
                    }`}>
                      {Math.round(a.overallScore)}%
                    </span>
                  )}
                  <RecommendationBadge category={a.finalRecommendation?.Recommendation_Category} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Job Posts */}
      {jobPosts.length > 0 && (
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-800">Active Job Posts</h2>
            <span className="text-sm text-slate-400">{jobPosts.filter(j => j.isActive).length} active</span>
          </div>
          <div className="divide-y divide-slate-100">
            {jobPosts.filter(j => j.isActive).slice(0, 5).map((jp) => (
              <div key={jp.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800 text-sm">{jp.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Webhook: <code className="bg-slate-100 px-1 rounded text-[10px]">
                      .../inbound/{jp.channelId.substring(0, 8)}…
                    </code>
                  </p>
                </div>
                <button
                  onClick={() => onNavigate("integrations")}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Manage
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;

// ─── Sub-components ────────────────────────────────────────────────

const KPICard: React.FC<{
  label: string;
  value: string;
  icon: string;
  color: string;
}> = ({ label, value, icon, color }) => {
  const colorClasses: Record<string, string> = {
    indigo: "bg-indigo-50 border-indigo-200",
    green: "bg-green-50 border-green-200",
    red: "bg-red-50 border-red-200",
    amber: "bg-amber-50 border-amber-200",
  };

  return (
    <div className={`rounded-xl border p-5 ${colorClasses[color] || colorClasses.indigo}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-sm text-slate-500 mt-0.5">{label}</p>
    </div>
  );
};

const ActionCard: React.FC<{
  title: string;
  description: string;
  icon: string;
  onClick: () => void;
}> = ({ title, description, icon, onClick }) => (
  <button
    onClick={onClick}
    className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 text-left hover:shadow-md hover:border-indigo-300 transition group"
  >
    <span className="text-2xl">{icon}</span>
    <h3 className="font-semibold text-slate-800 mt-2 group-hover:text-indigo-600 transition">
      {title}
    </h3>
    <p className="text-sm text-slate-500 mt-1">{description}</p>
  </button>
);

const RecommendationBadge: React.FC<{ category?: string }> = ({ category }) => {
  if (!category) return null;
  const styles: Record<string, string> = {
    "Verified Human": "bg-green-50 text-green-700",
    "Review for Nuance": "bg-amber-50 text-amber-700",
    "High AI Probability": "bg-red-50 text-red-700",
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded ${styles[category] || "bg-slate-50 text-slate-600"}`}>
      {category}
    </span>
  );
};
