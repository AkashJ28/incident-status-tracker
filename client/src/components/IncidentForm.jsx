import { useState } from "react";

const services = ["Auth", "API Gateway", "Database", "Frontend", "Notifications", "Other"];
const severities = ["Low", "Medium", "High", "Critical"];
const initialForm = { title: "", service: "", severity: "Medium", description: "" };

function validate(form) {
  const errors = {};
  const title = form.title.trim();
  const description = form.description.trim();

  if (!title) errors.title = "Title is required.";
  else if (title.length < 3) errors.title = "Title must be at least 3 characters.";
  else if (title.length > 120) errors.title = "Title must be no more than 120 characters.";

  if (!form.service) errors.service = "Service is required.";
  else if (!services.includes(form.service)) errors.service = "Select a valid service.";

  if (!form.severity) errors.severity = "Severity is required.";
  else if (!severities.includes(form.severity)) errors.severity = "Select a valid severity.";

  if (!description) errors.description = "Description is required.";
  else if (description.length < 10) errors.description = "Description must be at least 10 characters.";
  else if (description.length > 1000) errors.description = "Description must be no more than 1000 characters.";

  return errors;
}

function IncidentForm({ onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "", form: "" }));
  };

  const handleSeveritySelect = (severity) => {
    setForm((current) => ({ ...current, severity }));
    setErrors((current) => ({ ...current, severity: "", form: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        service: form.service,
        severity: form.severity,
        description: form.description.trim(),
      });
      setForm(initialForm);
      setErrors({});
    } catch (error) {
      setErrors({ form: error.message || "Unable to create the incident." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="incident-form" onSubmit={handleSubmit} noValidate>
      <div className="panel-top-header">
        <div>
          <span className="section-eyebrow">NEW DISPATCH</span>
          <h2>Report an Incident</h2>
        </div>
        <span className="panel-badge">OPEN ON SUBMIT</span>
      </div>

      {errors.form && <p className="error-inline-banner" role="alert">{errors.form}</p>}

      <div className="form-field">
        <div className="label-row">
          <label htmlFor="incident-title">Incident Title</label>
          <span className="mono-counter">{form.title.trim().length}/120</span>
        </div>
        <input
          id="incident-title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g., Auth token validation failing"
          minLength={3}
          maxLength={120}
          required
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "incident-title-error" : undefined}
        />
        {errors.title && <p id="incident-title-error" className="field-error" role="alert">{errors.title}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="incident-service">Affected Service</label>
        <select
          id="incident-service"
          name="service"
          value={form.service}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errors.service)}
          aria-describedby={errors.service ? "incident-service-error" : undefined}
        >
          <option value="">Select affected service...</option>
          {services.map((service) => (
            <option key={service} value={service}>{service}</option>
          ))}
        </select>
        {errors.service && <p id="incident-service-error" className="field-error" role="alert">{errors.service}</p>}
      </div>

      <div className="form-field">
        <label>Severity Level</label>
        <div className="severity-selector" role="radiogroup" aria-label="Severity Level">
          {severities.map((level) => {
            const active = form.severity === level;
            return (
              <button
                key={level}
                type="button"
                role="radio"
                aria-checked={active}
                className={`sev-pill sev-pill--${level.toLowerCase()}${active ? " is-active" : ""}`}
                onClick={() => handleSeveritySelect(level)}
              >
                <span className="sev-dot" aria-hidden="true" />
                {level}
              </button>
            );
          })}
        </div>
        {errors.severity && <p className="field-error" role="alert">{errors.severity}</p>}
      </div>

      <div className="form-field">
        <div className="label-row">
          <label htmlFor="incident-description">Impact &amp; Symptoms</label>
          <span className="mono-counter">{form.description.trim().length}/1000</span>
        </div>
        <textarea
          id="incident-description"
          name="description"
          rows={4}
          value={form.description}
          onChange={handleChange}
          placeholder="Describe observed errors, affected endpoints, and customer impact..."
          minLength={10}
          maxLength={1000}
          required
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "incident-description-error" : undefined}
        />
        {errors.description && (
          <p id="incident-description-error" className="field-error" role="alert">{errors.description}</p>
        )}
      </div>

      <button type="submit" className="btn-accent btn-full" disabled={submitting}>
        {submitting ? "Dispatching..." : "+ Dispatch Incident"}
      </button>
    </form>
  );
}

export default IncidentForm;
