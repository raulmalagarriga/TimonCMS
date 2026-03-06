import { Schema, model, models } from "mongoose";

export interface IAdmin {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "owner" | "editor";
  createdAt: Date;
  lastLogin: Date;
}

const AdminSchema = new Schema<IAdmin>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["owner", "editor"], default: "owner" },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date },
});

const Admin = models.Admin || model<IAdmin>("Admin", AdminSchema);
export default Admin;
