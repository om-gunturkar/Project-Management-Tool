import User from "../model/userModel.js";
import Task from "../model/taskModel.js";
import Project from "../model/projectModel.js";

export const removeProject = async (project) => {
  await Task.updateMany({ project: project._id }, { project: null, assignee: null });
  await Project.deleteOne({ _id: project._id });
};

export const removeAccount = async (userId) => {
  for (const project of await Project.find({ owner: userId })) await removeProject(project);

  for (const project of await Project.find({ members: userId })) {
    await Task.updateMany({ project: project._id, owner: userId }, { owner: project.owner });
    await Task.updateMany({ project: project._id, assignee: userId }, { assignee: null });
    await Project.updateOne({ _id: project._id }, { $pull: { members: userId } });
  }

  // Tasks left behind in projects this person was removed from
  const others = await Task.find({ owner: userId, project: { $ne: null } });
  for (const task of others) {
    const project = await Project.findById(task.project);
    if (project) await Task.updateOne({ _id: task._id }, { owner: project.owner });
  }

  await Task.deleteMany({ owner: userId });
  await User.deleteOne({ _id: userId });
};
