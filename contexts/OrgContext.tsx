import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import * as api from "../services/apiClient";

export interface Organization {
  id: string;
  name: string;
  slug: string;
  role: string;
  createdAt: string;
}

interface OrgContextValue {
  orgs: Organization[];
  currentOrg: Organization | null;
  loading: boolean;
  switchOrg: (orgId: string) => void;
  refreshOrgs: () => Promise<void>;
  createOrg: (name: string) => Promise<Organization>;
}

const OrgContext = createContext<OrgContextValue | null>(null);

const ORG_STORAGE_KEY = "mytegami_current_org";

export function OrgProvider({ children }: { children: ReactNode }) {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshOrgs = useCallback(async () => {
    try {
      const data = await api.getOrgs();
      setOrgs(data);

      const savedOrgId = localStorage.getItem(ORG_STORAGE_KEY);
      const found = data.find((o: Organization) => o.id === savedOrgId);

      if (found) {
        setCurrentOrg(found);
      } else if (data.length > 0) {
        setCurrentOrg(data[0]);
        localStorage.setItem(ORG_STORAGE_KEY, data[0].id);
      } else {
        setCurrentOrg(null);
      }
    } catch {
      setOrgs([]);
      setCurrentOrg(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshOrgs();
  }, [refreshOrgs]);

  const switchOrg = useCallback((orgId: string) => {
    const org = orgs.find((o) => o.id === orgId);
    if (org) {
      setCurrentOrg(org);
      localStorage.setItem(ORG_STORAGE_KEY, orgId);
    }
  }, [orgs]);

  const createOrg = useCallback(async (name: string) => {
    const org = await api.createOrg(name);
    await refreshOrgs();
    switchOrg(org.id);
    return org;
  }, [refreshOrgs, switchOrg]);

  return (
    <OrgContext.Provider value={{ orgs, currentOrg, loading, switchOrg, refreshOrgs, createOrg }}>
      {children}
    </OrgContext.Provider>
  );
}

export function useOrg(): OrgContextValue {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error("useOrg must be used inside <OrgProvider>");
  return ctx;
}
