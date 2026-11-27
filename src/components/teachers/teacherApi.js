const TOKEN_KEY = "attendify_teacher_token";

export function getTeacherToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function clearTeacherToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Session storage may be disabled by the browser.
  }
}

async function request(path, options = {}) {
  const token = getTeacherToken();
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(result.error || `Request failed (${response.status}).`);
  return result;
}

export async function registerTeacher(profile, password) {
  const result = await request("/api/teachers/register", {
    method: "POST",
    body: JSON.stringify({ profile, password }),
  });
  return result.teacher;
}

export async function loginTeacher(email, password) {
  const result = await request("/api/teachers/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  try {
    sessionStorage.setItem(TOKEN_KEY, result.token);
  } catch {
    throw new Error(
      "This browser cannot store a secure teacher session. Enable session storage and try again.",
    );
  }
  return result.teacher;
}

export async function updateTeacherProfile(profile) {
  const result = await request("/api/teachers/me", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
  return result.teacher;
}

export async function loadTeacherWorkspace() {
  const result = await request("/api/teachers/me/workspace");
  return result.workspace;
}

export async function saveTeacherWorkspace(workspace) {
  await request("/api/teachers/me/workspace", {
    method: "PUT",
    body: JSON.stringify({ workspace }),
  });
}
