import { MongoClient } from "mongodb";

const process = globalThis.process ?? { env: {} };
const mongoUri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DATABASE || "attendify";
const mongoClient = mongoUri ? new MongoClient(mongoUri) : null;
let database = null;

export function getDatabase() {
  return database;
}

export async function connectDatabase() {
  if (!mongoClient) {
    console.warn(
      "MONGODB_URI is not set; API endpoints requiring storage will return 503.",
    );
    return;
  }

  try {
    const client = await mongoClient.connect();
    const connectedDatabase = client.db(databaseName);

    await Promise.all([
      connectedDatabase
        .collection("teachers")
        .createIndex({ email: 1 }, { unique: true }),
      connectedDatabase
        .collection("teachers")
        .createIndex({ employeeId: 1 }, { unique: true }),
      connectedDatabase
        .collection("teacherWorkspaces")
        .createIndex({ teacherId: 1 }, { unique: true }),
      connectedDatabase
        .collection("students")
        .createIndex({ email: 1 }, { unique: true }),
      connectedDatabase
        .collection("adminAccounts")
        .createIndex({ email: 1 }, { unique: true }),
      connectedDatabase
        .collection("managementAccounts")
        .createIndex({ email: 1 }, { unique: true }),
      connectedDatabase.collection("managementAccounts").createIndex(
        { role: 1 },
        {
          unique: true,
          partialFilterExpression: { role: "superadmin" },
        },
      ),
      connectedDatabase
        .collection("students")
        .createIndex({ studentId: 1 }, { unique: true, sparse: true }),
      connectedDatabase
        .collection("students")
        .createIndex({ enrollmentNumber: 1 }, { unique: true, sparse: true }),
      connectedDatabase
        .collection("students")
        .createIndex({ rollNumber: 1 }, { unique: true, sparse: true }),
    ]);

    database = connectedDatabase;
    console.log(`MongoDB connected to ${databaseName}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
}
