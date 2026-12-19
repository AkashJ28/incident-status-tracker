const Incident = require("../models/Incident");
const incidentFields = ["title", "description", "service", "severity", "status", "resolutionNotes"];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getIncidentFields = (body = {}) =>
  Object.fromEntries(
    incidentFields
      .filter((field) => Object.prototype.hasOwnProperty.call(body, field))
      .map((field) => [field, body[field]]),
  );

const getIncidents = async (req, res, next) => {
  try {
    const filter = {};
    const { status, severity, service, search } = req.query;

    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (service) filter.service = service;
    if (typeof search === "string" && search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    const data = await Incident.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return next(error);
  }
};

const getIncidentSummary = async (req, res, next) => {
  try {
    const [summary = { total: 0, open: 0, investigating: 0, resolved: 0, critical: 0 }] =
      await Incident.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            open: { $sum: { $cond: [{ $eq: ["$status", "Open"] }, 1, 0] } },
            investigating: {
              $sum: { $cond: [{ $eq: ["$status", "Investigating"] }, 1, 0] },
            },
            resolved: { $sum: { $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0] } },
            critical: { $sum: { $cond: [{ $eq: ["$severity", "Critical"] }, 1, 0] } },
          },
        },
        { $project: { _id: 0, total: 1, open: 1, investigating: 1, resolved: 1, critical: 1 } },
      ]);

    return res.status(200).json({ success: true, data: summary });
  } catch (error) {
    return next(error);
  }
};

const getIncidentById = async (req, res, next) => {
  try {
    const data = await Incident.findById(req.params.id);
    if (!data) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const createIncident = async (req, res, next) => {
  try {
    const data = await Incident.create(getIncidentFields(req.body));
    return res.status(201).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const updateIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    const wasResolved = incident.status === "Resolved";
    const updates = getIncidentFields(req.body);
    const willResolve = updates.status === "Resolved" || (!updates.status && wasResolved);
    const notes = Object.prototype.hasOwnProperty.call(updates, "resolutionNotes")
      ? updates.resolutionNotes
      : incident.resolutionNotes;

    if (willResolve && (typeof notes !== "string" || !notes.trim())) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: ["Resolution notes are required when marking an incident as Resolved"],
      });
    }

    if (updates.status === "Resolved" && !wasResolved) {
      updates.resolvedAt = new Date();
    } else if (updates.status && updates.status !== "Resolved") {
      updates.resolvedAt = null;
    }

    Object.assign(incident, updates);
    const data = await incident.save();
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const deleteIncident = async (req, res, next) => {
  try {
    const data = await Incident.findByIdAndDelete(req.params.id);
    if (!data) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    return res.status(200).json({ success: true, message: "Incident deleted" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getIncidents,
  getIncidentSummary,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
};
