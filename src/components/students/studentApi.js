const storageKey = "attendify_student_token";

const getStoredToken = () => {
  try {
    return localStorage.getItem(storageKey) || "";
  } catch {
    return "";
  }
};

const persistToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(storageKey, token);
      return;
    }
    localStorage.removeItem(storageKey);
  } catch {
    // Ignore storage access issues in restricted browsers.
  }
};

export const clearStudentToken = () => {
  persistToken("");
};

async function request(path, options = {}, requiresAuth = false) {
  const headers = { ...(options.headers || {}) };
  if (!headers["Content-Type"] && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (requiresAuth) {
    const token = getStoredToken();
    if (!token) {
      throw new Error(
        "Your student session has expired. Please sign in again.",
      );
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    throw new Error(data.error || "Student request failed.");
  }

  return data;
}

export async function registerStudentAccount(profile) {
  const result = await request("/api/students/register", {
    method: "POST",
    body: JSON.stringify(profile),
  });

  persistToken(result.token);
  return result.student;
}

export async function loginStudentAccount({ email, password }) {
  const result = await request("/api/students/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  persistToken(result.token);
  return result.student;
}

export async function getStudentProfile() {
  const result = await request("/api/students/me", {}, true);
  return result.student;
}

export async function updateStudentProfile(profile) {
  const result = await request(
    "/api/students/me",
    {
      method: "PUT",
      body: JSON.stringify(profile),
    },
    true,
  );

  return result.student;
}
