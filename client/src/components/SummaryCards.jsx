const cards = [
  { key: "total", label: "Total", tone: "neutral" },
  { key: "open", label: "Open", tone: "open" },
  { key: "investigating", label: "Investigating", tone: "investigating" },
  { key: "critical", label: "Critical", tone: "critical" },
  { key: "resolved", label: "Resolved", tone: "resolved" },
];

function SummaryCards({ summary }) {
  return (
    <section className="summary-grid" aria-label="Incident summary">
      {cards.map(({ key, label, tone }) => (
        <article key={key} className={`summary-card summary-card--${tone}`}>
          <span className="summary-label">{label}</span>
          <strong className="summary-value">{summary?.[key] ?? 0}</strong>
        </article>
      ))}
    </section>
  );
}

export default SummaryCards;
