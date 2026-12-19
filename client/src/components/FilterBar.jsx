const statuses = ["Open", "Investigating", "Resolved"];
const severities = ["Low", "Medium", "High", "Critical"];
const services = ["Auth", "API Gateway", "Database", "Frontend", "Notifications", "Other"];

function FilterBar({ filters, onChange, onClear }) {
  const handleChange = (event) => {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  };

  return (
    <section aria-label="Filter incidents">
      <label>
        Status
        <select name="status" value={filters.status} onChange={handleChange}>
          <option value="">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </label>

      <label>
        Severity
        <select name="severity" value={filters.severity} onChange={handleChange}>
          <option value="">All severities</option>
          {severities.map((severity) => (
            <option key={severity} value={severity}>{severity}</option>
          ))}
        </select>
      </label>

      <label>
        Service
        <select name="service" value={filters.service} onChange={handleChange}>
          <option value="">All services</option>
          {services.map((service) => (
            <option key={service} value={service}>{service}</option>
          ))}
        </select>
      </label>

      <label>
        Search
        <input
          type="search"
          name="search"
          value={filters.search}
          onChange={handleChange}
          placeholder="Search title or description"
        />
      </label>

      <button type="button" onClick={onClear}>Clear Filters</button>
    </section>
  );
}

export default FilterBar;
