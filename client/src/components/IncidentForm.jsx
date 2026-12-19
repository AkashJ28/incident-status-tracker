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
    setErrors((current) => ({ ...current, [name]: "" }));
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
    <form onSubmit={handleSubmit} noValidate>
      <h2>Report an incident</h2>
      {errors.form && <p role="alert">{errors.form}</p>}

      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          minLength={3}
          maxLength={120}
          required
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "incident-title-error" : undefined}
        />
      </label>
      {errors.title && <p id="incident-title-error" role="alert">{errors.title}</p>}

      <label>
        Service
        <select
          name="service"
          value={form.service}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errors.service)}
          aria-describedby={errors.service ? "incident-service-error" : undefined}
        >
          <option value="">Select a service</option>
          {services.map((service) => (
            <option key={service} value={service}>{service}</option>
          ))}
        </select>
      </label>
      {errors.service && <p id="incident-service-error" role="alert">{errors.service}</p>}

      <label>
        Severity
        <select
          name="severity"
          value={form.severity}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errors.severity)}
          aria-describedby={errors.severity ? "incident-severity-error" : undefined}
        >
          {severities.map((severity) => (
            <option key={severity} value={severity}>{severity}</option>
          ))}
        </select>
      </label>
      {errors.severity && <p id="incident-severity-error" role="alert">{errors.severity}</p>}

      <label>
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          minLength={10}
          maxLength={1000}
          required
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "incident-description-error" : undefined}
        />
      </label>
      {errors.description && <p id="incident-description-error" role="alert">{errors.description}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : "Create Incident"}
      </button>
    </form>
  );
}

export default IncidentForm;
