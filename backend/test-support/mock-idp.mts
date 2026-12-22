// Test SSO provider (test-cases.md §2 "Sign-in configuration"): one HTTP server offering
// OIDC (authorization code + PKCE, form_post) and SAML 2.0 (HTTP-POST binding, signed assertions).
// Used by the backend integration tests and by the Playwright E2E run. Never part of the production build.
//
// Standalone:  node backend/test-support/mock-idp.mts   (env: MOCK_IDP_PORT, MOCK_IDP_CLIENT_ID,
//              MOCK_IDP_CLIENT_SECRET, MOCK_IDP_SAML_ACS, MOCK_IDP_SAML_AUDIENCE)
import { createHash, generateKeyPairSync, randomBytes, randomUUID, type KeyObject } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { SignJWT, exportJWK } from "jose";
import { SignedXml } from "xml-crypto";

export interface MockIdpOptions {
  port?: number;
  clientId?: string;
  clientSecret?: string;
  samlAcsUrl?: string;
  samlAudience?: string;
}

export interface MockIdp {
  issuer: string;
  samlEntryPoint: string;
  samlIssuer: string;
  /** PEM public key of the SAML signing key (what the SP is configured with). */
  samlPublicKeyPem: string;
  /** Build a SAML Response for `email`. sign: "valid" | "invalid" (signed by a different key) | "none". */
  samlResponse(o: { email: string; name?: string; acsUrl?: string; audience?: string; sign?: "valid" | "invalid" | "none"; status?: "success" | "failed" }): string;
  close(): Promise<void>;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function readBody(req: IncomingMessage): Promise<URLSearchParams> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => resolve(new URLSearchParams(data)));
    req.on("error", reject);
  });
}

function autoPost(res: ServerResponse, action: string, fields: Record<string, string>) {
  const inputs = Object.entries(fields)
    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
    .join("");
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(`<!doctype html><html><body onload="document.forms[0].submit()">
<form method="post" action="${esc(action)}">${inputs}<noscript><button>Continue</button></noscript></form></body></html>`);
}

function loginPage(res: ServerResponse, title: string, action: string, hidden: Record<string, string>) {
  const inputs = Object.entries(hidden)
    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
    .join("");
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(`<!doctype html><html lang="en"><head><title>${esc(title)}</title></head><body>
<main><h1>${esc(title)}</h1><p>Test identity provider</p>
<form method="post" action="${esc(action)}">${inputs}
<label for="email">Email</label> <input id="email" name="email" type="email" autocomplete="username">
<button type="submit" name="decision" value="allow">Continue</button>
<button type="submit" name="decision" value="cancel">Cancel</button>
</form></main></body></html>`);
}

const displayName = (email: string) =>
  email.split("@")[0].split(/[._-]/).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");

function samlXml(o: { id: string; issuer: string; email: string; name: string; acsUrl: string; audience: string; status: "success" | "failed" }): string {
  const now = new Date();
  const iso = (d: Date) => d.toISOString();
  const later = new Date(now.getTime() + 5 * 60_000);
  const before = new Date(now.getTime() - 60_000);
  const statusCode = o.status === "success" ? "urn:oasis:names:tc:SAML:2.0:status:Success" : "urn:oasis:names:tc:SAML:2.0:status:Responder";
  const assertion =
    o.status === "success"
      ? `<saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="_a${randomUUID()}" Version="2.0" IssueInstant="${iso(now)}">` +
        `<saml:Issuer>${esc(o.issuer)}</saml:Issuer>` +
        `<saml:Subject><saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">${esc(o.email)}</saml:NameID>` +
        `<saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer"><saml:SubjectConfirmationData NotOnOrAfter="${iso(later)}" Recipient="${esc(o.acsUrl)}"/></saml:SubjectConfirmation></saml:Subject>` +
        `<saml:Conditions NotBefore="${iso(before)}" NotOnOrAfter="${iso(later)}"><saml:AudienceRestriction><saml:Audience>${esc(o.audience)}</saml:Audience></saml:AudienceRestriction></saml:Conditions>` +
        `<saml:AuthnStatement AuthnInstant="${iso(now)}" SessionIndex="_s${o.id}"><saml:AuthnContext><saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport</saml:AuthnContextClassRef></saml:AuthnContext></saml:AuthnStatement>` +
        `<saml:AttributeStatement><saml:Attribute Name="email"><saml:AttributeValue>${esc(o.email)}</saml:AttributeValue></saml:Attribute>` +
        `<saml:Attribute Name="name"><saml:AttributeValue>${esc(o.name)}</saml:AttributeValue></saml:Attribute></saml:AttributeStatement>` +
        `</saml:Assertion>`
      : "";
  return (
    `<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="_r${o.id}" Version="2.0" IssueInstant="${iso(now)}" Destination="${esc(o.acsUrl)}">` +
    `<saml:Issuer>${esc(o.issuer)}</saml:Issuer><samlp:Status><samlp:StatusCode Value="${statusCode}"/></samlp:Status>` +
    assertion +
    `</samlp:Response>`
  );
}

function signAssertion(xml: string, key: KeyObject): string {
  const sig = new SignedXml({
    privateKey: key.export({ format: "pem", type: "pkcs8" }) as string,
    canonicalizationAlgorithm: "http://www.w3.org/2001/10/xml-exc-c14n#",
    signatureAlgorithm: "http://www.w3.org/2001/04/xmldsig-more#rsa-sha256",
  });
  sig.addReference({
    xpath: "//*[local-name(.)='Assertion']",
    transforms: ["http://www.w3.org/2000/09/xmldsig#enveloped-signature", "http://www.w3.org/2001/10/xml-exc-c14n#"],
    digestAlgorithm: "http://www.w3.org/2001/04/xmlenc#sha256",
  });
  sig.computeSignature(xml, {
    location: { reference: "//*[local-name(.)='Assertion']/*[local-name(.)='Issuer']", action: "after" },
  });
  return sig.getSignedXml();
}

export async function startMockIdp(opts: MockIdpOptions = {}): Promise<MockIdp> {
  const clientId = opts.clientId ?? "system-tracker";
  const clientSecret = opts.clientSecret ?? "test-secret";
  const oidcKeys = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const samlKeys = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const rogueKeys = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = { ...(await exportJWK(oidcKeys.publicKey)), kid: "mock-1", alg: "RS256", use: "sig" };
  const codes = new Map<string, { email: string; nonce?: string; challenge?: string; redirectUri: string }>();

  let issuer = "";
  let samlIssuer = "";

  const samlResponse: MockIdp["samlResponse"] = (o) => {
    const xml = samlXml({
      id: randomUUID(),
      issuer: samlIssuer,
      email: o.email,
      name: o.name ?? displayName(o.email),
      acsUrl: o.acsUrl ?? opts.samlAcsUrl ?? "",
      audience: o.audience ?? opts.samlAudience ?? "system-tracker",
      status: o.status ?? "success",
    });
    const sign = o.status === "failed" ? "none" : (o.sign ?? "valid");
    const out = sign === "none" ? xml : signAssertion(xml, sign === "valid" ? samlKeys.privateKey : rogueKeys.privateKey);
    return Buffer.from(out).toString("base64");
  };

  const server: Server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", issuer);
      if (req.method === "GET" && url.pathname === "/.well-known/openid-configuration") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
          issuer,
          authorization_endpoint: `${issuer}/authorize`,
          token_endpoint: `${issuer}/token`,
          jwks_uri: `${issuer}/jwks`,
          response_types_supported: ["code"],
          response_modes_supported: ["query", "form_post"],
          subject_types_supported: ["public"],
          id_token_signing_alg_values_supported: ["RS256"],
          code_challenge_methods_supported: ["S256"],
          token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post"],
          scopes_supported: ["openid", "email", "profile"],
        }));
        return;
      }
      if (req.method === "GET" && url.pathname === "/jwks") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ keys: [jwk] }));
        return;
      }
      if (req.method === "GET" && url.pathname === "/authorize") {
        const p = url.searchParams;
        if (p.get("client_id") !== clientId) { res.writeHead(400); res.end("unknown client"); return; }
        loginPage(res, "Sign in to the test SSO provider (OIDC)", "/authorize/decision", {
          redirect_uri: p.get("redirect_uri") ?? "",
          state: p.get("state") ?? "",
          nonce: p.get("nonce") ?? "",
          code_challenge: p.get("code_challenge") ?? "",
          response_mode: p.get("response_mode") ?? "query",
        });
        return;
      }
      if (req.method === "POST" && url.pathname === "/authorize/decision") {
        const b = await readBody(req);
        const redirectUri = b.get("redirect_uri") ?? "";
        const fields: Record<string, string> = {};
        if (b.get("state")) fields.state = b.get("state")!;
        if (b.get("decision") !== "allow" || !b.get("email")) {
          fields.error = "access_denied";
          fields.error_description = "The user cancelled sign-in";
        } else {
          const code = randomBytes(16).toString("hex");
          codes.set(code, { email: b.get("email")!, nonce: b.get("nonce") || undefined, challenge: b.get("code_challenge") || undefined, redirectUri });
          fields.code = code;
        }
        fields.iss = issuer;
        if (b.get("response_mode") === "form_post") autoPost(res, redirectUri, fields);
        else { const u = new URL(redirectUri); for (const [k, v] of Object.entries(fields)) u.searchParams.set(k, v); res.writeHead(302, { location: u.href }); res.end(); }
        return;
      }
      if (req.method === "POST" && url.pathname === "/token") {
        const b = await readBody(req);
        let id = b.get("client_id"), secret = b.get("client_secret");
        const auth = req.headers.authorization;
        if (auth?.startsWith("Basic ")) {
          const [u, s] = Buffer.from(auth.slice(6), "base64").toString().split(":");
          id = decodeURIComponent(u); secret = decodeURIComponent(s);
        }
        const grant = codes.get(b.get("code") ?? "");
        const fail = (e: string) => { res.writeHead(400, { "content-type": "application/json" }); res.end(JSON.stringify({ error: e })); };
        if (id !== clientId || secret !== clientSecret) return fail("invalid_client");
        if (!grant || grant.redirectUri !== b.get("redirect_uri")) return fail("invalid_grant");
        if (grant.challenge) {
          const verifier = b.get("code_verifier") ?? "";
          const computed = createHash("sha256").update(verifier).digest("base64url");
          if (computed !== grant.challenge) return fail("invalid_grant");
        }
        codes.delete(b.get("code")!);
        const idToken = await new SignJWT({ email: grant.email, name: displayName(grant.email), ...(grant.nonce ? { nonce: grant.nonce } : {}) })
          .setProtectedHeader({ alg: "RS256", kid: "mock-1" })
          .setIssuer(issuer).setAudience(clientId).setSubject(grant.email)
          .setIssuedAt().setExpirationTime("5m")
          .sign(oidcKeys.privateKey);
        res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
        res.end(JSON.stringify({ access_token: randomBytes(16).toString("hex"), token_type: "Bearer", expires_in: 300, id_token: idToken }));
        return;
      }
      if (req.method === "GET" && url.pathname === "/saml/sso") {
        loginPage(res, "Sign in to the test SSO provider (SAML)", "/saml/decision", {
          RelayState: url.searchParams.get("RelayState") ?? "",
        });
        return;
      }
      if (req.method === "POST" && url.pathname === "/saml/decision") {
        const b = await readBody(req);
        const ok = b.get("decision") === "allow" && !!b.get("email");
        const xml = samlResponse({ email: b.get("email") || "unknown@example.com", status: ok ? "success" : "failed" });
        autoPost(res, opts.samlAcsUrl ?? "", { SAMLResponse: xml, RelayState: b.get("RelayState") ?? "" });
        return;
      }
      res.writeHead(404); res.end("not found");
    } catch (err) {
      res.writeHead(500); res.end(String(err));
    }
  });

  await new Promise<void>((resolve) => server.listen(opts.port ?? 0, "127.0.0.1", resolve));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : opts.port;
  issuer = `http://localhost:${port}`;
  samlIssuer = `${issuer}/saml`;

  return {
    issuer,
    samlEntryPoint: `${issuer}/saml/sso`,
    samlIssuer,
    samlPublicKeyPem: samlKeys.publicKey.export({ format: "pem", type: "spki" }) as string,
    samlResponse,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

// Standalone mode (dev / Playwright): print the SAML public key so the backend can be configured with it.
if (import.meta.url === `file://${process.argv[1]}`) {
  const idp = await startMockIdp({
    port: Number(process.env.MOCK_IDP_PORT || 4000),
    clientId: process.env.MOCK_IDP_CLIENT_ID,
    clientSecret: process.env.MOCK_IDP_CLIENT_SECRET,
    samlAcsUrl: process.env.MOCK_IDP_SAML_ACS,
    samlAudience: process.env.MOCK_IDP_SAML_AUDIENCE,
  });
  console.log(`mock IdP listening on ${idp.issuer}`);
}
