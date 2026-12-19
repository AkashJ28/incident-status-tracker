const statuses = ["Open", "Investigating", "Resolved"];
const severities = ["Low", "Medium", "High", "Critical"];
const services = ["Auth", "API Gateway", "Database", "Frontend", "Notifications", "Other"];

function FilterBar({ filters, onChange, onClear, hasActiveFilters }) {
  const handleChange = (event) => {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  };

  return (
    <section className="filter-bar" aria-label="Filter incidents">
      <div className="search-box">
        <svg className="search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M17.5 17.5L13.875 13.875M15.833 9.167a6.667 6.667 0 1 1-13.333 0 6.667 6.667 0 0 1 13.333 0Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <input
          aria-label="Search incidents"
          type="search"
          name="search"
          value={filters.search}
          onChange={handleChange}
          placeholder="Filter by title, keyword, or symptom..."
        />
      </div>

      <div className="filter-controls">
        <select aria-label="Filter by status" name="status" value={filters.status} onChange={handleChange}>
          <option value="">Status: All</option>
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>

        <select aria-label="Filter by severity" name="severity" value={filters.severity} onChange={handleChange}>
          <option value="">Severity: All</option>
          {severities.map((severity) => (
            <option key={severity} value={severity}>{severity}</option>
          ))}
        </select>

        <select aria-label="Filter by service" name="service" value={filters.service} onChange={handleChange}>
          <option value="">Service: All</option>
          {services.map((service) => (
            <option key={service} value={service}>{service}</option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn-clear" onClick={onClear}>
            Reset
          </button>
        )}
      </div>
    </section>
  );
}

export default FilterBar;
