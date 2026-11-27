import "dotenv/config";
import bcrypt from "bcryptjs";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import { MongoClient, ObjectId } from "mongodb";

const process = globalThis.process ?? { env: {} };

const app = express();
const port = Number(process.env.API_PORT || 3001);
const tokenSecret = process.env.JWT_SECRET;
const mongoUri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DATABASE || "attendify";
const superAdminEmail = String(process.env.SUPER_ADMIN_EMAIL || "")
  .trim()
  .toLowerCase();
const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || "";
const mongoClient = mongoUri ? new MongoClient(mongoUri) : null;
let database = null;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "10mb" }));

const getDatabase = (response) => {
  if (!database) {
    response.status(503).json({
      error:
        "Database is not connected. Configure MONGODB_URI and restart the API.",
    });
    return null;
  }
  return database;
};

const publicTeacher = (teacher) => {
  if (!teacher) return null;
  const {
    passwordHash,
    password,
    passwordSalt,
    currentPassword,
    ...profile
  } = teacher;
  void passwordHash;
  void password;
  void passwordSalt;
  void currentPassword;
  return { ...profile, id: String(profile._id), _id: undefined };
};

const publicStudent = (student) => {
  if (!student) return null;
  const {
    passwordHash,
    password,
    passwordSalt,
    currentPassword,
    ...profile
  } = student;
  void passwordHash;
  void password;
  void passwordSalt;
  void currentPassword;
  return { ...profile, id: String(profile._id), _id: undefined };
};

const publicAdmin = (admin) => {
  if (!admin) return null;
  const { passwordHash, password, passwordSalt, currentPassword, ...profile } = admin;
  void passwordHash;
  void password;
  void passwordSalt;
  void currentPassword;
  return { ...profile, id: String(profile._id), _id: undefined };
};

const publicManagement = (management) => {
  if (!management) return null;
  const { passwordHash, password, passwordSalt, currentPassword, ...profile } = management;
  void passwordHash;
  void password;
  void passwordSalt;
  void currentPassword;
  return { ...profile, id: String(profile._id), _id: undefined };
};

const studentStatuses = [
  "Applicant",
  "Admitted",
  "Enrolled",
  "Active",
  "Graduated",
  "Suspended",
  "Inactive",
  "Transferred",
  "Withdrawn",
];

const studentFields = [
  "studentId",
  "enrollmentNumber",
  "rollNumber",
  "name",
  "photo",
  "email",
  "phone",
  "parentGuardian",
  "department",
  "program",
  "semester",
  "section",
  "batch",
  "academicYear",
  "admissionCategory",
];

const normalizeStudent = (source = {}) =>
  Object.fromEntries([
    ...studentFields.map((field) => [
      field,
      String(source[field] || "").trim(),
    ]),
    ["status", String(source.status || "Applicant").trim()],
  ]);

const requireRole = (role, sessionMessage) => (request, response, next) => {
  if (!tokenSecret) {
    return response
      .status(503)
      .json({ error: "JWT_SECRET is not configured on the API." });
  }

  const authorization = request.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  try {
    const claims = jwt.verify(token, tokenSecret);
    if (claims.role !== role || !ObjectId.isValid(claims.sub)) {
      throw new Error("Invalid role token");
    }
    request.accountId = new ObjectId(claims.sub);
    next();
  } catch {
    response.status(401).json({ error: sessionMessage });
  }
};

const requireAdmin = requireRole(
  "admin",
  "An approved administrator session is required.",
);
const requireSuperAdmin = requireRole(
  "superadmin",
  "A Super Admin session is required for this action.",
);

const requireTeacher = (request, response, next) => {
  if (!tokenSecret) {
    response
      .status(503)
      .json({ error: "JWT_SECRET is not configured on the API." });
    return;
  }
  const authorization = request.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";
  try {
    const claims = jwt.verify(token, tokenSecret);
    if (claims.role !== "teacher" || !ObjectId.isValid(claims.sub))
      throw new Error("Invalid teacher token");
    request.teacherId = new ObjectId(claims.sub);
    next();
  } catch {
    response.status(401).json({
      error: "Your teacher session has expired. Please sign in again.",
    });
  }
};

const requireStudent = (request, response, next) => {
  if (!tokenSecret) {
    response
      .status(503)
      .json({ error: "JWT_SECRET is not configured on the API." });
    return;
  }
  const authorization = request.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";
  try {
    const claims = jwt.verify(token, tokenSecret);
    if (claims.role !== "student" || !ObjectId.isValid(claims.sub))
      throw new Error("Invalid student token");
    request.studentId = new ObjectId(claims.sub);
    next();
  } catch {
    response.status(401).json({
      error: "Your student session has expired. Please sign in again.",
    });
  }
};

app.get("/api/health", (_request, response) => {
  response.json({ api: "ready", database: Boolean(database) });
});

app.post("/api/teachers/register", async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;
  if (!tokenSecret)
    return response
      .status(503)
      .json({ error: "JWT_SECRET is not configured on the API." });

  const { profile, password } = request.body || {};
  const email = String(profile?.email || "")
    .trim()
    .toLowerCase();
  const fullName = String(profile?.fullName || "").trim();
  const employeeId = String(profile?.employeeId || "").trim();
  if (!email || !fullName || !employeeId || String(password || "").length < 8) {
    return response.status(400).json({
      error:
        "Full name, employee ID, email, and a password of at least 8 characters are required.",
    });
  }

  const teachers = db.collection("teachers");
  const existing = await teachers.findOne({ $or: [{ email }, { employeeId }] });
  if (existing)
    return response.status(409).json({
      error:
        existing.email === email
          ? "An account with this email already exists."
          : "This employee ID is already registered.",
    });

  const { password: ignoredPassword, ...safeProfile } = profile;
  void ignoredPassword;
  const document = {
    ...safeProfile,
    email,
    employeeId,
    passwordHash: await bcrypt.hash(password, 12),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const result = await teachers.insertOne(document);
  const token = jwt.sign(
    { sub: String(result.insertedId), role: "teacher" },
    tokenSecret,
    { expiresIn: "12h" },
  );
  return response.status(201).json({
    teacher: publicTeacher({ ...document, _id: result.insertedId }),
    token,
  });
});

app.post("/api/teachers/login", async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;
  if (!tokenSecret)
    return response
      .status(503)
      .json({ error: "JWT_SECRET is not configured on the API." });

  const email = String(request.body?.email || "")
    .trim()
    .toLowerCase();
  const password = String(request.body?.password || "");
  const teacher = await db.collection("teachers").findOne({ email });
  if (!teacher || !(await bcrypt.compare(password, teacher.passwordHash))) {
    return response
      .status(401)
      .json({ error: "No teacher account matches that email and password." });
  }

  const token = jwt.sign(
    { sub: String(teacher._id), role: "teacher" },
    tokenSecret,
    { expiresIn: "12h" },
  );
  return response.json({ teacher: publicTeacher(teacher), token });
});

app.get("/api/teachers/me", requireTeacher, async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;
  const teacher = await db
    .collection("teachers")
    .findOne({ _id: request.teacherId });
  if (!teacher)
    return response.status(404).json({ error: "Teacher account not found." });
  return response.json({ teacher: publicTeacher(teacher) });
});

app.put("/api/teachers/me", requireTeacher, async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;
  const { id, _id, passwordHash, passwordSalt, password, ...profile } =
    request.body || {};
  void id;
  void _id;
  void passwordHash;
  void passwordSalt;
  void password;
  const email = String(profile.email || "")
    .trim()
    .toLowerCase();
  if (
    !email ||
    !String(profile.fullName || "").trim() ||
    !String(profile.employeeId || "").trim()
  ) {
    return response
      .status(400)
      .json({ error: "Full name, employee ID, and email are required." });
  }
  const teachers = db.collection("teachers");
  const duplicate = await teachers.findOne({
    $or: [{ email }, { employeeId: String(profile.employeeId || "").trim() }],
    _id: { $ne: request.teacherId },
  });
  if (duplicate)
    return response
      .status(409)
      .json({ error: "Another teacher account already uses this email." });
  const result = await teachers.findOneAndUpdate(
    { _id: request.teacherId },
    { $set: { ...profile, email, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!result)
    return response.status(404).json({ error: "Teacher account not found." });
  return response.json({ teacher: publicTeacher(result) });
});

app.get(
  "/api/teachers/me/workspace",
  requireTeacher,
  async (request, response) => {
    const db = getDatabase(response);
    if (!db) return;
    const saved = await db
      .collection("teacherWorkspaces")
      .findOne({ teacherId: request.teacherId });
    return response.json({ workspace: saved?.workspace || {} });
  },
);

app.put(
  "/api/teachers/me/workspace",
  requireTeacher,
  async (request, response) => {
    const db = getDatabase(response);
    if (!db) return;
    const workspace = request.body?.workspace;
    if (
      !workspace ||
      typeof workspace !== "object" ||
      Array.isArray(workspace)
    ) {
      return response
        .status(400)
        .json({ error: "A valid workspace object is required." });
    }
    await db.collection("teacherWorkspaces").updateOne(
      { teacherId: request.teacherId },
      {
        $set: { workspace, updatedAt: new Date() },
        $setOnInsert: { teacherId: request.teacherId },
      },
      { upsert: true },
    );
    return response.json({ saved: true });
  },
);

app.post("/api/students/register", async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;
  if (!tokenSecret) {
    return response
      .status(503)
      .json({ error: "JWT_SECRET is not configured on the API." });
  }

  const studentPayload = request.body || {};
  const email = String(
    studentPayload.email || studentPayload.loginIdentifier || "",
  )
    .trim()
    .toLowerCase();
  const fullName = String(
    studentPayload.fullName || studentPayload.name || "",
  ).trim();
  const password = String(studentPayload.password || "");

  if (!email || !password || !fullName) {
    return response.status(400).json({
      error:
        "Full name, email, and a password of at least 8 characters are required.",
    });
  }

  if (password.length < 8) {
    return response.status(400).json({
      error: "Student password must be at least 8 characters long.",
    });
  }

  const students = db.collection("students");
  const existing = await students.findOne({ email });
  if (existing) {
    return response.status(409).json({
      error:
        "A student account with this email already exists. Use the login form to sign in.",
    });
  }

  const {
    id,
    _id,
    passwordHash: submittedPasswordHash,
    passwordSalt,
    password: submittedPassword,
    role,
    currentPassword,
    ...safePayload
  } = studentPayload;
  void id;
  void _id;
  void submittedPasswordHash;
  void passwordSalt;
  void submittedPassword;
  void role;
  void currentPassword;

  const document = {
    ...safePayload,
    email,
    fullName,
    name: fullName,
    passwordHash: await bcrypt.hash(password, 12),
    role: "student",
    profileCompleted: Boolean(studentPayload.profileCompleted),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await students.insertOne(document);
  const token = jwt.sign(
    { sub: String(result.insertedId), role: "student" },
    tokenSecret,
    { expiresIn: "12h" },
  );

  return response.status(201).json({
    token,
    student: publicStudent({ ...document, _id: result.insertedId }),
  });
});

app.post("/api/students/login", async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;
  if (!tokenSecret) {
    return response
      .status(503)
      .json({ error: "JWT_SECRET is not configured on the API." });
  }

  const email = String(request.body?.email || "")
    .trim()
    .toLowerCase();
  const password = String(request.body?.password || "");

  if (!email || !password) {
    return response.status(400).json({
      error: "Email and password are required for student sign in.",
    });
  }

  const student = await db.collection("students").findOne({ email });
  if (!student || !(await bcrypt.compare(password, student.passwordHash))) {
    return response.status(401).json({
      error: "No student account matches this email and password.",
    });
  }

  const token = jwt.sign(
    { sub: String(student._id), role: "student" },
    tokenSecret,
    { expiresIn: "12h" },
  );

  return response.json({
    token,
    student: publicStudent(student),
  });
});

app.get("/api/students/me", requireStudent, async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;

  const student = await db
    .collection("students")
    .findOne({ _id: request.studentId });
  if (!student) {
    return response.status(404).json({ error: "Student account not found." });
  }

  return response.json({ student: publicStudent(student) });
});

app.put("/api/students/me", requireStudent, async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;

  const payload = request.body || {};
  const {
    id,
    _id,
    passwordHash,
    passwordSalt,
    role,
    updatedBy,
    currentPassword,
    password,
    ...safePayload
  } = payload;
  void id;
  void _id;
  void passwordHash;
  void passwordSalt;
  void role;
  void updatedBy;
  void currentPassword;
  void password;

  const updateValues = { ...safePayload, updatedAt: new Date() };
  const email = String(payload.email || "")
    .trim()
    .toLowerCase();

  if (email) {
    updateValues.email = email;
  }

  if (payload.fullName && !payload.name) {
    updateValues.name = payload.fullName;
  }

  if (payload.password) {
    const password = String(payload.password || "");
    const currentPassword = String(payload.currentPassword || "");
    if (password.length < 8) {
      return response.status(400).json({
        error: "Student password must be at least 8 characters long.",
      });
    }

    const existingStudent = await db
      .collection("students")
      .findOne({ _id: request.studentId });
    if (!existingStudent) {
      return response.status(404).json({ error: "Student account not found." });
    }
    if (
      !currentPassword ||
      !(await bcrypt.compare(currentPassword, existingStudent.passwordHash))
    ) {
      return response.status(401).json({
        error: "Your current password is incorrect.",
      });
    }
    updateValues.passwordHash = await bcrypt.hash(password, 12);
  }

  delete updateValues.currentPassword;
  delete updateValues.password;

  const existing = updateValues.email
    ? await db.collection("students").findOne({
        email: updateValues.email,
        _id: { $ne: request.studentId },
      })
    : null;

  if (existing) {
    return response.status(409).json({
      error: "Another student account already uses this email.",
    });
  }

  const result = await db
    .collection("students")
    .findOneAndUpdate(
      { _id: request.studentId },
      { $set: updateValues },
      { returnDocument: "after" },
    );

  if (!result) {
    return response.status(404).json({ error: "Student account not found." });
  }

  return response.json({ student: publicStudent(result) });
});

app.post("/api/admins/request", async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;

  const fullName = String(request.body?.fullName || "").trim();
  const email = String(request.body?.email || "")
    .trim()
    .toLowerCase();
  const department = String(request.body?.department || "").trim();
  const password = String(request.body?.password || "");

  if (!fullName || !email || !department || password.length < 8) {
    return response.status(400).json({
      error:
        "Full name, official email, department, and an 8+ character password are required.",
    });
  }

  const adminCollection = db.collection("adminAccounts");
  const existing = await adminCollection.findOne({ email });

  if (existing && existing.status === "approved") {
    return response.status(409).json({
      error: "This admin account is already approved and can sign in.",
    });
  }

  const payload = {
    fullName,
    email,
    department,
    role: "admin",
    status: "pending",
    passwordHash: await bcrypt.hash(password, 12),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = existing
    ? await adminCollection.findOneAndUpdate(
        { _id: existing._id },
        { $set: { ...payload, status: "pending", updatedAt: new Date() } },
        { returnDocument: "after" },
      )
    : await adminCollection.insertOne(payload);

  const savedAdmin = existing ? result : { ...payload, _id: result.insertedId };

  return response.status(201).json({
    message:
      "Admin request submitted. A Super Admin must approve it before sign-in.",
    admin: publicAdmin(savedAdmin),
  });
});

app.post("/api/admins/login", async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;

  const email = String(request.body?.email || "")
    .trim()
    .toLowerCase();
  const password = String(request.body?.password || "");

  if (!email || !password) {
    return response.status(400).json({
      error: "Email and password are required for admin sign in.",
    });
  }

  const admin = await db.collection("adminAccounts").findOne({ email });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return response.status(401).json({
      error: "No approved admin account matches that email and password.",
    });
  }

  if (admin.status !== "approved") {
    return response.status(403).json({
      error:
        "This admin request is still pending approval. Please wait for a Super Admin.",
    });
  }

  if (!tokenSecret) {
    return response.status(503).json({
      error: "JWT_SECRET is not configured on the API.",
    });
  }

  const token = jwt.sign(
    { sub: String(admin._id), role: "admin" },
    tokenSecret,
    { expiresIn: "12h" },
  );

  return response.json({
    token,
    admin: publicAdmin(admin),
  });
});

app.get("/api/admin/students", requireAdmin, async (_request, response) => {
  const db = getDatabase(response);
  if (!db) return;

  const students = await db
    .collection("students")
    .find({})
    .project({
      passwordHash: 0,
      password: 0,
      passwordSalt: 0,
      currentPassword: 0,
    })
    .sort({ updatedAt: -1, createdAt: -1 })
    .toArray();
  return response.json({
    students: students.map(({ _id, ...student }) => ({
      ...student,
      id: String(_id),
    })),
  });
});

app.post("/api/admin/students", requireAdmin, async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;

  const student = normalizeStudent(request.body);
  if (
    !student.studentId ||
    !student.enrollmentNumber ||
    !student.rollNumber ||
    !student.name
  ) {
    return response.status(400).json({
      error:
        "Student ID, enrollment number, roll number, and name are required.",
    });
  }
  if (!studentStatuses.includes(student.status)) {
    return response
      .status(400)
      .json({ error: "Select a valid student status." });
  }

  const students = db.collection("students");
  const duplicate = await students.findOne({
    $or: [
      { studentId: student.studentId },
      { enrollmentNumber: student.enrollmentNumber },
      { rollNumber: student.rollNumber },
    ],
  });
  if (duplicate) {
    return response.status(409).json({
      error: "Student ID, enrollment number, or roll number is already in use.",
    });
  }

  const now = new Date();
  const result = await students.insertOne({
    ...student,
    createdAt: now,
    updatedAt: now,
    updatedBy: request.accountId,
  });
  return response.status(201).json({
    student: { ...student, id: String(result.insertedId) },
  });
});

app.put("/api/admin/students/:id", requireAdmin, async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;
  if (!ObjectId.isValid(request.params.id)) {
    return response.status(400).json({ error: "Invalid student record ID." });
  }

  const student = normalizeStudent(request.body);
  if (
    !student.studentId ||
    !student.enrollmentNumber ||
    !student.rollNumber ||
    !student.name
  ) {
    return response.status(400).json({
      error:
        "Student ID, enrollment number, roll number, and name are required.",
    });
  }
  if (!studentStatuses.includes(student.status)) {
    return response
      .status(400)
      .json({ error: "Select a valid student status." });
  }

  const id = new ObjectId(request.params.id);
  const students = db.collection("students");
  const duplicate = await students.findOne({
    _id: { $ne: id },
    $or: [
      { studentId: student.studentId },
      { enrollmentNumber: student.enrollmentNumber },
      { rollNumber: student.rollNumber },
    ],
  });
  if (duplicate) {
    return response.status(409).json({
      error: "Student ID, enrollment number, or roll number is already in use.",
    });
  }

  const result = await students.findOneAndUpdate(
    { _id: id },
    {
      $set: { ...student, updatedAt: new Date(), updatedBy: request.accountId },
    },
    { returnDocument: "after" },
  );
  if (!result) {
    return response.status(404).json({ error: "Student record not found." });
  }

  const { _id, ...savedStudent } = result;
  return response.json({ student: { ...savedStudent, id: String(_id) } });
});

app.get(
  "/api/admins/requests",
  requireSuperAdmin,
  async (request, response) => {
    const db = getDatabase(response);
    if (!db) return;

    const requests = await db
      .collection("adminAccounts")
      .find({})
      .sort({ createdAt: -1 })
      .project({ passwordHash: 0 })
      .toArray();

    return response.json({ requests });
  },
);

app.patch(
  "/api/admins/:id/status",
  requireSuperAdmin,
  async (request, response) => {
    const db = getDatabase(response);
    if (!db) return;

    const allowedStatuses = ["approved", "rejected", "pending"];
    const nextStatus = String(request.body?.status || "")
      .trim()
      .toLowerCase();

    if (!allowedStatuses.includes(nextStatus)) {
      return response.status(400).json({
        error: "Status must be one of: approved, rejected, or pending.",
      });
    }

    if (!ObjectId.isValid(request.params.id)) {
      return response.status(400).json({ error: "Invalid admin request ID." });
    }
    const adminId = new ObjectId(request.params.id);
    const result = await db
      .collection("adminAccounts")
      .findOneAndUpdate(
        { _id: adminId },
        { $set: { status: nextStatus, updatedAt: new Date() } },
        { returnDocument: "after" },
      );

    if (!result) {
      return response.status(404).json({ error: "Admin request not found." });
    }

    return response.json({
      message: `Admin request marked as ${nextStatus}.`,
      admin: publicAdmin(result),
    });
  },
);

app.post("/api/managements/bootstrap", async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;
  if (!tokenSecret) {
    return response.status(503).json({
      error: "JWT_SECRET is not configured on the API.",
    });
  }

  const fullName = String(request.body?.fullName || "").trim();
  const email = String(request.body?.email || "")
    .trim()
    .toLowerCase();
  const designation = String(request.body?.designation || "").trim();
  const employeeId = String(request.body?.employeeId || "").trim();
  const institution = String(request.body?.institution || "").trim();
  const password = String(request.body?.password || "");

  if (
    !fullName ||
    !email ||
    !designation ||
    !employeeId ||
    !institution ||
    password.length < 8
  ) {
    return response.status(400).json({
      error:
        "Complete all Super Admin details and use a password of at least 8 characters.",
    });
  }

  const managementAccounts = db.collection("managementAccounts");
  const existing = await managementAccounts.findOne({ role: "superadmin" });
  if (existing) {
    return response.status(409).json({
      error: "Super Admin setup is already complete. Sign in instead.",
    });
  }

  const document = {
    fullName,
    email,
    designation,
    employeeId,
    institution,
    role: "superadmin",
    status: "approved",
    passwordHash: await bcrypt.hash(password, 12),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  try {
    const result = await managementAccounts.insertOne(document);
    const token = jwt.sign(
      { sub: String(result.insertedId), role: "superadmin" },
      tokenSecret,
      { expiresIn: "12h" },
    );
    return response.status(201).json({
      token,
      management: publicManagement({ ...document, _id: result.insertedId }),
    });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({
        error: "Super Admin setup was already completed. Sign in instead.",
      });
    }
    throw error;
  }
});

app.post("/api/managements/login", async (request, response) => {
  const db = getDatabase(response);
  if (!db) return;

  const email = String(request.body?.email || "")
    .trim()
    .toLowerCase();
  const password = String(request.body?.password || "");

  if (!email || !password) {
    return response.status(400).json({
      error: "Management email and password are required.",
    });
  }

  const managementAccounts = db.collection("managementAccounts");
  let management = await managementAccounts.findOne({
    email,
    role: "superadmin",
  });
  if (!management) {
    if (
      !superAdminEmail ||
      !superAdminPassword ||
      email !== superAdminEmail ||
      password !== superAdminPassword
    ) {
      return response.status(401).json({
        error: "No Super Admin account matches these credentials.",
      });
    }

    const document = {
      fullName: "Super Admin",
      email,
      department: "Institution Administration",
      role: "superadmin",
      status: "approved",
      passwordHash: await bcrypt.hash(password, 12),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    let result;
    try {
      result = await managementAccounts.insertOne(document);
    } catch (error) {
      if (error.code !== 11000) throw error;
      management = await managementAccounts.findOne({
        email,
        role: "superadmin",
      });
    }
    if (result) management = { ...document, _id: result.insertedId };
  }

  if (
    !management ||
    !(await bcrypt.compare(password, management.passwordHash))
  ) {
    return response.status(401).json({
      error: "Super Admin credentials do not match the configured account.",
    });
  }

  if (!tokenSecret) {
    return response.status(503).json({
      error: "JWT_SECRET is not configured on the API.",
    });
  }

  const token = jwt.sign(
    { sub: String(management._id), role: "superadmin" },
    tokenSecret,
    { expiresIn: "12h" },
  );

  return response.json({
    token,
    management: publicManagement(management),
  });
});

app.get(
  "/api/managements/pending-admins",
  requireSuperAdmin,
  async (request, response) => {
    const db = getDatabase(response);
    if (!db) return;

    const requests = await db
      .collection("adminAccounts")
      .find({ status: "pending" })
      .sort({ createdAt: -1 })
      .project({ passwordHash: 0 })
      .toArray();

    return response.json({ requests });
  },
);

app.patch(
  "/api/managements/admins/:id/status",
  requireSuperAdmin,
  async (request, response) => {
    const db = getDatabase(response);
    if (!db) return;

    const nextStatus = String(request.body?.status || "")
      .trim()
      .toLowerCase();

    if (!["approved", "rejected"].includes(nextStatus)) {
      return response.status(400).json({
        error: "Management approval requires a status of approved or rejected.",
      });
    }

    if (!ObjectId.isValid(request.params.id)) {
      return response.status(400).json({ error: "Invalid admin request ID." });
    }
    const adminId = new ObjectId(request.params.id);
    const result = await db
      .collection("adminAccounts")
      .findOneAndUpdate(
        { _id: adminId },
        { $set: { status: nextStatus, updatedAt: new Date() } },
        { returnDocument: "after" },
      );

    if (!result) {
      return response.status(404).json({ error: "Admin request not found." });
    }

    return response.json({
      message: `Admin request was ${nextStatus} by the management team.`,
      admin: publicAdmin(result),
    });
  },
);

app.listen(port, () => {
  console.log(`Attendify API listening on http://localhost:${port}`);
});

if (mongoClient) {
  mongoClient
    .connect()
    .then((client) => {
      database = client.db(databaseName);
      return Promise.all([
        database
          .collection("teachers")
          .createIndex({ email: 1 }, { unique: true }),
        database
          .collection("teachers")
          .createIndex({ employeeId: 1 }, { unique: true }),
        database
          .collection("teacherWorkspaces")
          .createIndex({ teacherId: 1 }, { unique: true }),
        database
          .collection("students")
          .createIndex({ email: 1 }, { unique: true }),
        database
          .collection("adminAccounts")
          .createIndex({ email: 1 }, { unique: true }),
        database
          .collection("managementAccounts")
          .createIndex({ email: 1 }, { unique: true }),
        database.collection("managementAccounts").createIndex(
          { role: 1 },
          {
            unique: true,
            partialFilterExpression: { role: "superadmin" },
          },
        ),
        database
          .collection("students")
          .createIndex({ studentId: 1 }, { unique: true, sparse: true }),
        database
          .collection("students")
          .createIndex({ enrollmentNumber: 1 }, { unique: true, sparse: true }),
        database
          .collection("students")
          .createIndex({ rollNumber: 1 }, { unique: true, sparse: true }),
      ]);
    })
    .then(() => console.log(`MongoDB connected to ${databaseName}`))
    .catch((error) =>
      console.error("MongoDB connection failed:", error.message),
    );
} else {
  console.warn(
    "MONGODB_URI is not set; API endpoints requiring storage will return 503.",
  );
}
