import "./config/env.js";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { startReminders } from "./services/reminders.js";

const port = process.env.PORT || 4000;

connectDB().catch(() => {});

app.listen(port, () => {
  console.log(`Server started on http://localhost:${port}`);
  startReminders();
});
