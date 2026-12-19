import { useState } from "react";

const statuses = ["Open", "Investigating", "Resolved"];
const severities = ["Low", "Medium", "High", "Critical"];
const services = ["Auth", "API Gateway", "Database", "Frontend", "Notifications", "Other"];

function IncidentModal({ incident, onClose, onSave }) {
  const [form, setForm] = useState({
    title: incident.title,
    description: incident.description,
    service: incident.service,
    severity: incident.severity,
    status: incident.status,
    resolutionNotes: incident.resolutionNotes || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const title = form.title.trim();
    const description = form.description.trim();
    const resolutionNotes = form.resolutionNotes.trim();

    if (title.length < 3 || title.length > 120) {
      setError("Title must be between 3 and 120 characters.");
      return;
    }
    if (description.length < 10 || description.length > 1000) {
      setError("Description must be between 10 and 1000 characters.");
      return;
    }
    if (form.status === "Resolved" && !resolutionNotes) {
      setError("Resolution notes are required when marking an incident as Resolved.");
      return;
    }

    setSaving(true);
    try {
      await onSave(incident._id, {
        title,
        description,
        service: form.service,
        severity: form.severity,
        status: form.status,
        resolutionNotes,
      });
      onClose();
    } catch (err) {
      setError(err.message || "Failed to update incident.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="modal-title">Update Incident</h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          {error && <p className="error-banner" role="alert">{error}</p>}

          <label>
            Title
            <input name="title" value={form.title} onChange={handleChange} required />
          </label>

          <div className="modal-row">
            <label>
              Service
              <select name="service" value={form.service} onChange={handleChange}>
                {services.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label>
              Severity
              <select name="severity" value={form.severity} onChange={handleChange}>
                {severities.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select name="status" value={form.status} onChange={handleChange}>
                {statuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Description
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Resolution Notes {form.status === "Resolved" ? "(Required)" : "(Optional)"}
            <textarea
              name="resolutionNotes"
              rows={3}
              value={form.resolutionNotes}
              onChange={handleChange}
              placeholder="Document root cause and fix..."
              required={form.status === "Resolved"}
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default IncidentModal;
