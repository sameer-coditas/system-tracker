import "reflect-metadata";
import cookieParser from "cookie-parser";
import express, { type Express, type Router } from "express";
import helmet from "helmet";
import type { DataSource } from "typeorm";
import type { AppConfig } from "./config/env";
import { adminController } from "./controllers/admin.controller";
import { authController } from "./controllers/auth.controller";
import { apiGate, loadSession } from "./middlewares/authenticate";
import { errorHandler } from "./middlewares/errors";
import { enforceHttps } from "./middlewares/https";
import { buildApiRouter } from "./routes/api";
import { isPublicRequest } from "./routes/registry";
import { SsoService } from "./services/auth/sso.service";
import { SessionService } from "./services/session.service";
import { SeverityService } from "./services/severity.service";
import { TeamService } from "./services/team.service";
import { UserService } from "./services/user.service";

export interface AppServices {
  sessions: SessionService;
  users: UserService;
  teams: TeamService;
  severity: SeverityService;
  sso: SsoService;
}

export interface AppContext {
  app: Express;
  /** The /api router; other modules add routes to it with defineRoute(). */
  apiRouter: Router;
  services: AppServices;
}

export async function createApp({ config, dataSource }: { config: AppConfig; dataSource: DataSource }): Promise<AppContext> {
  if (!config.sessionSecret) throw new Error("SESSION_SECRET must be set");
  const services: AppServices = {
    sessions: new SessionService(dataSource, config.sessionTtlHours),
    users: new UserService(dataSource),
    teams: new TeamService(dataSource),
    severity: new SeverityService(dataSource),
    sso: new SsoService(config),
  };

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy);
  app.use(enforceHttps(config.enforceHttps));
  app.use(helmet());
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "200kb" }));
  app.use(cookieParser(config.sessionSecret));

  const auth = authController({ cfg: config, ds: dataSource, sso: services.sso, sessions: services.sessions });
  const admin = adminController(services);
  const apiRouter = buildApiRouter(auth, admin);

  app.use("/api", loadSession(services.sessions), apiGate(isPublicRequest), apiRouter);
  app.use("/api", (_req, res) => void res.status(404).json({ error: "Not found" }));
  app.use(errorHandler);
  return { app, apiRouter, services };
}
