import nodemailer from "nodemailer";
import User from "../model/userModel.js";
import Task from "../model/taskModel.js";
import { getProjectIds } from "./access.js";

const { EMAIL_USER, EMAIL_PASS } = process.env;
const TIME_ZONE = process.env.REMINDER_TIMEZONE || "Asia/Kolkata";
const START_HOUR = 8;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export const emailConfigured = Boolean(EMAIL_USER && EMAIL_PASS);

const defaultTransport = emailConfigured
  ? nodemailer.createTransport({
      service: "gmail",
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    })
  : null;

const localHour = (now) =>
  Number(new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", hourCycle: "h23" }).format(now));

const tomorrowRange = (now) => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
  const start = new Date(new Date(`${today}T00:00:00.000Z`).getTime() + DAY);
  return { start, end: new Date(start.getTime() + DAY) };
};

export const sendReminders = async (transport = defaultTransport, now = new Date()) => {
  if (localHour(now) < START_HOUR) return 0;

  const { start, end } = tomorrowRange(now);
  const users = await User.find({ emailReminders: true }).select("name email");
  let sent = 0;

  for (const user of users) {
    try {
      const project = { $in: await getProjectIds(user._id) };
      const tasks = await Task.find({
        $or: [
          { owner: user._id, project: null },
          { owner: user._id, assignee: null, project },
          { assignee: user._id, project },
        ],
        completed: false,
        dueDate: { $gte: start, $lt: end },
      });
      const due = tasks.filter((task) => task.remindedFor?.getTime() !== task.dueDate.getTime());
      if (due.length === 0) continue;

      await transport.sendMail({
        from: `FocusFlow <${EMAIL_USER}>`,
        to: user.email,
        subject: due.length === 1 ? "1 task is due tomorrow" : `${due.length} tasks are due tomorrow`,
        text: [
          `Hi ${user.name},`,
          "",
          "Due tomorrow:",
          ...due.map((task) => `- ${task.title} (${task.priority} priority)`),
          "",
          "You can turn these emails off in FocusFlow under Settings > Preferences.",
        ].join("\n"),
      });

      await Promise.all(
        due.map((task) => Task.updateOne({ _id: task._id }, { remindedFor: task.dueDate }))
      );
      sent += 1;
    } catch (err) {
      console.error(`Reminder email failed for user ${user._id}:`, err.message);
    }
  }

  return sent;
};

export const startReminders = () => {
  if (!emailConfigured) {
    console.log("Email reminders are off: add EMAIL_USER and EMAIL_PASS to .env to turn them on");
    return;
  }

  const run = () => sendReminders().catch((err) => console.error("Reminder check failed:", err.message));
  setTimeout(run, 30 * 1000);
  setInterval(run, HOUR);
};
