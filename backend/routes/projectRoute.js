import express from "express";
import authMiddleware from "../middleware/auth.js";
import {
  acceptInvite,
  cancelInvite,
  createProject,
  declineInvite,
  deleteProject,
  getProjects,
  inviteMember,
  removeMember,
  updateProject,
} from "../controller/projectController.js";

const projectRouter = express.Router();

projectRouter.use(authMiddleware);

projectRouter.route("/").get(getProjects).post(createProject);
projectRouter.route("/:id").put(updateProject).delete(deleteProject);
projectRouter.post("/:id/invites", inviteMember);
projectRouter.delete("/:id/invites/:email", cancelInvite);
projectRouter.post("/:id/accept", acceptInvite);
projectRouter.post("/:id/decline", declineInvite);
projectRouter.delete("/:id/members/:userId", removeMember);

export default projectRouter;
