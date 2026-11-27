import {
  loginTeacher,
  registerTeacher,
  updateTeacherProfile,
} from "./teacherApi";

export function saveTeacherAccount(profile, password) {
  return registerTeacher(profile, password);
}

export async function authenticateTeacher(email, password) {
  try {
    return await loginTeacher(email, password);
  } catch (error) {
    if (error.message.startsWith("No teacher account matches")) return null;
    throw error;
  }
}

export function updateTeacherAccount(_currentEmail, profile) {
  return updateTeacherProfile(profile);
}
