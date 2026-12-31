import { rateLimit } from "express-rate-limit";
const option = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: "draft-8",
  legacyHeaders: false,
};

export const apiLimit = rateLimit({
  ...option,
  limit: 1000,
  handler: (req, res) => {
    return res
      .status(429)
      .json({ message: "Request quá nhiều lần. Vui lòng thử lại sau 15 phút" });
  },
});

export const authLimit = rateLimit({
  ...option,
  limit: 10,
  skipSuccessfulRequests: true,
  handler: (req, res) => {
    return res
      .status(429)
      .json({ message: "Request quá nhiều lần. Vui lòng thử lại sau 15 phút" });
  },
});
