import { useCallback, useEffect, useState } from "react";
import FilterBar from "./components/FilterBar";
import IncidentForm from "./components/IncidentForm";
import IncidentList from "./components/IncidentList";
import IncidentModal from "./components/IncidentModal";
import ServiceHealthStrip from "./components/ServiceHealthStrip";
import SummaryCards from "./components/SummaryCards";
import {
  createIncident,
  deleteIncident,
  fetchIncidents,
  fetchSummary,
  updateIncident,
} from "./services/api";
import "./App.css";

const initialFilters = { status: "", severity: "", service: "", search: "" };

function getSystemStatus(summary) {
  const activeCount = (summary.open || 0) + (summary.investigating || 0);
  if ((summary.critical || 0) > 0 && activeCount > 0) {
    return { tone: "critical", label: "CRITICAL OUTAGE" };
  }
  if (activeCount > 0) {
    return {
      tone: "warn",
      label: `${activeCount} ACTIVE ${activeCount === 1 ? "INCIDENT" : "INCIDENTS"}`,
    };
  }
  return { tone: "ok", label: "ALL SYSTEMS OPERATIONAL" };
}

function App() {
  const [incidents, setIncidents] = useState([]);
  const [allIncidents, setAllIncidents] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    open: 0,
    investigating: 0,
    resolved: 0,
    critical: 0,
  });
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalState, setModalState] = useState({ incident: null, initialStatus: null });

  const loadData = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    const filtering = Object.values(activeFilters).some((v) => v.trim() !== "");

    try {
      const [incidentData, summaryData, unfilteredData] = await Promise.all([
        fetchIncidents(activeFilters),
        fetchSummary(),
        filtering ? fetchIncidents(initialFilters) : Promise.resolve(null),
      ]);
      setIncidents(incidentData);
      setSummary(summaryData);
      setAllIncidents(filtering ? unfilteredData : incidentData);
    } catch (err) {
      setError(err.message || "Failed to load incidents.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(filters);
  }, [filters, loadData]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleQuickFilter = (cardFilter) => {
    if (!cardFilter) {
      setFilters(initialFilters);
      return;
    }
    const [key, val] = Object.entries(cardFilter)[0];
    setFilters((prev) =>
      prev[key] === val ? initialFilters : { ...initialFilters, [key]: val },
    );
  };

  const handleSelectService = (service) => {
    setFilters((prev) => ({ ...prev, service }));
  };

  const handleFocusForm = () => {
    const titleInput = document.getElementById("incident-title");
    if (titleInput) {
      titleInput.scrollIntoView({ behavior: "smooth", block: "center" });
      titleInput.focus();
    }
  };

  const handleCreate = async (payload) => {
    await createIncident(payload);
    await loadData(filters);
    setNotice("Incident dispatched to stream.");
  };

  const handleUpdate = async (id, payload) => {
    await updateIncident(id, payload);
    await loadData(filters);
    setNotice(payload.status === "Resolved" ? "Incident marked as resolved." : "Incident updated.");
  };

  const handleQuickInvestigate = async (incident) => {
    setError("");
    try {
      await updateIncident(incident._id, { status: "Investigating" });
      await loadData(filters);
      setNotice(`INC-${incident._id.slice(-5).toUpperCase()} moved to Investigating.`);
    } catch (err) {
      setError(err.message || "Failed to update incident status.");
    }
  };

  const handleDelete = async (incident) => {
    const confirmed = window.confirm(`Delete incident "${incident.title}"?`);
    if (!confirmed) return;

    setError("");
    try {
      await deleteIncident(incident._id);
      await loadData(filters);
      setNotice("Incident removed from log.");
    } catch (err) {
      setError(err.message || "Failed to delete incident.");
    }
  };

  const hasActiveFilters = Object.values(filters).some((value) => value.trim() !== "");
  const systemStatus = getSystemStatus(summary);

  return (
    <div className="app-shell">
      <header className="command-header">
        <div className="command-header__inner">
          <div className="brand">
            <div className="brand-emblem" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 12h4l2.5-6 4 12 2.5-6H21"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <div className="brand-title-row">
                <h1>Incident Console</h1>
                <span className="env-tag">PROD-OPS</span>
              </div>
              <p className="brand-subtitle">
                Service telemetry, incident reporting, and post-mortem tracking
              </p>
            </div>
          </div>

          <div className="header-actions">
            <div className={`system-pill system-pill--${systemStatus.tone}`} role="status">
              <span className={`pulse-dot pulse-dot--${systemStatus.tone}`} aria-hidden="true" />
              <span>{systemStatus.label}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="console-container">
        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button type="button" className="btn-ghost btn-sm" onClick={() => loadData(filters)}>
              Retry
            </button>
          </div>
        )}

        {notice && (
          <div className="notice-toast" role="status">
            <span className="notice-dot" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        <ServiceHealthStrip
          allIncidents={allIncidents}
          activeService={filters.service}
          onSelectService={handleSelectService}
        />

        <SummaryCards
          summary={summary}
          activeFilters={filters}
          onQuickFilter={handleQuickFilter}
        />

        <div className="command-workspace">
          <aside className="dispatch-surface" aria-label="Report new incident">
            <IncidentForm onSubmit={handleCreate} />
          </aside>

          <section className="stream-surface" aria-label="Incident monitoring stream">
            <div className="panel-top-header">
              <div>
                <span className="section-eyebrow">MONITORING</span>
                <h2>Incident Stream</h2>
              </div>
            </div>

            <FilterBar
              filters={filters}
              onChange={setFilters}
              onClear={() => setFilters(initialFilters)}
              hasActiveFilters={hasActiveFilters}
            />

            <IncidentList
              incidents={incidents}
              loading={loading}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={() => setFilters(initialFilters)}
              onFocusForm={handleFocusForm}
              onSelect={(incident) => setModalState({ incident, initialStatus: null })}
              onQuickInvestigate={handleQuickInvestigate}
              onResolve={(incident) => setModalState({ incident, initialStatus: "Resolved" })}
              onDelete={handleDelete}
            />
          </section>
        </div>
      </main>

      {modalState.incident && (
        <IncidentModal
          incident={modalState.incident}
          initialStatus={modalState.initialStatus}
          onClose={() => setModalState({ incident: null, initialStatus: null })}
          onSave={handleUpdate}
        />
      )}
    </div>
  );
}

export default App;
