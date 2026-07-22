import React, { useState, useEffect, useCallback } from "react";
import * as api from "../services/apiClient";
import type { IntegrationRecord, JobPostRecord, InboundMessageRecord } from "../services/apiClient";

type Tab = "jobs" | "integrations";

const IntegrationsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [tab, setTab] = useState<Tab>("jobs");
  const [integrations, setIntegrations] = useState<IntegrationRecord[]>([]);
  const [jobPosts, setJobPosts] = useState<JobPostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<JobPostRecord | null>(null);
  const [messages, setMessages] = useState<InboundMessageRecord[]>([]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [ints, jps] = await Promise.all([
        api.getIntegrations(),
        api.getJobPosts(),
      ]);
      setIntegrations(ints);
      setJobPosts(jps);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const loadMessages = async (job: JobPostRecord) => {
    setSelectedJob(job);
    try {
      const msgs = await api.getMessages(job.id);
      setMessages(msgs);
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-slate-400 hover:text-slate-600 transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-2xl font-bold text-slate-800">Integrations & Job Posts</h1>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1 mb-6 w-fit">
          <button
            onClick={() => setTab("jobs")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${
              tab === "jobs"
                ? "bg-white shadow text-slate-800"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Job Posts
          </button>
          <button
            onClick={() => setTab("integrations")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${
              tab === "integrations"
                ? "bg-white shadow text-slate-800"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Integrations
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
            <button onClick={() => setError(null)} className="ml-2 underline">dismiss</button>
          </div>
        )}

        {loading ? (
          <div className="text-center text-slate-400 py-12">Loading…</div>
        ) : tab === "jobs" ? (
          <JobPostsTab
            jobPosts={jobPosts}
            integrations={integrations}
            onRefresh={refresh}
            selectedJob={selectedJob}
            messages={messages}
            onSelectJob={loadMessages}
            onClearSelection={() => { setSelectedJob(null); setMessages([]); }}
          />
        ) : (
          <IntegrationsTab integrations={integrations} onRefresh={refresh} />
        )}
      </div>
    </div>
  );
};

export default IntegrationsPage;

// ─── Job Posts Tab ─────────────────────────────────────────────────

const JobPostsTab: React.FC<{
  jobPosts: JobPostRecord[];
  integrations: IntegrationRecord[];
  onRefresh: () => void;
  selectedJob: JobPostRecord | null;
  messages: InboundMessageRecord[];
  onSelectJob: (job: JobPostRecord) => void;
  onClearSelection: () => void;
}> = ({ jobPosts, integrations, onRefresh, selectedJob, messages, onSelectJob, onClearSelection }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    setCreating(true);
    try {
      await api.createJobPost({ title, description });
      setTitle("");
      setDescription("");
      setShowCreate(false);
      onRefresh();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this job post and all its messages?")) return;
    await api.deleteJobPost(id);
    onRefresh();
  };

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: Job post list */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-700">Your Job Posts</h2>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
          >
            {showCreate ? "Cancel" : "+ New Job Post"}
          </button>
        </div>

        {showCreate && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-4">
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Job Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                  placeholder="e.g. Senior Frontend Engineer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Job Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                  placeholder="Paste the full job description here…"
                />
              </div>
              <button
                onClick={handleCreate}
                disabled={!title || !description || creating}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
              >
                {creating ? "Creating…" : "Create Job Post"}
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {jobPosts.length === 0 && (
            <div className="text-center text-slate-400 py-8 bg-white rounded-xl border border-slate-200">
              No job posts yet. Create one to get a unique webhook URL.
            </div>
          )}
          {jobPosts.map((jp) => (
            <div
              key={jp.id}
              className={`bg-white rounded-xl shadow-sm border p-4 cursor-pointer transition hover:shadow-md ${
                selectedJob?.id === jp.id
                  ? "border-indigo-400 ring-2 ring-indigo-100"
                  : "border-slate-200"
              }`}
              onClick={() => onSelectJob(jp)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 truncate">{jp.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{jp.description}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(jp.id); }}
                  className="ml-2 text-slate-300 hover:text-red-500 transition"
                  title="Delete"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              {/* Webhook URL */}
              <div className="mt-3 flex items-center gap-2">
                <code className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-slate-600 truncate font-mono">
                  {baseUrl}/api/webhooks/inbound/{jp.channelId}
                </code>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(`${baseUrl}/api/webhooks/inbound/${jp.channelId}`);
                  }}
                  className="text-indigo-500 hover:text-indigo-700 text-xs font-medium whitespace-nowrap"
                >
                  Copy
                </button>
              </div>

              <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                <span className={`inline-flex items-center gap-1 ${jp.isActive ? "text-green-600" : "text-slate-400"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${jp.isActive ? "bg-green-500" : "bg-slate-300"}`} />
                  {jp.isActive ? "Active" : "Inactive"}
                </span>
                <span>Created {new Date(jp.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Messages for selected job */}
      <div>
        {selectedJob ? (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-700">
                Applications — {selectedJob.title}
              </h2>
              <button
                onClick={() => onSelectJob(selectedJob)}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Refresh
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="text-center text-slate-400 py-8 bg-white rounded-xl border border-slate-200">
                No applications received yet.<br />
                <span className="text-xs">Send files to the webhook URL to see them here.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="bg-white rounded-xl shadow-sm border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-slate-800 text-sm">
                          {msg.senderName || msg.senderEmail || "Unknown sender"}
                        </p>
                        {msg.senderEmail && msg.senderName && (
                          <p className="text-xs text-slate-400">{msg.senderEmail}</p>
                        )}
                        {msg.subject && (
                          <p className="text-xs text-slate-500 mt-0.5">{msg.subject}</p>
                        )}
                      </div>
                      <StatusBadge status={msg.status} />
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                      <span>{msg.attachmentCount} attachment(s)</span>
                      <span>Resume: {msg.resumeText ? "✓" : "✗"}</span>
                      <span>Cover Letter: {msg.coverLetterText ? "✓" : "✗"}</span>
                      <span>{new Date(msg.createdAt).toLocaleString()}</span>
                    </div>
                    {msg.errorMessage && (
                      <p className="text-xs text-red-500 mt-2 bg-red-50 rounded p-2 truncate">
                        {msg.errorMessage}
                      </p>
                    )}
                    {msg.analysisId && (
                      <p className="text-xs text-indigo-600 mt-2">
                        Analysis ID: {msg.analysisId}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-12">
            Select a job post to view applications
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Integrations Tab ──────────────────────────────────────────────

const IntegrationsTab: React.FC<{
  integrations: IntegrationRecord[];
  onRefresh: () => void;
}> = ({ integrations, onRefresh }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("webhook_outbound");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const config = type === "webhook_outbound" ? { url: webhookUrl } : {};
      await api.createIntegration({ name, type, config });
      setName("");
      setWebhookUrl("");
      setShowCreate(false);
      onRefresh();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this integration?")) return;
    await api.deleteIntegration(id);
    onRefresh();
  };

  const handleToggle = async (int: IntegrationRecord) => {
    await api.updateIntegration(int.id, { isActive: !int.isActive });
    onRefresh();
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-700">Your Integrations</h2>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
        >
          {showCreate ? "Cancel" : "+ New Integration"}
        </button>
      </div>

      {showCreate && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-4">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                placeholder="e.g. Zapier notification, Slack alerts"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
              >
                <option value="webhook_outbound">Outbound Webhook</option>
                <option value="email_inbound">Inbound Email (config only)</option>
              </select>
            </div>
            {type === "webhook_outbound" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Webhook URL</label>
                <input
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm font-mono"
                  placeholder="https://hooks.zapier.com/hooks/catch/..."
                />
                <p className="text-xs text-slate-400 mt-1">
                  We'll POST JSON payloads to this URL when new applications arrive and analyses complete.
                </p>
              </div>
            )}
            <button
              onClick={handleCreate}
              disabled={!name || creating || (type === "webhook_outbound" && !webhookUrl)}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {creating ? "Creating…" : "Create Integration"}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {integrations.length === 0 && (
          <div className="text-center text-slate-400 py-8 bg-white rounded-xl border border-slate-200">
            No integrations yet. Add an outbound webhook to receive notifications.
          </div>
        )}
        {integrations.map((int) => (
          <div
            key={int.id}
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-800">{int.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                    {int.type === "webhook_outbound" ? "Outbound Webhook" : "Inbound Email"}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-xs ${int.isActive ? "text-green-600" : "text-slate-400"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${int.isActive ? "bg-green-500" : "bg-slate-300"}`} />
                    {int.isActive ? "Active" : "Paused"}
                  </span>
                </div>
                {int.type === "webhook_outbound" && int.config?.url && (
                  <p className="text-xs text-slate-400 mt-1 font-mono truncate max-w-md">
                    {int.config.url}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggle(int)}
                  className={`text-xs font-medium px-2 py-1 rounded transition ${
                    int.isActive
                      ? "text-amber-600 hover:bg-amber-50"
                      : "text-green-600 hover:bg-green-50"
                  }`}
                >
                  {int.isActive ? "Pause" : "Enable"}
                </button>
                <button
                  onClick={() => handleDelete(int.id)}
                  className="text-slate-300 hover:text-red-500 transition"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Created {new Date(int.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Helpers ───────────────────────────────────────────────────────

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    received: "bg-blue-50 text-blue-700",
    processing: "bg-amber-50 text-amber-700",
    completed: "bg-green-50 text-green-700",
    failed: "bg-red-50 text-red-700",
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded ${styles[status] || "bg-slate-50 text-slate-600"}`}>
      {status}
    </span>
  );
};
