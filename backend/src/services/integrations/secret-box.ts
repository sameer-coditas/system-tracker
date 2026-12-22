// BR-4 / NFR-05: integration secrets are stored encrypted (AES-256-GCM). Format: v1.<iv>.<tag>.<ciphertext> (base64url).
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export interface SecretBox {
  seal(plain: string): string;
  open(sealed: string): string;
}

export function createSecretBox(keyBase64: string): SecretBox {
  if (!keyBase64) throw new Error("INTEGRATIONS_SECRET_KEY must be set to store integration secrets");
  const key = Buffer.from(keyBase64, "base64");
  if (key.length !== 32) throw new Error("INTEGRATIONS_SECRET_KEY must be 32 bytes, base64-encoded");
  return {
    seal(plain) {
      const iv = randomBytes(12);
      const cipher = createCipheriv("aes-256-gcm", key, iv);
      const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
      return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
    },
    open(sealed) {
      const [v, iv, tag, data] = sealed.split(".");
      if (v !== "v1" || !iv || !tag || data === undefined) throw new Error("Unrecognised secret format");
      const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"));
      decipher.setAuthTag(Buffer.from(tag, "base64url"));
      return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
    },
  };
}

/** Defers the key check until a secret is actually sealed or opened, so the app starts without integrations configured. */
export function lazySecretBox(keyBase64: string | undefined): SecretBox {
  let box: SecretBox | undefined;
  const get = () => (box ??= createSecretBox(keyBase64 ?? ""));
  return { seal: (p) => get().seal(p), open: (s) => get().open(s) };
}
