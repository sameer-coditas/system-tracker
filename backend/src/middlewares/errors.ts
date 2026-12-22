import type { ErrorRequestHandler } from "express";
import { HttpError } from "../services/errors";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    return void res.status(err.status).json({ error: err.message, ...(err.fields ? { fields: err.fields } : {}), ...(err.extra ?? {}) });
  }
  if (err?.type === "entity.parse.failed") return void res.status(400).json({ error: "Malformed JSON body" });
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Try again." });
};
