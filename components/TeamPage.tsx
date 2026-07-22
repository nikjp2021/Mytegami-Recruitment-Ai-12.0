import React, { useState, useEffect, useCallback } from "react";
import * as api from "../services/apiClient";
import { useOrg } from "../contexts/OrgContext";

interface Member {
  membershipId: string;
  role: string;
  createdAt: string;
  userId: string;
  name: string;
  email: string;
  image: string | null;
}

interface Invite {
  id: string;
  email: string;
  role: string;
  expiresAt: string;
  createdAt: string;
}

const TeamPage: React.FC = () => {
  const { currentOrg } = useOrg();
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!currentOrg) return;
    try {
      const [m, i] = await Promise.all([
        api.getOrgMembers(currentOrg.id),
        api.getInvites(currentOrg.id),
      ]);
      setMembers(m as Member[]);
      setInvites(i as Invite[]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [currentOrg]);

  useEffect(() => { refresh(); }, [refresh]);

  const handleInvite = async () => {
    if (!currentOrg) return;
    setError(null);
    setSuccessMsg(null);
    setInviting(true);
    try {
      const result = await api.createInvite(currentOrg.id, inviteEmail, inviteRole);
      setSuccessMsg(`Invite sent to ${inviteEmail}`);
      setInviteLink(`${window.location.origin}/invite/${(result as any).token}`);
      setInviteEmail("");
      setShowInvite(false);
      refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setInviting(false);
    }
  };

  const handleRevoke = async (inviteId: string) => {
    if (!currentOrg) return;
    await api.revokeInvite(currentOrg.id, inviteId);
    refresh();
  };

  const handleRemoveMember = async (userId: string) => {
    if (!currentOrg || !confirm("Remove this member from the organization?")) return;
    try {
      await api.removeMember(currentOrg.id, userId);
      refresh();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!currentOrg) return;
    try {
      await api.updateMemberRole(currentOrg.id, userId, newRole);
      refresh();
    } catch (e: any) {
      setError(e.message);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="text-slate-400 text-sm">Loading team…</div></div>;
  }

  return (
    <div className="max-w-screen-lg mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Team</h1>
          <p className="text-slate-500 mt-1">{members.length} member{members.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => setShowInvite(!showInvite)}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
        >
          {showInvite ? "Cancel" : "+ Invite Member"}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">dismiss</button>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {successMsg}
          {inviteLink && (
            <div className="mt-2 flex items-center gap-2">
              <code className="text-xs bg-green-100 px-2 py-1 rounded flex-1 truncate">{inviteLink}</code>
              <button
                onClick={() => navigator.clipboard.writeText(inviteLink)}
                className="text-xs font-medium text-green-700 hover:text-green-900"
              >
                Copy
              </button>
            </div>
          )}
          <button onClick={() => { setSuccessMsg(null); setInviteLink(null); }} className="ml-2 underline">dismiss</button>
        </div>
      )}

      {showInvite && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-6">
          <h3 className="font-semibold text-slate-800 mb-3">Invite a team member</h3>
          <div className="flex gap-3">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="colleague@company.com"
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button
              onClick={handleInvite}
              disabled={!inviteEmail || inviting}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {inviting ? "Sending…" : "Send Invite"}
            </button>
          </div>
        </div>
      )}

      {/* Members */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 divide-y divide-slate-100">
        {members.map((m) => (
          <div key={m.userId} className="px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-sm font-bold">
                {m.name?.charAt(0).toUpperCase() || m.email.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-slate-800 text-sm">{m.name || m.email}</p>
                {m.name && <p className="text-xs text-slate-400">{m.email}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RoleBadge role={m.role} />
              {m.role !== "owner" && (
                <div className="flex items-center gap-1">
                  <select
                    value={m.role}
                    onChange={(e) => handleRoleChange(m.userId, e.target.value)}
                    className="text-xs px-2 py-1 border border-slate-200 rounded focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button
                    onClick={() => handleRemoveMember(m.userId)}
                    className="text-slate-300 hover:text-red-500 transition"
                    title="Remove"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pending Invites */}
      {invites.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Pending Invites</h2>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 divide-y divide-slate-100">
            {invites.map((inv) => (
              <div key={inv.id} className="px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800 text-sm">{inv.email}</p>
                  <p className="text-xs text-slate-400">
                    Invited {new Date(inv.createdAt).toLocaleDateString()} · Expires {new Date(inv.expiresAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <RoleBadge role={inv.role} />
                  <button
                    onClick={() => handleRevoke(inv.id)}
                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                  >
                    Revoke
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamPage;

const RoleBadge: React.FC<{ role: string }> = ({ role }) => {
  const styles: Record<string, string> = {
    owner: "bg-purple-50 text-purple-700",
    admin: "bg-blue-50 text-blue-700",
    member: "bg-slate-100 text-slate-600",
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded capitalize ${styles[role] || styles.member}`}>
      {role}
    </span>
  );
};
