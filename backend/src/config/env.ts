// Runtime configuration, read from the environment (see backend/.env.example).
export type SsoProtocol = "oidc" | "saml";

export interface AppConfig {
  port: number;
  databaseUrl?: string;
  db: { host: string; port: number; username: string; password: string; database: string };
  /** Public origin of the web app, e.g. https://tracker.example.com (used to build SSO redirect URLs). */
  appOrigin: string;
  /** Refuse / redirect plain-HTTP requests (AC-01.4). Off only for local development and tests. */
  enforceHttps: boolean;
  /** Express "trust proxy" setting so req.secure honours X-Forwarded-Proto behind a TLS terminator. */
  trustProxy: boolean;
  sessionSecret: string;
  sessionTtlHours: number;
  passwordFallback: boolean;
  sso: {
    protocol: SsoProtocol;
    oidc: { issuer: string; clientId: string; clientSecret: string; allowInsecure: boolean };
    saml: { entryPoint: string; issuer: string; idpCert: string; idpIssuer?: string };
  };
}

const bool = (v: string | undefined, dflt: boolean) =>
  v === undefined || v === "" ? dflt : ["1", "true", "yes", "on"].includes(v.toLowerCase());

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    port: Number(env.PORT || 3000),
    databaseUrl: env.DATABASE_URL || undefined,
    db: {
      host: env.DB_HOST || "localhost",
      port: Number(env.DB_PORT || 5432),
      username: env.DB_USERNAME || "",
      password: env.DB_PASSWORD || "",
      database: env.DB_NAME || "system_tracker",
    },
    appOrigin: env.APP_ORIGIN || "http://localhost:5173",
    enforceHttps: bool(env.ENFORCE_HTTPS, true),
    trustProxy: bool(env.TRUST_PROXY, false),
    sessionSecret: env.SESSION_SECRET || "",
    sessionTtlHours: Number(env.SESSION_TTL_HOURS || 12),
    passwordFallback: bool(env.PASSWORD_FALLBACK_ENABLED, false),
    sso: {
      protocol: env.SSO_PROTOCOL === "saml" ? "saml" : "oidc",
      oidc: {
        issuer: env.OIDC_ISSUER || "",
        clientId: env.OIDC_CLIENT_ID || "",
        clientSecret: env.OIDC_CLIENT_SECRET || "",
        allowInsecure: bool(env.OIDC_ALLOW_INSECURE, false),
      },
      saml: {
        entryPoint: env.SAML_ENTRY_POINT || "",
        issuer: env.SAML_SP_ISSUER || "system-tracker",
        idpCert: (env.SAML_IDP_CERT || "").replace(/\\n/g, "\n"),
        idpIssuer: env.SAML_IDP_ISSUER || undefined,
      },
    },
  };
}
