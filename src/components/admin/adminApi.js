const ADMIN_TOKEN_KEY = "attendify_admin_token";

function getAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function clearAdminToken() {
  try {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // Session storage may be unavailable.
  }
}

async function request(path, options = {}) {
  const { headers = {}, ...requestOptions } = options;
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(getAdminToken()
        ? { Authorization: `Bearer ${getAdminToken()}` }
        : {}),
      ...headers,
    },
    ...requestOptions,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "Request failed.");
  }

  return payload;
}

export function requestAdminAccount(payload) {
  return request("/api/admins/request", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginAdminAccount(payload) {
  const result = await request("/api/admins/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  try {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, result.token);
  } catch {
    throw new Error("This browser cannot store an admin session.");
  }
  return result;
}

export function fetchAdminRequests() {
  return request("/api/admins/requests");
}

export function updateAdminStatus(id, status) {
  return request(`/api/admins/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function fetchAdminStudents() {
  return request("/api/admin/students");
}

export function createAdminStudent(student) {
  return request("/api/admin/students", {
    method: "POST",
    body: JSON.stringify(student),
  });
}

export function updateAdminStudent(id, student) {
  return request(`/api/admin/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(student),
  });
}
