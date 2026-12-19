function formatDate(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function IncidentList({ incidents, loading, hasActiveFilters, onSelect, onDelete }) {
  if (loading) {
    return <p className="state-message">Loading incidents...</p>;
  }

  if (incidents.length === 0) {
    return (
      <p className="state-message">
        {hasActiveFilters
          ? "No incidents match your current filters."
          : "No incidents reported yet. Use the form to log the first one."}
      </p>
    );
  }

  return (
    <ul className="incident-list">
      {incidents.map((incident) => (
        <li key={incident._id} className="incident-card">
          <div className="incident-card__top">
            <div>
              <h3 className="incident-title">{incident.title}</h3>
              <p className="incident-meta">
                <span className="service-tag">{incident.service}</span>
                <span>Reported {formatDate(incident.createdAt)}</span>
                {incident.resolvedAt && <span>Resolved {formatDate(incident.resolvedAt)}</span>}
              </p>
            </div>
            <div className="badge-group">
              <span className={`badge badge--severity-${incident.severity.toLowerCase()}`}>
                {incident.severity}
              </span>
              <span className={`badge badge--status-${incident.status.toLowerCase()}`}>
                {incident.status}
              </span>
            </div>
          </div>

          <p className="incident-description">{incident.description}</p>

          {incident.status === "Resolved" && incident.resolutionNotes && (
            <p className="incident-resolution">
              <strong>Resolution:</strong> {incident.resolutionNotes}
            </p>
          )}

          <div className="incident-actions">
            <button type="button" className="btn-secondary" onClick={() => onSelect(incident)}>
              View / Update
            </button>
            <button type="button" className="btn-danger" onClick={() => onDelete(incident)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default IncidentList;
