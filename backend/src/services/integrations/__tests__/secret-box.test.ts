import { describe, expect, it } from "vitest";
import { createSecretBox } from "../secret-box";

const KEY = Buffer.alloc(32, 7).toString("base64");

describe("secret box (BR-4)", () => {
  it("encrypts so the stored value never contains the plain secret, and decrypts it back", () => {
    const box = createSecretBox(KEY);
    const sealed = box.seal("smtp-password-123");
    expect(sealed).not.toContain("smtp-password-123");
    expect(box.open(sealed)).toBe("smtp-password-123");
    // A fresh IV each time.
    expect(box.seal("smtp-password-123")).not.toBe(sealed);
  });

  it("refuses a tampered value and a wrong key", () => {
    const box = createSecretBox(KEY);
    const sealed = box.seal("s3cret");
    const tampered = sealed.slice(0, -2) + (sealed.endsWith("A") ? "B" : "A") + sealed.slice(-1);
    expect(() => box.open(tampered)).toThrow();
    expect(() => createSecretBox(Buffer.alloc(32, 9).toString("base64")).open(sealed)).toThrow();
  });

  it("requires a 32-byte key", () => {
    expect(() => createSecretBox("")).toThrow(/INTEGRATIONS_SECRET_KEY/);
    expect(() => createSecretBox(Buffer.alloc(16).toString("base64"))).toThrow(/32 bytes/);
  });
});
