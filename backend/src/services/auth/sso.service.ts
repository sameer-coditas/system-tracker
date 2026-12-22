// AC-01.1 sign-in through the organization's SSO, over OIDC (authorization code + PKCE, form_post)
// or SAML 2.0 (HTTP-POST binding, signed assertions). One callback route serves both: POST /api/auth/sso/callback.
import { SAML, ValidateInResponseTo } from "@node-saml/node-saml";
import * as oidc from "openid-client";
import type { AppConfig } from "../../config/env";

export class SsoError extends Error {}

/** State kept between /sso/start and the callback, in a signed, short-lived HttpOnly cookie. */
export interface SsoTransaction {
  verifier?: string;
  state?: string;
  nonce?: string;
  next: string;
}

export interface SsoStart {
  redirectUrl: string;
  transaction?: SsoTransaction;
}

/** Same-origin path only: blocks open redirects such as "//evil.example.com" (UX-ADM-05). */
export function safeNext(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  if (next.startsWith("/api/") || next.startsWith("/sign-in")) return "/";
  return next.length > 2000 ? "/" : next;
}

export class SsoService {
  private oidcConfig?: Promise<oidc.Configuration>;
  private saml?: SAML;
  readonly callbackUrl: string;

  constructor(private readonly cfg: AppConfig) {
    this.callbackUrl = new URL("/api/auth/sso/callback", cfg.appOrigin).href;
  }

  get protocol() {
    return this.cfg.sso.protocol;
  }

  private getOidc(): Promise<oidc.Configuration> {
    const o = this.cfg.sso.oidc;
    this.oidcConfig ??= oidc
      .discovery(new URL(o.issuer), o.clientId, o.clientSecret, undefined, o.allowInsecure ? { execute: [oidc.allowInsecureRequests] } : undefined)
      .catch((err) => {
        this.oidcConfig = undefined; // retry discovery on the next sign-in
        throw err;
      });
    return this.oidcConfig;
  }

  private getSaml(): SAML {
    const s = this.cfg.sso.saml;
    this.saml ??= new SAML({
      entryPoint: s.entryPoint,
      issuer: s.issuer,
      callbackUrl: this.callbackUrl,
      idpCert: s.idpCert,
      idpIssuer: s.idpIssuer,
      audience: s.issuer,
      wantAssertionsSigned: true,
      // Decision: most IdPs sign the assertion; a signed envelope is not required on top of it.
      wantAuthnResponseSigned: false,
      validateInResponseTo: ValidateInResponseTo.never,
      identifierFormat: "urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress",
    });
    return this.saml;
  }

  async start(nextRaw: unknown): Promise<SsoStart> {
    const next = safeNext(nextRaw);
    if (this.protocol === "saml") {
      return { redirectUrl: await this.getSaml().getAuthorizeUrlAsync(next, undefined, {}) };
    }
    const config = await this.getOidc();
    const verifier = oidc.randomPKCECodeVerifier();
    const state = oidc.randomState();
    const nonce = oidc.randomNonce();
    const url = oidc.buildAuthorizationUrl(config, {
      redirect_uri: this.callbackUrl,
      scope: "openid email profile",
      response_mode: "form_post",
      code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
      code_challenge_method: "S256",
      state,
      nonce,
    });
    return { redirectUrl: url.href, transaction: { verifier, state, nonce, next } };
  }

  /** Validates the IdP's response; returns the signed-in identity's email and the page to return to. */
  async finish(body: Record<string, string>, tx: SsoTransaction | undefined): Promise<{ email: string; next: string }> {
    if (this.protocol === "saml") {
      if (!body.SAMLResponse) throw new SsoError("missing SAMLResponse");
      let profile;
      try {
        ({ profile } = await this.getSaml().validatePostResponseAsync({ SAMLResponse: body.SAMLResponse }));
      } catch (err) {
        throw new SsoError(`SAML response rejected: ${(err as Error).message}`);
      }
      const email = (profile?.email as string | undefined) ?? profile?.nameID;
      if (!email) throw new SsoError("SAML assertion has no email");
      return { email: email.toLowerCase(), next: safeNext(body.RelayState) };
    }

    if (!tx?.verifier || !tx.state) throw new SsoError("no sign-in in progress");
    if (body.error) throw new SsoError(`provider returned ${body.error}`);
    const config = await this.getOidc();
    const request = new Request(this.callbackUrl, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(body),
    });
    try {
      const tokens = await oidc.authorizationCodeGrant(config, request, {
        pkceCodeVerifier: tx.verifier,
        expectedState: tx.state,
        expectedNonce: tx.nonce,
      });
      const email = tokens.claims()?.email;
      if (typeof email !== "string" || !email) throw new SsoError("ID token has no email");
      return { email: email.toLowerCase(), next: safeNext(tx.next) };
    } catch (err) {
      if (err instanceof SsoError) throw err;
      throw new SsoError(`OIDC response rejected: ${(err as Error).message}`);
    }
  }
}
