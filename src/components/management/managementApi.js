const SUPER_ADMIN_TOKEN_KEY = "attendify_super_admin_token";

function getSuperAdminToken() {
  try {
    return sessionStorage.getItem(SUPER_ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function clearSuperAdminToken() {
  try {
    sessionStorage.removeItem(SUPER_ADMIN_TOKEN_KEY);
  } catch {
    // Session storage may be unavailable.
  }
}

async function request(path, options = {}) {
  const { headers = {}, ...requestOptions } = options;
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(getSuperAdminToken()
        ? { Authorization: `Bearer ${getSuperAdminToken()}` }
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

export async function loginManagementAccount(payload) {
  const result = await request("/api/managements/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  try {
    sessionStorage.setItem(SUPER_ADMIN_TOKEN_KEY, result.token);
  } catch {
    throw new Error("This browser cannot store a Super Admin session.");
  }
  return result;
}

export async function bootstrapSuperAdmin(payload) {
  const result = await request("/api/managements/bootstrap", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  try {
    sessionStorage.setItem(SUPER_ADMIN_TOKEN_KEY, result.token);
  } catch {
    throw new Error("This browser cannot store a Super Admin session.");
  }
  return result;
}

export function fetchPendingAdminRequests() {
  return request("/api/managements/pending-admins");
}

export function updateAdminApprovalRequest(id, status) {
  return request(`/api/managements/admins/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
