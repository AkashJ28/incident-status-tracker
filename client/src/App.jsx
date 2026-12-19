import { useCallback, useEffect, useState } from "react";
import FilterBar from "./components/FilterBar";
import IncidentForm from "./components/IncidentForm";
import IncidentList from "./components/IncidentList";
import IncidentModal from "./components/IncidentModal";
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

function App() {
  const [incidents, setIncidents] = useState([]);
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
  const [selectedIncident, setSelectedIncident] = useState(null);

  const loadData = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const [incidentData, summaryData] = await Promise.all([
        fetchIncidents(activeFilters),
        fetchSummary(),
      ]);
      setIncidents(incidentData);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message || "Failed to load incidents.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(filters);
  }, [filters, loadData]);

  const handleCreate = async (payload) => {
    await createIncident(payload);
    await loadData(filters);
  };

  const handleUpdate = async (id, payload) => {
    await updateIncident(id, payload);
    await loadData(filters);
  };

  const handleDelete = async (incident) => {
    const confirmed = window.confirm(`Delete incident "${incident.title}"?`);
    if (!confirmed) return;

    setError("");
    try {
      await deleteIncident(incident._id);
      await loadData(filters);
    } catch (err) {
      setError(err.message || "Failed to delete incident.");
    }
  };

  const hasActiveFilters = Object.values(filters).some((value) => value.trim() !== "");

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Incident &amp; Service Status Tracker</h1>
          <p className="app-subtitle">
            Track active outages, triage severity, and document resolutions.
          </p>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-secondary" onClick={() => loadData(filters)}>
            Retry
          </button>
        </div>
      )}

      <SummaryCards summary={summary} />

      <main className="main-grid">
        <aside className="form-panel">
          <IncidentForm onSubmit={handleCreate} />
        </aside>

        <section className="list-panel">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            onClear={() => setFilters(initialFilters)}
          />
          <IncidentList
            incidents={incidents}
            loading={loading}
            hasActiveFilters={hasActiveFilters}
            onSelect={setSelectedIncident}
            onDelete={handleDelete}
          />
        </section>
      </main>

      {selectedIncident && (
        <IncidentModal
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onSave={handleUpdate}
        />
      )}
    </div>
  );
}

export default App;
