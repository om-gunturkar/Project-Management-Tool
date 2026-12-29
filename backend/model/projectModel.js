import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, default: "", trim: true, maxlength: 500 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
  invites: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

const Project = mongoose.models.Project || mongoose.model("Project", projectSchema);

export default Project;
