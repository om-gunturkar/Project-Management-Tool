import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

process.env.JWT_SECRET ||= "test-secret";
process.env.EMAIL_USER = "";
process.env.EMAIL_PASS = "";

const { default: app } = await import("../app.js");
const { sendReminders } = await import("../services/reminders.js");
const { default: User } = await import("../model/userModel.js");

const PASSWORD = "password1";
let memoryServer;
let server;
let baseUrl;
let counter = 0;

const call = async (method, path, { token, body, headers } = {}) => {
  const res = await fetch(baseUrl + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, data: await res.json().catch(() => null) };
};

const createUser = async (name = "Asha") => {
  const email = `${name.toLowerCase()}${++counter}@example.com`;
  const user = await User.create({ name, email, password: await bcrypt.hash(PASSWORD, 4) });
  const token = jwt.sign({ id: user._id, version: 0 }, process.env.JWT_SECRET);
  return { id: String(user._id), token, email };
};

const createTask = async (token, body = {}) =>
  (await call("POST", "/tasks/gp", { token, body: { title: "Task", dueDate: "2030-01-01", ...body } })).data.task;

const createTeam = async () => {
  const owner = await createUser("Owner");
  const member = await createUser("Member");
  const { data } = await call("POST", "/projects", { token: owner.token, body: { name: "Website" } });
  const id = data.project._id;
  await call("POST", `/projects/${id}/invites`, { token: owner.token, body: { email: member.email.toUpperCase() } });
  await call("POST", `/projects/${id}/accept`, { token: member.token });
  return { owner, member, id };
};

before(async () => {
  let uri = process.env.TEST_MONGO_URI;
  if (!uri) {
    const { MongoMemoryServer } = await import("mongodb-memory-server-core");
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }
  await mongoose.connect(uri, { dbName: `focusflow_test_${Date.now()}` });
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server?.close();
  await memoryServer?.stop();
});

test("register, log in and reject bad input", async () => {
  const body = { name: "Asha", email: "asha@example.com", password: PASSWORD };
  assert.equal((await call("POST", "/user/register", { body })).status, 201);
  assert.equal((await call("POST", "/user/register", { body })).status, 409);
  const login = await call("POST", "/user/login", { body });
  assert.equal(login.status, 200);
  assert.equal(login.data.user.password, undefined);
  assert.equal((await call("POST", "/user/login", { body: { email: { $ne: null }, password: PASSWORD } })).status, 400);
  assert.equal((await call("GET", "/tasks/gp")).status, 401);
});

test("profile and password changes", async () => {
  const { token, email } = await createUser();
  const profile = await call("PUT", "/user/profile", { token, body: { name: "New Name", email } });
  assert.deepEqual(profile.data.user, { name: "New Name", email });
  assert.equal((await call("PUT", "/user/password", { token, body: { currentPassword: PASSWORD, newPassword: "short" } })).status, 400);
  assert.equal((await call("PUT", "/user/password", { token, body: { currentPassword: PASSWORD, newPassword: "password2" } })).status, 200);
});

test("task status and completed stay in step", async () => {
  const { token } = await createUser();
  const task = await createTask(token);
  assert.equal(task.status, "todo");
  const update = async (body) => (await call("PUT", `/tasks/${task._id}/gp`, { token, body })).data.task;
  assert.equal((await update({ status: "done" })).completed, true);
  assert.equal((await update({ completed: "No" })).status, "todo");
  assert.equal((await update({ status: "inprogress" })).completed, false);
  assert.equal((await update({ title: "Renamed" })).status, "inprogress");
  assert.equal((await call("PUT", `/tasks/${task._id}/gp`, { token, body: { status: "later" } })).status, 400);
});

test("older tasks without a status still load", async () => {
  const { id, token } = await createUser();
  await mongoose.connection.collection("tasks").insertOne({
    title: "Old", priority: "Low", completed: true, owner: new mongoose.Types.ObjectId(id), createdAt: new Date(),
  });
  const { data } = await call("GET", "/tasks/gp", { token });
  assert.equal(data.tasks[0].status, "done");
});

test("subtasks are cleaned and saved", async () => {
  const { token } = await createUser();
  const task = await createTask(token, { subtasks: [{ title: " One ", completed: true }, { title: "  " }] });
  assert.deepEqual(task.subtasks, [{ title: "One", completed: true }]);
});

test("people cannot reach each other's personal tasks", async () => {
  const [a, b] = [await createUser(), await createUser()];
  const task = await createTask(a.token);
  assert.equal((await call("GET", `/tasks/${task._id}/gp`, { token: b.token })).status, 404);
  assert.equal((await call("PUT", `/tasks/${task._id}/gp`, { token: b.token, body: { title: "x" } })).status, 404);
  assert.equal((await call("DELETE", `/tasks/${task._id}/gp`, { token: b.token })).status, 404);
  const stolen = await call("PUT", `/tasks/${task._id}/gp`, { token: a.token, body: { owner: b.id } });
  assert.equal(stolen.data.task.owner, a.id);
});

test("an invited person joins only after accepting", async () => {
  const [owner, guest] = [await createUser(), await createUser()];
  const id = (await call("POST", "/projects", { token: owner.token, body: { name: "P" } })).data.project._id;
  await call("POST", `/projects/${id}/invites`, { token: owner.token, body: { email: guest.email } });
  const before = (await call("GET", "/projects", { token: guest.token })).data;
  assert.equal(before.projects.length, 0);
  assert.equal(before.invitations.length, 1);
  await call("POST", `/projects/${id}/accept`, { token: guest.token });
  const joined = (await call("GET", "/projects", { token: guest.token })).data;
  assert.equal(joined.projects[0].members.length, 1);
  assert.equal(joined.projects[0].members[0].password, undefined);
  assert.equal(joined.invitations.length, 0);
  assert.equal((await call("POST", `/projects/${id}/accept`, { token: (await createUser()).token })).status, 404);
});

test("project permissions", async () => {
  const { owner, member, id } = await createTeam();
  const outsider = await createUser("Outsider");
  const task = await createTask(owner.token, { project: id, assignee: member.id });
  const path = `/tasks/${task._id}/gp`;
  assert.equal(task.assignee, member.id);
  assert.equal((await call("PUT", path, { token: member.token, body: { status: "done" } })).status, 200);
  assert.equal((await call("PUT", path, { token: member.token, body: { project: "" } })).status, 403);
  assert.equal((await call("DELETE", path, { token: member.token })).status, 403);
  assert.equal((await call("GET", path, { token: outsider.token })).status, 404);
  assert.equal((await call("PUT", path, { token: owner.token, body: { assignee: outsider.id } })).status, 400);
  assert.equal((await call("POST", "/tasks/gp", { token: outsider.token, body: { title: "x", project: id } })).status, 404);
  for (const [method, route] of [["PUT", ""], ["DELETE", ""], ["POST", "/invites"], ["DELETE", `/members/${owner.id}`]]) {
    const res = await call(method, `/projects/${id}${route}`, { token: member.token, body: { name: "x", email: "x@example.com" } });
    assert.equal(res.status, 404, `${method} ${route}`);
  }
});

test("a removed member loses access", async () => {
  const { owner, member, id } = await createTeam();
  const own = await createTask(member.token, { project: id });
  await createTask(owner.token, { project: id, assignee: member.id });
  await call("DELETE", `/projects/${id}/members/${member.id}`, { token: owner.token });
  assert.equal((await call("GET", "/tasks/gp", { token: member.token })).data.tasks.length, 0);
  assert.equal((await call("PUT", `/tasks/${own._id}/gp`, { token: member.token, body: { title: "x" } })).status, 404);
  assert.ok((await call("GET", "/tasks/gp", { token: owner.token })).data.tasks.every((task) => !task.assignee));
});

test("deleting a project keeps its tasks", async () => {
  const { owner, member, id } = await createTeam();
  await createTask(member.token, { project: id });
  await call("DELETE", `/projects/${id}`, { token: owner.token });
  const { tasks } = (await call("GET", "/tasks/gp", { token: member.token })).data;
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].project, null);
});

test("deleting an account keeps the team's work", async () => {
  const { owner, member, id } = await createTeam();
  await createTask(member.token, { project: id, title: "Team task" });
  await createTask(member.token);
  assert.equal((await call("DELETE", "/user", { token: member.token, body: { password: "wrong-one" } })).status, 401);
  assert.equal((await call("DELETE", "/user", { token: member.token, body: { password: PASSWORD } })).status, 200);
  const { tasks } = (await call("GET", "/tasks/gp", { token: owner.token })).data;
  assert.deepEqual(tasks.map((task) => [task.title, task.owner]), [["Team task", owner.id]]);
});

test("logging out of all devices ends old sessions", async () => {
  const { token } = await createUser();
  await call("POST", "/user/logout-all", { token });
  assert.equal((await call("GET", "/tasks/gp", { token })).status, 401);
});

test("the demo has sample data and limits", async () => {
  const { data } = await call("POST", "/user/demo");
  const { token } = data;
  assert.equal((await call("GET", "/tasks/gp", { token })).data.tasks.length, 6);
  const { projects } = (await call("GET", "/projects", { token })).data;
  assert.equal(projects.length, 1);
  assert.equal((await call("POST", `/projects/${projects[0]._id}/invites`, { token, body: { email: "a@example.com" } })).status, 403);
  assert.equal((await call("PUT", "/user/profile", { token, body: { name: "x", email: "x@example.com" } })).status, 403);
  await User.updateOne({ _id: data.user.id }, { createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) });
  await call("POST", "/user/demo");
  assert.equal(await User.countDocuments({ _id: data.user.id }), 0);
});

test("reminders go to the person responsible, once", async () => {
  const { owner, member, id } = await createTeam();
  await User.updateMany({ _id: { $in: [owner.id, member.id] } }, { emailReminders: true });
  await createTask(owner.token, { title: "For member", project: id, assignee: member.id, dueDate: "2031-05-02" });
  await createTask(owner.token, { title: "For owner", project: id, dueDate: "2031-05-02" });
  const mails = [];
  const transport = { sendMail: async (mail) => mails.push(mail) };
  const now = new Date("2031-05-01T06:00:00Z");
  await sendReminders(transport, now);
  await sendReminders(transport, now);
  assert.equal(mails.length, 2);
  assert.match(mails.find((mail) => mail.to === member.email).text, /For member/);
  assert.doesNotMatch(mails.find((mail) => mail.to === owner.email).text, /For member/);
});

test("only the app's own sites may call the API", async () => {
  const origin = async (value) =>
    (await call("GET", "/tasks/gp", { headers: { Origin: value } })).headers.get("access-control-allow-origin");
  assert.equal(await origin("https://evil.example"), null);
  assert.equal(await origin("http://localhost:5173"), "http://localhost:5173");
});

test("the reminder job needs its secret", async () => {
  process.env.CRON_SECRET = "cron-secret";
  assert.equal((await call("GET", "/cron/reminders")).status, 401);
  assert.equal((await call("GET", "/cron/reminders", { token: "cron-secret" })).status, 200);
});

test("repeated failed logins are blocked", async () => {
  const attempts = [];
  for (let i = 0; i < 12; i++) {
    attempts.push((await call("POST", "/user/login", { body: { email: "nobody@example.com", password: "wrong-one" } })).status);
  }
  assert.equal(attempts.at(-1), 429);
});
