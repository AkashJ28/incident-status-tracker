import { useEffect, useState } from "react";

const statuses = ["Open", "Investigating", "Resolved"];
const severities = ["Low", "Medium", "High", "Critical"];
const services = ["Auth", "API Gateway", "Database", "Frontend", "Notifications", "Other"];

function IncidentModal({ incident, initialStatus, onClose, onSave }) {
  const [form, setForm] = useState({
    title: incident.title,
    description: incident.description,
    service: incident.service,
    severity: incident.severity,
    status: initialStatus || incident.status,
    resolutionNotes: incident.resolutionNotes || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, saving]);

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

  const shortId = `INC-${incident._id.slice(-5).toUpperCase()}`;

  return (
    <div className="modal-backdrop" role="presentation" onClick={() => !saving && onClose()}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="incident-id">{shortId}</span>
            <h2 id="modal-title">
              {initialStatus === "Resolved" ? "Resolve Incident" : "Update Incident"}
            </h2>
          </div>
          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          {error && <p className="error-inline-banner" role="alert">{error}</p>}

          <div className="form-field">
            <label htmlFor="modal-incident-title">Title</label>
            <input
              id="modal-incident-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label>Workflow Status</label>
            <div className="status-segmented" role="radiogroup" aria-label="Status">
              {statuses.map((st) => {
                const active = form.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`seg-btn seg-btn--${st.toLowerCase()}${active ? " is-active" : ""}`}
                    onClick={() => {
                      setForm((c) => ({ ...c, status: st }));
                      setError("");
                    }}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="modal-row-2">
            <div className="form-field">
              <label htmlFor="modal-service">Service</label>
              <select id="modal-service" name="service" value={form.service} onChange={handleChange}>
                {services.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="modal-severity">Severity</label>
              <select id="modal-severity" name="severity" value={form.severity} onChange={handleChange}>
                {severities.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="modal-description">Description</label>
            <textarea
              id="modal-description"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="modal-resolution-notes">
              Resolution Notes{" "}
              <span className={form.status === "Resolved" ? "tag-required" : "tag-optional"}>
                {form.status === "Resolved" ? "REQUIRED" : "OPTIONAL"}
              </span>
            </label>
            <textarea
              id="modal-resolution-notes"
              name="resolutionNotes"
              rows={3}
              value={form.resolutionNotes}
              onChange={handleChange}
              placeholder="Document root cause, mitigation, and verification..."
              autoFocus={initialStatus === "Resolved"}
              required={form.status === "Resolved"}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-accent" disabled={saving}>
              {saving ? "Saving..." : initialStatus === "Resolved" ? "Confirm Resolution" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default IncidentModal;
