import mongoose from "mongoose";

export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.includes("your_mongodb_atlas_connection_string")) {
    throw new Error(
      "MONGODB_URI is missing or still a placeholder. Set your real connection string in backend/.env."
    );
  }

  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  // Only log host and database name — never log the URI or credentials
  console.log(
    `Connected to MongoDB: ${connection.connection.host}/${connection.connection.name}`
  );

  return connection;
}
