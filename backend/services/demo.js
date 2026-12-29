import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import User from "../model/userModel.js";
import Task from "../model/taskModel.js";
import Project from "../model/projectModel.js";
import { removeAccount } from "./accounts.js";

const DAY = 24 * 60 * 60 * 1000;

const dayFromNow = (days) =>
  new Date(`${new Date(Date.now() + days * DAY).toISOString().slice(0, 10)}T00:00:00.000Z`);

const TASKS = [
  { title: "Design the home page", description: "Header, product highlights and footer", priority: "High", status: "inprogress", days: 1, inProject: true, subtasks: [["Sketch the layout", true], ["Pick colours", true], ["Build the final design", false]] },
  { title: "Write the About page", description: "Short story of the shop and the team", priority: "Medium", status: "todo", days: 4, inProject: true },
  { title: "Test on mobile phones", description: "Check menus, forms and images", priority: "High", status: "todo", days: 6, inProject: true, subtasks: [["Android", false], ["iPhone", false]] },
  { title: "Choose a hosting plan", description: "Compare price and speed", priority: "Low", status: "done", days: -1, inProject: true },
  { title: "Buy groceries", description: "Milk, bread, eggs and spinach", priority: "Low", status: "todo", days: 0 },
  { title: "Book a dentist appointment", description: "Routine check-up", priority: "Medium", status: "done", days: -2 },
];

export const createDemoUser = async () => {
  const expired = await User.find({ isDemo: true, createdAt: { $lt: new Date(Date.now() - DAY) } }).limit(20);
  for (const user of expired) await removeAccount(user._id);

  const user = await User.create({
    name: "Demo User",
    email: `demo-${crypto.randomBytes(5).toString("hex")}@demo.invalid`,
    password: await bcrypt.hash(crypto.randomUUID(), 10),
    isDemo: true,
  });
  const project = await Project.create({
    name: "Shop website",
    description: "Launch a small online shop",
    owner: user._id,
  });
  await Task.insertMany(
    TASKS.map(({ days, inProject, subtasks = [], ...task }) => ({
      ...task,
      completed: task.status === "done",
      dueDate: dayFromNow(days),
      owner: user._id,
      project: inProject ? project._id : null,
      subtasks: subtasks.map(([title, completed]) => ({ title, completed })),
    }))
  );
  return user;
};
