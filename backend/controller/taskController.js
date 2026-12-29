import Task from "../model/taskModel.js";
import Project from "../model/projectModel.js";
import { isInProject, projectFilter, taskFilter } from "../services/access.js";

const STATUSES = ["todo", "inprogress", "done"];
const FIELDS = ["title", "description", "priority", "dueDate"];
const MAX_SUBTASKS = 50;

const isYes = (value) => value === "Yes" || value === true;

const fail = (status, message) => Object.assign(new Error(message), { status });

// Tasks saved before the board existed have no status, so it comes from "completed"
const toResponse = (task) => {
  const data = task.toObject ? task.toObject() : task;
  return { ...data, status: data.status || (data.completed ? "done" : "todo") };
};

const sendError = (res, err) => {
  const status = err.status || (["ValidationError", "CastError"].includes(err.name) ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ success: false, message: status === 500 ? "Server Error" : err.message });
};

const readSubtasks = (value) => {
  if (!Array.isArray(value) || value.length > MAX_SUBTASKS) throw fail(400, `Use up to ${MAX_SUBTASKS} subtasks`);
  return value
    .map((item) => ({ title: String(item?.title ?? "").trim().slice(0, 200), completed: item?.completed === true }))
    .filter((item) => item.title);
};

const applyStatus = (task, { status, completed }) => {
  if (status !== undefined) {
    if (!STATUSES.includes(status)) throw fail(400, "Invalid status");
    task.status = status;
  } else if (completed !== undefined) {
    if (isYes(completed)) task.status = "done";
    else if (!task.status || task.status === "done") task.status = "todo";
  }
  if (task.status) task.completed = task.status === "done";
};

const applyProject = async (task, { project, assignee }, user) => {
  if (project === undefined && assignee === undefined) return;

  const currentId = task.project ? String(task.project) : null;
  const projectId = project === undefined ? currentId : project || null;

  if (projectId !== currentId && String(task.owner) !== String(user._id)) {
    throw fail(403, "Only the person who created this task can move it to another project");
  }
  if (!projectId) {
    task.project = null;
    task.assignee = null;
    return;
  }

  const found = await Project.findOne({ $and: [{ _id: String(projectId) }, projectFilter(user._id)] });
  if (!found) throw fail(404, "Project not found");

  const assigneeId = assignee === undefined ? (projectId === currentId ? task.assignee : null) : assignee || null;
  if (assigneeId && !isInProject(found, assigneeId)) throw fail(400, "Choose someone who is in this project");
  task.project = found._id;
  task.assignee = assigneeId;
};

const findTask = async (req) => {
  const task = await Task.findOne({ $and: [{ _id: req.params.id }, await taskFilter(req.user._id)] });
  if (!task) throw fail(404, "Task Not Found Or Not Yours");
  return task;
};

const applyBody = async (task, body, user) => {
  for (const field of FIELDS) if (body[field] !== undefined) task[field] = body[field];
  if (body.subtasks !== undefined) task.subtasks = readSubtasks(body.subtasks);
  applyStatus(task, body);
  await applyProject(task, body, user);
};

export const createTask = async (req, res) => {
  try {
    const task = new Task({ owner: req.user._id, status: "todo" });
    await applyBody(task, req.body || {}, req.user);
    await task.save();
    res.status(201).json({ success: true, task: toResponse(task) });
  } catch (err) {
    sendError(res, err);
  }
};

export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find(await taskFilter(req.user._id)).sort({ createdAt: -1 }).lean();
    res.json({ success: true, tasks: tasks.map(toResponse) });
  } catch (err) {
    sendError(res, err);
  }
};

export const getTaskById = async (req, res) => {
  try {
    res.json({ success: true, task: toResponse(await findTask(req)) });
  } catch (err) {
    sendError(res, err);
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await findTask(req);
    await applyBody(task, req.body || {}, req.user);
    await task.save();
    res.json({ success: true, task: toResponse(task) });
  } catch (err) {
    sendError(res, err);
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await findTask(req);
    const isCreator = String(task.owner) === String(req.user._id);
    if (!isCreator && !(await Project.exists({ _id: task.project, owner: req.user._id }))) {
      throw fail(403, "Only the task's creator or the project owner can delete it");
    }
    await Task.deleteOne({ _id: task._id });
    res.json({ success: true, message: "task Deleted" });
  } catch (err) {
    sendError(res, err);
  }
};
