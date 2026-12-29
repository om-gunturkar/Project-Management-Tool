import express from "express";
import { emailConfigured, sendReminders } from "../services/reminders.js";

const cronRouter = express.Router();

// Vercel calls this once a day (see vercel.json) and sends CRON_SECRET in the header
cronRouter.get("/reminders", async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  if (!emailConfigured) return res.json({ success: true, sent: 0 });
  try {
    res.json({ success: true, sent: await sendReminders() });
  } catch (err) {
    console.error("Reminder check failed:", err.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

export default cronRouter;
