import Project from "../model/projectModel.js";

export const projectFilter = (userId) => ({ $or: [{ owner: userId }, { members: userId }] });

export const getProjectIds = async (userId) =>
  (await Project.find(projectFilter(userId)).select("_id").lean()).map((project) => project._id);

export const taskFilter = async (userId) => ({
  $or: [{ owner: userId, project: null }, { project: { $in: await getProjectIds(userId) } }],
});

export const isInProject = (project, userId) =>
  [project.owner, ...project.members].some((id) => String(id) === String(userId));
