import validator from "validator";
import Project from "../model/projectModel.js";
import Task from "../model/taskModel.js";
import { projectFilter } from "../services/access.js";
import { removeProject } from "../services/accounts.js";

const PEOPLE = "name email";

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const handle = (action) => async (req, res) => {
  try {
    res.json({ success: true, ...(await action(req, res)) });
  } catch (err) {
    const status = err.status || (["ValidationError", "CastError"].includes(err.name) ? 400 : 500);
    if (status === 500) console.error(err);
    res.status(status).json({ success: false, message: status === 500 ? "Server Error" : err.message });
  }
};

const getOwnProject = async (req) => {
  const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
  if (!project) throw new HttpError(404, "Project not found, or you are not its owner");
  return project;
};

const getInvitedProject = async (req) => {
  const project = await Project.findOne({ _id: req.params.id, invites: req.user.email.toLowerCase() });
  if (!project) throw new HttpError(404, "This invitation is no longer available");
  return project;
};

const readFields = (body = {}) => {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) throw new HttpError(400, "Project name is required");
  return { name, description: typeof body.description === "string" ? body.description : "" };
};

export const getProjects = handle(async (req) => {
  const [projects, invited] = await Promise.all([
    Project.find(projectFilter(req.user._id)).sort({ createdAt: -1 }).populate("owner members", PEOPLE).lean(),
    Project.find({ invites: req.user.email.toLowerCase() }).populate("owner", "name").lean(),
  ]);

  return {
    projects: projects.map(({ invites, ...project }) => {
      const isOwner = String(project.owner?._id) === String(req.user._id);
      return { ...project, isOwner, invites: isOwner ? invites : [] };
    }),
    invitations: invited.map(({ _id, name, owner }) => ({ _id, name, from: owner?.name || "Someone" })),
  };
});

export const createProject = handle(async (req, res) => {
  const project = await Project.create({ ...readFields(req.body), owner: req.user._id });
  res.status(201);
  return { project };
});

export const updateProject = handle(async (req) => {
  const project = await getOwnProject(req);
  project.set(readFields(req.body));
  await project.save();
  return { project };
});

export const deleteProject = handle(async (req) => {
  await removeProject(await getOwnProject(req));
  return { message: "Project deleted" };
});

export const inviteMember = handle(async (req) => {
  if (req.user.isDemo) throw new HttpError(403, "Inviting people isn't available in the demo");
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!validator.isEmail(email)) throw new HttpError(400, "Enter a valid email address");

  const project = await getOwnProject(req);
  if (email === req.user.email.toLowerCase()) throw new HttpError(400, "You already own this project");
  await project.populate("members", "email");
  if (project.members.some((member) => member.email.toLowerCase() === email)) {
    throw new HttpError(409, "This person is already in the project");
  }
  if (!project.invites.includes(email) && project.invites.length >= 50) {
    throw new HttpError(400, "This project has too many open invitations");
  }
  await Project.updateOne({ _id: project._id }, { $addToSet: { invites: email } });
  return { message: "Invitation created" };
});

export const cancelInvite = handle(async (req) => {
  const project = await getOwnProject(req);
  await Project.updateOne({ _id: project._id }, { $pull: { invites: req.params.email.toLowerCase() } });
  return { message: "Invitation cancelled" };
});

export const acceptInvite = handle(async (req) => {
  const project = await getInvitedProject(req);
  await Project.updateOne(
    { _id: project._id },
    { $addToSet: { members: req.user._id }, $pull: { invites: req.user.email.toLowerCase() } }
  );
  return { message: `You joined ${project.name}` };
});

export const declineInvite = handle(async (req) => {
  const project = await getInvitedProject(req);
  await Project.updateOne({ _id: project._id }, { $pull: { invites: req.user.email.toLowerCase() } });
  return { message: "Invitation declined" };
});

export const removeMember = handle(async (req) => {
  const { id, userId } = req.params;
  const isSelf = userId === String(req.user._id);
  const project = await Project.findOne(
    isSelf ? { _id: id, members: req.user._id } : { _id: id, owner: req.user._id }
  );
  if (!project) throw new HttpError(404, "Project not found, or you are not its owner");
  await Project.updateOne({ _id: id }, { $pull: { members: userId } });
  await Task.updateMany({ project: id, assignee: userId }, { assignee: null });
  return { message: isSelf ? "You left the project" : "Member removed" };
});
