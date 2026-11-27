import { useCallback, useEffect, useState } from "react";
import {
  deleteWorkspaceRecord,
  hydrateTeacherWorkspace,
  readTeacherWorkspace,
  saveWorkspaceRecord,
  syncTeacherWorkspace,
  writeTeacherWorkspace,
} from "./teacherWorkspaceStore";

export default function useTeacherWorkspace(teacher) {
  const ownerKey = String(teacher?.email || teacher?.employeeId || "")
    .trim()
    .toLowerCase();
  const [workspace, setWorkspace] = useState(() =>
    readTeacherWorkspace(teacher),
  );
  const [syncError, setSyncError] = useState("");

  useEffect(() => {
    let isCurrentTeacher = true;

    hydrateTeacherWorkspace().then((remoteWorkspace) => {
      if (!remoteWorkspace || !isCurrentTeacher) return;
      writeTeacherWorkspace(teacher, remoteWorkspace);
      setWorkspace(remoteWorkspace);
      setSyncError("");
    });

    return () => {
      isCurrentTeacher = false;
    };
  }, [teacher, ownerKey]);

  const refresh = useCallback(() => {
    setWorkspace(readTeacherWorkspace(teacher));
  }, [teacher]);

  const save = useCallback(
    (collection, record) => {
      const saved = saveWorkspaceRecord(teacher, collection, record);
      const nextWorkspace = readTeacherWorkspace(teacher);
      setWorkspace(nextWorkspace);
      syncTeacherWorkspace(nextWorkspace).then((synced) => {
        setSyncError(
          synced
            ? ""
            : "Changes are cached in this browser but could not sync to MongoDB.",
        );
      });
      return saved;
    },
    [teacher],
  );

  const remove = useCallback(
    (collection, recordId) => {
      deleteWorkspaceRecord(teacher, collection, recordId);
      const nextWorkspace = readTeacherWorkspace(teacher);
      setWorkspace(nextWorkspace);
      syncTeacherWorkspace(nextWorkspace).then((synced) => {
        setSyncError(
          synced
            ? ""
            : "Changes are cached in this browser but could not sync to MongoDB.",
        );
      });
    },
    [teacher],
  );

  const replace = useCallback(
    (nextWorkspace) => {
      const saved = writeTeacherWorkspace(teacher, nextWorkspace);
      setWorkspace(saved);
      syncTeacherWorkspace(saved).then((synced) => {
        setSyncError(
          synced
            ? ""
            : "Changes are cached in this browser but could not sync to MongoDB.",
        );
      });
    },
    [teacher],
  );

  return { workspace, save, remove, refresh, replace, syncError };
}
