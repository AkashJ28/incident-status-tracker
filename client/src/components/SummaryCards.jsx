const cards = [
  { key: "total", label: "ALL LOGGED", tone: "neutral", filter: null },
  { key: "open", label: "OPEN", tone: "open", filter: { status: "Open" } },
  { key: "investigating", label: "INVESTIGATING", tone: "investigating", filter: { status: "Investigating" } },
  { key: "critical", label: "CRITICAL", tone: "critical", filter: { severity: "Critical" } },
  { key: "resolved", label: "RESOLVED", tone: "resolved", filter: { status: "Resolved" } },
];

function SummaryCards({ summary, activeFilters, onQuickFilter }) {
  const isCardActive = (card) => {
    if (!card.filter) {
      return (
        !activeFilters.status &&
        !activeFilters.severity &&
        !activeFilters.service &&
        !activeFilters.search
      );
    }
    const [filterKey, filterVal] = Object.entries(card.filter)[0];
    return activeFilters[filterKey] === filterVal;
  };

  const total = summary?.total || 0;
  const resolved = summary?.resolved || 0;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 100;

  return (
    <section className="telemetry-strip" aria-label="Incident summary">
      <div className="telemetry-cells">
        {cards.map((card) => {
          const active = isCardActive(card);
          return (
            <button
              key={card.key}
              type="button"
              className={`telemetry-cell telemetry-cell--${card.tone}${active ? " is-active" : ""}`}
              onClick={() => onQuickFilter(card.filter)}
              aria-pressed={active}
            >
              <span className="telemetry-label">{card.label}</span>
              <strong className="telemetry-value">{summary?.[card.key] ?? 0}</strong>
            </button>
          );
        })}
      </div>

      <div className="telemetry-progress" title={`${resolutionRate}% resolved`}>
        <div className="telemetry-progress__bar" style={{ width: `${resolutionRate}%` }} />
      </div>
    </section>
  );
}

export default SummaryCards;
