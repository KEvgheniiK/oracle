import type { Request, Response, NextFunction } from "express";

export function apiKeyAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const apiKey = process.env["API_KEY"];

  if (!apiKey) {
    // If API_KEY not configured, skip auth in development
    if (process.env["NODE_ENV"] !== "production") {
      next();
      return;
    }
    res.status(500).json({ error: "API_KEY not configured", code: "CONFIG_ERROR" });
    return;
  }

  const provided = req.headers["x-api-key"];
  if (!provided || provided !== apiKey) {
    res.status(401).json({ error: "Invalid or missing API key", code: "UNAUTHORIZED" });
    return;
  }

  next();
}
