import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/timon";

async function seed() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI);

  const AdminSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["owner", "editor"], default: "owner" },
    createdAt: { type: Date, default: Date.now },
    lastLogin: { type: Date },
  });

  const Admin =
    mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

  const passwordHash = await bcrypt.hash("admin123", 12);

  await Admin.updateOne(
    { email: "admin@timon.com" },
    {
      $set: {
        name: "Admin",
        email: "admin@timon.com",
        passwordHash,
        role: "owner",
      },
      $setOnInsert: {
        createdAt: new Date(),
      },
    },
    { upsert: true }
  );

  console.log("Default admin created: admin@timon.com / admin123");
  await mongoose.disconnect();
  console.log("Done.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
