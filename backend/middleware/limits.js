import { rateLimit } from "express-rate-limit";

const MINUTE = 60 * 1000;

const createLimit = (minutes, limit, message, options) =>
  rateLimit({
    windowMs: minutes * MINUTE,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message },
    ...options,
  });

export const loginLimit = createLimit(15, 10, "Too many failed attempts. Please try again in 15 minutes.", {
  skipSuccessfulRequests: true,
});

export const passwordLimit = createLimit(15, 10, "Too many failed attempts. Please try again in 15 minutes.", {
  skipSuccessfulRequests: true,
});

export const registerLimit = createLimit(60, 20, "Too many new accounts. Please try again later.");

export const demoLimit = createLimit(60, 10, "Too many demo accounts. Please try again later.");
