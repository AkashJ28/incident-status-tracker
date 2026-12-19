const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

/**
 * Send an HTTP request and normalize API/network errors into an Error object.
 */
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });
  } catch {
    throw new Error("Unable to reach the server. Please check that the backend is running.");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const details = Array.isArray(payload?.errors) && payload.errors.length > 0
      ? payload.errors.join(" ")
      : payload?.message;
    throw new Error(details || `Request failed with status ${response.status}`);
  }

  return payload;
}

export async function fetchIncidents(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (typeof value === "string" && value.trim()) {
      params.set(key, value.trim());
    }
  });

  const query = params.toString();
  const result = await request(`/incidents${query ? `?${query}` : ""}`);
  return result.data;
}

export async function fetchSummary() {
  const result = await request("/incidents/summary");
  return result.data;
}

export async function createIncident(data) {
  const result = await request("/incidents", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return result.data;
}

export async function updateIncident(id, data) {
  const result = await request(`/incidents/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  return result.data;
}

export async function deleteIncident(id) {
  return request(`/incidents/${id}`, {
    method: "DELETE",
  });
}
