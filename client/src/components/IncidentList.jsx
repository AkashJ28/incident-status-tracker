function formatRelative(isoString) {
  if (!isoString) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function formatExact(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function IncidentList({
  incidents,
  loading,
  hasActiveFilters,
  onClearFilters,
  onFocusForm,
  onSelect,
  onQuickInvestigate,
  onResolve,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner" aria-hidden="true" />
        <p>Syncing incident stream...</p>
      </div>
    );
  }

  if (incidents.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">◇</div>
        <p className="empty-state__title">
          {hasActiveFilters ? "No incidents match this query" : "No incidents in log"}
        </p>
        <p className="empty-state__subtitle">
          {hasActiveFilters
            ? "Adjust your filters or reset to inspect all logged incidents."
            : "All tracked services are running smoothly. Use the dispatch panel to report an incident."}
        </p>
        <div className="empty-state__actions">
          {hasActiveFilters ? (
            <button type="button" className="btn-ghost" onClick={onClearFilters}>
              Reset filters
            </button>
          ) : (
            <button type="button" className="btn-accent" onClick={onFocusForm}>
              Report first incident
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="stream-header">
        <span className="section-eyebrow">LIVE FEED</span>
        <span className="stream-count">
          {incidents.length} {incidents.length === 1 ? "RECORD" : "RECORDS"}
        </span>
      </div>

      <ul className="incident-list">
        {incidents.map((incident) => {
          const shortId = `INC-${incident._id.slice(-5).toUpperCase()}`;
          const sevClass = incident.severity.toLowerCase();
          const statusClass = incident.status.toLowerCase();

          return (
            <li key={incident._id} className={`incident-row incident-row--${sevClass}`}>
              <div className="incident-row__top">
                <div className="incident-row__title-group">
                  <div className="incident-id-row">
                    <span className="incident-id">{shortId}</span>
                    <span className="service-chip">{incident.service}</span>
                    <span className="timestamp" title={formatExact(incident.createdAt)}>
                      Opened {formatRelative(incident.createdAt)}
                    </span>
                    {incident.resolvedAt && (
                      <span className="timestamp timestamp--resolved" title={formatExact(incident.resolvedAt)}>
                        • Resolved {formatRelative(incident.resolvedAt)}
                      </span>
                    )}
                  </div>
                  <h3 className="incident-title">{incident.title}</h3>
                </div>

                <div className="badge-group">
                  <span className={`sev-badge sev-badge--${sevClass}`}>
                    <span className="sev-dot" aria-hidden="true" />
                    {incident.severity}
                  </span>
                  <span className={`status-badge status-badge--${statusClass}`}>
                    {incident.status}
                  </span>
                </div>
              </div>

              <p className="incident-description">{incident.description}</p>

              {incident.status === "Resolved" && incident.resolutionNotes && (
                <div className="resolution-log">
                  <span className="resolution-log__tag">RESOLUTION</span>
                  <span>{incident.resolutionNotes}</span>
                </div>
              )}

              <div className="incident-row__footer">
                <div className="incident-actions__primary">
                  {incident.status === "Open" && (
                    <button
                      type="button"
                      className="btn-subtle btn-sm"
                      onClick={() => onQuickInvestigate(incident)}
                    >
                      Investigate
                    </button>
                  )}
                  {incident.status !== "Resolved" && (
                    <button
                      type="button"
                      className="btn-resolve btn-sm"
                      onClick={() => onResolve(incident)}
                    >
                      Resolve
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-ghost btn-sm"
                    onClick={() => onSelect(incident)}
                  >
                    Edit
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-delete btn-sm"
                  onClick={() => onDelete(incident)}
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default IncidentList;
