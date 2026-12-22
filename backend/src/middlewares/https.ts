import type { RequestHandler } from "express";

/** AC-01.4 / NFR-05: plain HTTP is never served with content. GET/HEAD are redirected to HTTPS, anything else is refused. */
export function enforceHttps(enabled: boolean): RequestHandler {
  return (req, res, next) => {
    if (!enabled || req.secure) return next();
    if (req.method === "GET" || req.method === "HEAD") {
      return void res.status(308).set("Location", `https://${req.get("host") ?? "localhost"}${req.originalUrl}`).end();
    }
    res.status(403).json({ error: "HTTPS is required" });
  };
}
