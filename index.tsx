import React from "react";
import ReactDOM from "react-dom/client";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { OrgProvider, useOrg } from "./contexts/OrgContext";
import AuthPage from "./components/AuthPage";
import SetupOrgPage from "./components/SetupOrgPage";
import InviteAcceptPage from "./components/InviteAcceptPage";
import App from "./App";

function AppRouter() {
  const { user, loading: authLoading } = useAuth();
  const { currentOrg, loading: orgLoading } = useOrg();

  // Check if we're on an invite page
  const inviteMatch = window.location.pathname.match(/^\/invite\/(.+)$/);
  const inviteToken = inviteMatch ? inviteMatch[1] : null;

  if (inviteToken) {
    return <InviteAcceptPage token={inviteToken} />;
  }

  if (authLoading || (user && orgLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-400 text-sm">Loading…</div>
      </div>
    );
  }

  if (!user) return <AuthPage />;
  if (!currentOrg) return <SetupOrgPage />;

  return <App />;
}

function Root() {
  return <AppRouter />;
}

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Could not find root element");

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <AuthProvider>
      <OrgProvider>
        <Root />
      </OrgProvider>
    </AuthProvider>
  </React.StrictMode>
);
