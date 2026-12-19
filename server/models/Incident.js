const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },
    service: {
      type: String,
      required: true,
      enum: ["Auth", "API Gateway", "Database", "Frontend", "Notifications", "Other"],
    },
    severity: {
      type: String,
      required: true,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },
    status: {
      type: String,
      required: true,
      enum: ["Open", "Investigating", "Resolved"],
      default: "Open",
    },
    resolutionNotes: {
      type: String,
      trim: true,
      default: "",
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

incidentSchema.index({ status: 1, severity: 1, service: 1 });
incidentSchema.index({ createdAt: -1 });

incidentSchema.pre("validate", function validateResolution(next) {
  if (this.status === "Resolved" && !(this.resolutionNotes || "").trim()) {
    this.invalidate(
      "resolutionNotes",
      "Resolution notes are required when marking an incident as Resolved",
    );
  }

  if (this.isModified("status")) {
    if (this.status === "Resolved" && !this.resolvedAt) {
      this.resolvedAt = new Date();
    } else if (this.status !== "Resolved") {
      this.resolvedAt = null;
    }
  }

  next();
});

module.exports = mongoose.model("Incident", incidentSchema);
