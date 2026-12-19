const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = require("../server");
const connectDB = require("../config/db");
const Incident = require("../models/Incident");

let server;
let baseUrl;
const createdIds = [];

test.before(async () => {
  await connectDB();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  if (createdIds.length > 0) {
    await Incident.deleteMany({ _id: { $in: createdIds } });
  }
  await mongoose.disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("GET /api/health returns ok and connected db", async () => {
  const res = await fetch(`${baseUrl}/health`);
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.status, "ok");
  assert.equal(body.db, "connected");
});

test("POST /api/incidents rejects invalid payload with 400", async () => {
  const res = await fetch(`${baseUrl}/incidents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "ab", description: "short", service: "Invalid" }),
  });
  const body = await res.json();

  assert.equal(res.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, "Validation failed");
  assert.ok(Array.isArray(body.errors) && body.errors.length > 0);
});

test("POST, GET, filter, PATCH, and DELETE incident lifecycle", async () => {
  // 1. Create valid incident
  const createRes = await fetch(`${baseUrl}/incidents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "API Gateway latency spike",
      description: "P95 latency exceeded 2500ms on /v1/orders endpoint.",
      service: "API Gateway",
      severity: "Critical",
    }),
  });
  const created = await createRes.json();

  assert.equal(createRes.status, 201);
  assert.equal(created.success, true);
  assert.equal(created.data.status, "Open");
  const incidentId = created.data._id;
  createdIds.push(incidentId);

  // 2. Get by ID
  const getOneRes = await fetch(`${baseUrl}/incidents/${incidentId}`);
  const fetched = await getOneRes.json();
  assert.equal(getOneRes.status, 200);
  assert.equal(fetched.data.title, "API Gateway latency spike");

  // 3. Filter & search
  const filterRes = await fetch(
    `${baseUrl}/incidents?service=API%20Gateway&severity=Critical&search=latency`,
  );
  const filtered = await filterRes.json();
  assert.equal(filterRes.status, 200);
  assert.ok(filtered.data.some((item) => item._id === incidentId));

  // 4. Summary endpoint
  const summaryRes = await fetch(`${baseUrl}/incidents/summary`);
  const summary = await summaryRes.json();
  assert.equal(summaryRes.status, 200);
  assert.ok(summary.data.total >= 1);
  assert.ok(summary.data.critical >= 1);

  // 5. Reject resolving without resolutionNotes
  const badResolveRes = await fetch(`${baseUrl}/incidents/${incidentId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Resolved" }),
  });
  const badResolve = await badResolveRes.json();
  assert.equal(badResolveRes.status, 400);
  assert.equal(badResolve.success, false);

  // 6. Resolve with resolutionNotes sets resolvedAt
  const resolveRes = await fetch(`${baseUrl}/incidents/${incidentId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      status: "Resolved",
      resolutionNotes: "Scaled gateway replicas and cleared stuck upstream connections.",
    }),
  });
  const resolved = await resolveRes.json();
  assert.equal(resolveRes.status, 200);
  assert.equal(resolved.data.status, "Resolved");
  assert.ok(resolved.data.resolvedAt);

  // 7. Delete incident
  const deleteRes = await fetch(`${baseUrl}/incidents/${incidentId}`, {
    method: "DELETE",
  });
  const deleted = await deleteRes.json();
  assert.equal(deleteRes.status, 200);
  assert.equal(deleted.success, true);

  // 8. Deleted incident returns 404
  const afterDeleteRes = await fetch(`${baseUrl}/incidents/${incidentId}`);
  assert.equal(afterDeleteRes.status, 404);
});

test("Invalid ObjectId returns 400 and unknown ObjectId returns 404", async () => {
  const invalidRes = await fetch(`${baseUrl}/incidents/not-a-valid-id`);
  assert.equal(invalidRes.status, 400);

  const missingId = new mongoose.Types.ObjectId().toString();
  const missingRes = await fetch(`${baseUrl}/incidents/${missingId}`);
  assert.equal(missingRes.status, 404);
});
