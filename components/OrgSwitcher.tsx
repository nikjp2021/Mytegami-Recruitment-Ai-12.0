import React, { useState, useRef, useEffect } from "react";
import { useOrg, Organization } from "../contexts/OrgContext";

const OrgSwitcher: React.FC = () => {
  const { orgs, currentOrg, switchOrg } = useOrg();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!currentOrg) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition text-sm"
      >
        <span className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded flex items-center justify-center text-xs font-bold">
          {currentOrg.name.charAt(0).toUpperCase()}
        </span>
        <span className="font-medium text-slate-700 max-w-[140px] truncate">
          {currentOrg.name}
        </span>
        <svg className={`w-4 h-4 text-slate-400 transition ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-50">
          <div className="px-3 py-2 text-xs font-medium text-slate-400 uppercase tracking-wider">
            Workspace
          </div>
          {orgs.map((org) => (
            <button
              key={org.id}
              onClick={() => {
                switchOrg(org.id);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-slate-50 transition ${
                org.id === currentOrg.id ? "bg-indigo-50 text-indigo-700" : "text-slate-700"
              }`}
            >
              <span className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${
                org.id === currentOrg.id
                  ? "bg-indigo-200 text-indigo-800"
                  : "bg-slate-100 text-slate-600"
              }`}>
                {org.name.charAt(0).toUpperCase()}
              </span>
              <span className="flex-1 text-left truncate">{org.name}</span>
              {org.id === currentOrg.id && (
                <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrgSwitcher;
