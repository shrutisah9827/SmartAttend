import { loadTeacherWorkspace, saveTeacherWorkspace } from "./teacherApi";

const STORAGE_PREFIX = "attendify_teacher_workspace";
let syncQueue = Promise.resolve();

export const workspaceCollections = [
  "assignments",
  "courses",
  "marks",
  "nuggets",
  "interventions",
  "attendanceSessions",
  "activities",
  "outlines",
];

export function getTeacherWorkspaceKey(teacher) {
  const identity = String(teacher?.email || teacher?.employeeId || "")
    .trim()
    .toLowerCase();
  return `${STORAGE_PREFIX}:${encodeURIComponent(identity)}`;
}

export function readTeacherWorkspace(teacher) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(getTeacherWorkspaceKey(teacher)) || "{}",
    );
    return Object.fromEntries(
      workspaceCollections.map((name) => [
        name,
        Array.isArray(saved[name]) ? saved[name] : [],
      ]),
    );
  } catch {
    return Object.fromEntries(workspaceCollections.map((name) => [name, []]));
  }
}

export function writeTeacherWorkspace(teacher, workspace) {
  const cleanWorkspace = Object.fromEntries(
    workspaceCollections.map((name) => [
      name,
      Array.isArray(workspace[name]) ? workspace[name] : [],
    ]),
  );
  localStorage.setItem(
    getTeacherWorkspaceKey(teacher),
    JSON.stringify(cleanWorkspace),
  );
  return cleanWorkspace;
}

export async function hydrateTeacherWorkspace() {
  try {
    const remoteWorkspace = await loadTeacherWorkspace();
    return Object.fromEntries(
      workspaceCollections.map((name) => [
        name,
        Array.isArray(remoteWorkspace[name]) ? remoteWorkspace[name] : [],
      ]),
    );
  } catch {
    return null;
  }
}

export function syncTeacherWorkspace(workspace) {
  syncQueue = syncQueue
    .then(() => saveTeacherWorkspace(workspace))
    .catch(() => false);
  return syncQueue.then((result) => result !== false);
}

export function createWorkspaceRecord(data) {
  return {
    id:
      globalThis.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: new Date().toISOString(),
    ...data,
  };
}

function addActivity(workspace, action, collection, item) {
  if (collection === "activities") return;
  const collectionLabels = {
    assignments: "assignment",
    courses: "course",
    marks: "mark record",
    nuggets: "learning resource",
    interventions: "student intervention",
    attendanceSessions: "attendance session",
    outlines: "course outline",
  };
  const noun = collectionLabels[collection] || "record";
  const name =
    item?.title || item?.name || item?.subject || item?.studentName || "";
  workspace.activities = [
    createWorkspaceRecord({
      label: `${action} ${noun}${name ? `: ${name}` : ""}`,
      createdAt: new Date().toISOString(),
    }),
    ...workspace.activities,
  ].slice(0, 50);
}

export function saveWorkspaceRecord(teacher, collection, record) {
  const workspace = readTeacherWorkspace(teacher);
  const records = workspace[collection] || [];
  const savedRecord = record.id
    ? { ...record, updatedAt: new Date().toISOString() }
    : createWorkspaceRecord(record);
  const recordIndex = records.findIndex((item) => item.id === savedRecord.id);

  workspace[collection] =
    recordIndex >= 0
      ? records.map((item, index) =>
          index === recordIndex ? savedRecord : item,
        )
      : [savedRecord, ...records];

  addActivity(
    workspace,
    record.id ? "Updated" : "Created",
    collection,
    savedRecord,
  );
  writeTeacherWorkspace(teacher, workspace);
  return savedRecord;
}

export function deleteWorkspaceRecord(teacher, collection, recordId) {
  const workspace = readTeacherWorkspace(teacher);
  const deletedRecord = (workspace[collection] || []).find(
    (item) => item.id === recordId,
  );
  workspace[collection] = (workspace[collection] || []).filter(
    (item) => item.id !== recordId,
  );
  if (deletedRecord)
    addActivity(workspace, "Deleted", collection, deletedRecord);
  writeTeacherWorkspace(teacher, workspace);
  return workspace[collection];
}
