import React, { useState, useEffect } from "react";
import * as api from "../services/apiClient";
import { useAuth } from "../contexts/AuthContext";
import { useOrg } from "../contexts/OrgContext";
import { BrainCircuitIcon } from "../constants";

const InviteAcceptPage: React.FC<{ token: string }> = ({ token }) => {
  const { user } = useAuth();
  const { refreshOrgs, switchOrg } = useOrg();
  const [invite, setInvite] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    api.viewInvite(token)
      .then(setInvite)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  const handleAccept = async () => {
    setAccepting(true);
    setError(null);
    try {
      const org = await api.acceptInvite(token);
      await refreshOrgs();
      switchOrg((org as any).id);
      setAccepted(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setAccepting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-400">Loading invite…</div>
      </div>
    );
  }

  if (accepted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <div className="text-4xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-slate-800">Welcome to {invite?.orgName}!</h1>
          <p className="text-slate-500 mt-2">You've joined the team. Redirecting…</p>
        </div>
      </div>
    );
  }

  if (error && !invite) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <div className="text-4xl mb-4">😔</div>
          <h1 className="text-2xl font-bold text-slate-800">Invalid Invite</h1>
          <p className="text-slate-500 mt-2">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <BrainCircuitIcon className="h-12 w-12 text-indigo-600 mx-auto mb-3" />
          <h1 className="text-3xl font-bold text-slate-800">You're Invited!</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
            {invite?.orgName?.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-xl font-semibold text-slate-800">{invite?.orgName}</h2>
          <p className="text-slate-500 mt-1">
            You've been invited to join as <span className="font-medium capitalize">{invite?.role}</span>
          </p>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {!user ? (
            <div className="mt-6">
              <p className="text-sm text-slate-500 mb-4">Sign in or create an account to accept this invite.</p>
              <a
                href="/"
                className="inline-block w-full py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition"
              >
                Sign In / Register
              </a>
            </div>
          ) : (
            <button
              onClick={handleAccept}
              disabled={accepting}
              className="mt-6 w-full py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {accepting ? "Joining…" : "Accept Invite"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InviteAcceptPage;
