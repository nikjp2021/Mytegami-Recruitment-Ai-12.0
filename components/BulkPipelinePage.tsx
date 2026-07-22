import React, { useState, useEffect, useCallback, useRef } from "react";
import * as api from "../services/apiClient";
import type { InboundMessageRecord, JobPostRecord, BulkImportRecord } from "../services/apiClient";
import { useOrg } from "../contexts/OrgContext";

interface PipelineMessage {
  message: InboundMessageRecord;
  jobTitle: string;
}

const BulkPipelinePage: React.FC = () => {
  const { currentOrg } = useOrg();
  const [messages, setMessages] = useState<PipelineMessage[]>([]);
  const [jobPosts, setJobPosts] = useState<JobPostRecord[]>([]);
  const [imports, setImports] = useState<BulkImportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"inbox" | "bulk">("inbox");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedMessage, setSelectedMessage] = useState<PipelineMessage | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadJobPost, setUploadJobPost] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    if (!currentOrg) return;
    try {
      const [msgs, jps, ims] = await Promise.all([
        api.getPipelineMessages(currentOrg.id) as Promise<PipelineMessage[]>,
        api.getJobPosts(),
        api.getBulkImports(),
      ]);
      setMessages(msgs);
      setJobPosts(jps);
      setImports(ims);
    } catch (e: any) {
      console.error("Pipeline load error:", e);
    } finally {
      setLoading(false);
    }
  }, [currentOrg]);

  useEffect(() => { refresh(); }, [refresh]);

  const filteredMessages = statusFilter === "all"
    ? messages
    : messages.filter((m) => m.message.status === statusFilter);

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      await api.uploadBulk(Array.from(files), uploadJobPost || undefined);
      refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="text-slate-400 text-sm">Loading pipeline…</div></div>;
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pipeline</h1>
          <p className="text-slate-500 mt-1">
            {messages.length} application{messages.length !== 1 ? "s" : ""} received
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={uploadJobPost}
            onChange={(e) => setUploadJobPost(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="">No job post (optional)</option>
            {jobPosts.map((jp) => (
              <option key={jp.id} value={jp.id}>{jp.title}</option>
            ))}
          </select>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.txt"
            onChange={handleBulkUpload}
            className="hidden"
            id="bulk-upload"
          />
          <label
            htmlFor="bulk-upload"
            className={`px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition cursor-pointer ${
              uploading ? "opacity-50 pointer-events-none" : ""
            }`}
          >
            {uploading ? "Uploading…" : "📤 Upload Resumes"}
          </label>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 mb-6 w-fit">
        <button
          onClick={() => setTab("inbox")}
          className={`px-4 py-2 text-sm font-medium rounded-md transition ${
            tab === "inbox" ? "bg-white shadow text-slate-800" : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Inbox ({messages.length})
        </button>
        <button
          onClick={() => setTab("bulk")}
          className={`px-4 py-2 text-sm font-medium rounded-md transition ${
            tab === "bulk" ? "bg-white shadow text-slate-800" : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Bulk Imports ({imports.length})
        </button>
      </div>

      {tab === "inbox" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Message list */}
          <div className="lg:col-span-1">
            {/* Status filter */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {["all", "received", "processing", "completed", "failed"].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition ${
                    statusFilter === s
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-slate-100 text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredMessages.length === 0 ? (
                <div className="text-center text-slate-400 py-8 bg-white rounded-xl border border-slate-200">
                  No applications{statusFilter !== "all" ? ` with status "${statusFilter}"` : ""}.
                </div>
              ) : (
                filteredMessages.map((pm) => (
                  <div
                    key={pm.message.id}
                    onClick={() => setSelectedMessage(pm)}
                    className={`bg-white rounded-lg border p-3 cursor-pointer transition hover:shadow-sm ${
                      selectedMessage?.message.id === pm.message.id
                        ? "border-indigo-400 ring-2 ring-indigo-100"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-800 text-sm truncate">
                          {pm.message.senderName || pm.message.senderEmail || "Unknown"}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5 truncate">{pm.jobTitle}</p>
                      </div>
                      <StatusBadge status={pm.message.status} />
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                        pm.message.source === "bulk" ? "bg-purple-50 text-purple-600" :
                        pm.message.source === "email" ? "bg-blue-50 text-blue-600" :
                        "bg-slate-100 text-slate-500"
                      }`}>
                        {pm.message.source}
                      </span>
                      <span>{new Date(pm.message.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Selected message detail */}
          <div className="lg:col-span-2">
            {selectedMessage ? (
              <MessageDetail
                message={selectedMessage}
                onViewAnalysis={() => {
                  // Could navigate to full analysis view
                }}
              />
            ) : (
              <div className="text-center text-slate-400 py-12 bg-white rounded-xl border border-slate-200">
                Select an application to view details
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Bulk Imports Tab */
        <div className="space-y-3">
          {imports.length === 0 ? (
            <div className="text-center text-slate-400 py-12 bg-white rounded-xl border border-slate-200">
              No bulk imports yet. Upload multiple resumes to get started.
            </div>
          ) : (
            imports.map((imp) => (
              <div key={imp.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{imp.fileName}</p>
                    <p className="text-xs text-slate-400">{new Date(imp.createdAt).toLocaleString()}</p>
                  </div>
                  <StatusBadge status={imp.status} />
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-slate-500">Total: <strong>{imp.totalCandidates}</strong></span>
                  <span className="text-green-600">Processed: <strong>{imp.processedCount}</strong></span>
                  <span className="text-red-600">Failed: <strong>{imp.failedCount}</strong></span>
                </div>
                {/* Progress bar */}
                <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all"
                    style={{
                      width: `${imp.totalCandidates > 0
                        ? ((imp.processedCount + imp.failedCount) / imp.totalCandidates) * 100
                        : 0}%`
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default BulkPipelinePage;

// ─── Sub-components ────────────────────────────────────────────────

const MessageDetail: React.FC<{
  message: PipelineMessage;
  onViewAnalysis: () => void;
}> = ({ message, onViewAnalysis }) => {
  const { message: msg, jobTitle } = message;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            {msg.senderName || "Unknown Candidate"}
          </h2>
          {msg.senderEmail && <p className="text-sm text-slate-500">{msg.senderEmail}</p>}
          <p className="text-xs text-slate-400 mt-1">
            Applied to: <span className="font-medium text-slate-600">{jobTitle}</span>
          </p>
        </div>
        <StatusBadge status={msg.status} />
      </div>

      {msg.subject && (
        <div className="mb-3">
          <p className="text-xs text-slate-400">Subject</p>
          <p className="text-sm text-slate-700">{msg.subject}</p>
        </div>
      )}

      <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
        <span>Source: <span className="font-medium capitalize">{msg.source}</span></span>
        <span>Resume: {msg.resumeText ? "✅" : "❌"}</span>
        <span>Cover Letter: {msg.coverLetterText ? "✅" : "❌"}</span>
        <span>Attachments: {msg.attachmentCount}</span>
      </div>

      {msg.errorMessage && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">
          {msg.errorMessage}
        </div>
      )}

      {msg.analysisId && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">Analysis:</span>
          <span className="text-sm font-mono text-indigo-600">{msg.analysisId}</span>
          <button
            onClick={onViewAnalysis}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium ml-2"
          >
            View Full Report →
          </button>
        </div>
      )}
    </div>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    received: "bg-blue-50 text-blue-700",
    processing: "bg-amber-50 text-amber-700",
    completed: "bg-green-50 text-green-700",
    failed: "bg-red-50 text-red-700",
    pending: "bg-slate-100 text-slate-600",
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded ${styles[status] || "bg-slate-50 text-slate-600"}`}>
      {status}
    </span>
  );
};
