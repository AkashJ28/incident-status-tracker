const express = require("express");
const {
  getIncidents,
  getIncidentSummary,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
} = require("../controllers/incidentController");
const { validateObjectId } = require("../middleware/validateRequest");

const router = express.Router();

router.get("/summary", getIncidentSummary);

router.route("/").get(getIncidents).post(createIncident);

router
  .route("/:id")
  .all(validateObjectId)
  .get(getIncidentById)
  .patch(updateIncident)
  .delete(deleteIncident);

module.exports = router;
