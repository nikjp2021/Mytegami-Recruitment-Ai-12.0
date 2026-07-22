const BASE = "/api";

function getOrgId(): string | null {
  try {
    return localStorage.getItem("mytegami_current_org");
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const orgId = getOrgId();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };
  if (orgId) {
    headers["X-Org-Id"] = orgId;
  }

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

// ─── Auth ──────────────────────────────────────────────────────────

export async function signUp(email: string, password: string, name: string) {
  return request<{ user: any; org?: any }>("/auth/sign-up/email", {
    method: "POST",
    body: JSON.stringify({ email, password, name }),
  });
}

export async function signIn(email: string, password: string) {
  return request<{ user: any }>("/auth/sign-in/email", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signOut() {
  return request<{ success: boolean }>("/auth/sign-out", { method: "POST" });
}

export async function getSession() {
  return request<{ user: any } | null>("/auth/get-session");
}

// ─── Organizations ─────────────────────────────────────────────────

export interface OrgRecord {
  id: string;
  name: string;
  slug: string;
  role: string;
  createdAt: string;
}

export async function getOrgs(): Promise<OrgRecord[]> {
  return request("/orgs");
}

export async function createOrg(name: string): Promise<OrgRecord> {
  return request("/orgs", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function getOrgMembers(orgId: string) {
  return request(`/orgs/${orgId}/members`);
}

export async function updateMemberRole(orgId: string, userId: string, role: string) {
  return request(`/orgs/${orgId}/members/${userId}`, {
    method: "PUT",
    body: JSON.stringify({ role }),
  });
}

export async function removeMember(orgId: string, userId: string) {
  return request(`/orgs/${orgId}/members/${userId}`, { method: "DELETE" });
}

// ─── Invites ───────────────────────────────────────────────────────

export async function createInvite(orgId: string, email: string, role: string) {
  return request(`/orgs/${orgId}/invites`, {
    method: "POST",
    body: JSON.stringify({ email, role }),
  });
}

export async function getInvites(orgId: string) {
  return request(`/orgs/${orgId}/invites`);
}

export async function revokeInvite(orgId: string, inviteId: string) {
  return request(`/orgs/${orgId}/invites/${inviteId}`, { method: "DELETE" });
}

export async function viewInvite(token: string) {
  return request(`/invites/${token}`);
}

export async function acceptInvite(token: string) {
  return request(`/invites/${token}/accept`, { method: "POST" });
}

// ─── Analyses ──────────────────────────────────────────────────────

export interface AnalysisRecord {
  id: string;
  orgId: string;
  userId: string | null;
  jobPostId: string | null;
  candidateName: string | null;
  jobDescription: string;
  resumeText: string | null;
  coverLetterText: string | null;
  steps: any[];
  groundingChunks: any[];
  finalRecommendation: any;
  overallScore: number | null;
  status: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}

export async function getAnalyses(): Promise<AnalysisRecord[]> {
  return request("/analyses");
}

export async function getAnalysis(id: string): Promise<AnalysisRecord> {
  return request(`/analyses/${id}`);
}

export async function runAnalysis(payload: {
  jobDescription: string;
  resumeText?: string;
  coverLetterText?: string;
  candidateName?: string;
  jobPostId?: string;
}): Promise<AnalysisRecord> {
  return request("/analyses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteAnalysis(id: string): Promise<{ success: boolean }> {
  return request(`/analyses/${id}`, { method: "DELETE" });
}

// ─── Integrations ──────────────────────────────────────────────────

export interface IntegrationRecord {
  id: string;
  orgId: string;
  name: string;
  type: string;
  config: Record<string, any>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function getIntegrations(): Promise<IntegrationRecord[]> {
  return request("/integrations");
}

export async function createIntegration(payload: {
  name: string;
  type: string;
  config?: Record<string, any>;
}): Promise<IntegrationRecord> {
  return request("/integrations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateIntegration(
  id: string,
  payload: { name?: string; config?: Record<string, any>; isActive?: boolean }
): Promise<IntegrationRecord> {
  return request(`/integrations/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteIntegration(id: string): Promise<{ success: boolean }> {
  return request(`/integrations/${id}`, { method: "DELETE" });
}

// ─── Job Posts ─────────────────────────────────────────────────────

export interface JobPostRecord {
  id: string;
  orgId: string;
  integrationId: string | null;
  title: string;
  description: string;
  channelId: string;
  inboundEmail: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function getJobPosts(): Promise<JobPostRecord[]> {
  return request("/job-posts");
}

export async function createJobPost(payload: {
  title: string;
  description: string;
  integrationId?: string;
  inboundEmail?: string;
}): Promise<JobPostRecord> {
  return request("/job-posts", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateJobPost(
  id: string,
  payload: { title?: string; description?: string; isActive?: boolean }
): Promise<JobPostRecord> {
  return request(`/job-posts/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteJobPost(id: string): Promise<{ success: boolean }> {
  return request(`/job-posts/${id}`, { method: "DELETE" });
}

// ─── Inbound Messages ─────────────────────────────────────────────

export interface InboundMessageRecord {
  id: string;
  orgId: string;
  jobPostId: string;
  userId: string | null;
  source: string;
  senderEmail: string | null;
  senderName: string | null;
  subject: string | null;
  resumeText: string | null;
  coverLetterText: string | null;
  attachmentCount: number;
  analysisId: string | null;
  status: string;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function getMessages(jobPostId: string): Promise<InboundMessageRecord[]> {
  return request(`/job-posts/${jobPostId}/messages`);
}

export async function getPipelineMessages(orgId: string) {
  return request(`/webhooks/messages?orgId=${orgId}`);
}

// ─── Bulk ──────────────────────────────────────────────────────────

export interface BulkImportRecord {
  id: string;
  orgId: string;
  jobPostId: string | null;
  fileName: string;
  totalCandidates: number;
  processedCount: number;
  failedCount: number;
  status: string;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function uploadBulk(files: File[], jobPostId?: string): Promise<{ importId: string; totalCandidates: number }> {
  const orgId = getOrgId();
  const formData = new FormData();
  files.forEach((f) => formData.append("files", f));
  if (jobPostId) formData.append("jobPostId", jobPostId);

  const headers: Record<string, string> = {};
  if (orgId) headers["X-Org-Id"] = orgId;

  const res = await fetch(`${BASE}/bulk/upload`, {
    method: "POST",
    credentials: "include",
    headers,
    body: formData,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Upload failed: ${res.status}`);
  }

  return res.json();
}

export async function getBulkImports(): Promise<BulkImportRecord[]> {
  return request("/bulk/imports");
}

export async function getBulkImport(id: string): Promise<BulkImportRecord> {
  return request(`/bulk/imports/${id}`);
}
