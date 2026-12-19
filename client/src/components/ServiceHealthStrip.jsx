const SERVICES = [
  "Auth",
  "API Gateway",
  "Database",
  "Frontend",
  "Notifications",
  "Other",
];

function computeServiceState(serviceName, allIncidents) {
  const active = allIncidents.filter(
    (inc) => inc.service === serviceName && inc.status !== "Resolved",
  );
  if (active.length === 0) {
    return { tone: "ok", label: "Operational", count: 0 };
  }
  const hasCritical = active.some((inc) => inc.severity === "Critical");
  if (hasCritical) {
    return { tone: "critical", label: "Major Outage", count: active.length };
  }
  return { tone: "warn", label: "Degraded", count: active.length };
}

function ServiceHealthStrip({ allIncidents, activeService, onSelectService }) {
  return (
    <section className="service-strip" aria-label="Service health overview">
      <div className="section-label-row">
        <span className="section-eyebrow">SERVICE MATRIX</span>
        <span className="section-hint">Click a service to filter incidents</span>
      </div>

      <div className="service-grid">
        {SERVICES.map((service) => {
          const state = computeServiceState(service, allIncidents);
          const isSelected = activeService === service;

          return (
            <button
              key={service}
              type="button"
              className={`service-tile service-tile--${state.tone}${isSelected ? " is-selected" : ""}`}
              onClick={() => onSelectService(isSelected ? "" : service)}
              aria-pressed={isSelected}
            >
              <div className="service-tile__top">
                <span className="service-tile__name">{service}</span>
                <span className={`pulse-dot pulse-dot--${state.tone}`} aria-hidden="true" />
              </div>
              <div className="service-tile__bottom">
                <span className="service-tile__status">{state.label}</span>
                {state.count > 0 && (
                  <span className="service-tile__count">{state.count} active</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default ServiceHealthStrip;
