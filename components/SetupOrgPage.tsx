import React, { useState, FormEvent } from "react";
import { useOrg } from "../contexts/OrgContext";
import { BrainCircuitIcon } from "../constants";

const SetupOrgPage: React.FC = () => {
  const { createOrg } = useOrg();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await createOrg(name.trim());
    } catch (err: any) {
      setError(err.message || "Failed to create organization");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <BrainCircuitIcon className="h-12 w-12 text-indigo-600 mx-auto mb-3" />
          <h1 className="text-3xl font-bold text-slate-800">Welcome to MyTegami</h1>
          <p className="text-slate-500 mt-2">Set up your organization to get started</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-1">Create your workspace</h2>
          <p className="text-sm text-slate-500 mb-6">
            This is your team's workspace. You can invite team members after setup.
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="orgName" className="block text-sm font-medium text-slate-700 mb-1">
                Organization Name
              </label>
              <input
                id="orgName"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                placeholder="e.g. Acme Corp, My Startup"
              />
            </div>

            <button
              type="submit"
              disabled={loading || name.trim().length < 2}
              className="w-full py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition disabled:opacity-50"
            >
              {loading ? "Creating…" : "Create Workspace"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SetupOrgPage;
