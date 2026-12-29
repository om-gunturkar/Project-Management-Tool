import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { allowedOrigins, isProduction } from "./config/env.js";
import userRouter from "./routes/userRoute.js";
import taskRouter from "./routes/taskRoute.js";
import projectRouter from "./routes/projectRoute.js";
import cronRouter from "./routes/cronRoute.js";

const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

const isAllowed = (origin) =>
  !origin || allowedOrigins.includes(origin) || (!isProduction && LOCAL_ORIGIN.test(origin));

const app = express();

// Hosts such as Render put one proxy in front of the app, and login limits need the visitor's real IP
if (isProduction) app.set("trust proxy", 1);

app.use(cors({ origin: (origin, callback) => callback(null, isAllowed(origin)) }));
app.use(express.json());

app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
  } catch {
    return res.status(503).json({ success: false, message: "The database isn't available right now. Please try again." });
  }
  next();
});

app.use("/api/user", userRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/projects", projectRouter);
app.use("/api/cron", cronRouter);

app.get("/", (req, res) => {
  res.send("API Working");
});

export default app;
