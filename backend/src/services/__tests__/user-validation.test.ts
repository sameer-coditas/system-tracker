import { describe, expect, it } from "vitest";
import { validateUserInput } from "../user.service";

const base = { name: "Lena Brooks", email: "lena.brooks@example.com", timezone: "Europe/London" };

describe("User validation", () => {
  it("TC-ADM-013 — exactly one of three global roles", () => {
    for (const role of ["admin", "responder", "viewer"]) {
      const r = validateUserInput({ ...base, role }, { partial: false });
      expect(r.ok, role).toBe(true);
    }
    const rejected: unknown[] = [undefined, null, "", "IC", "Comms Lead", "Scribe", "SME", ["admin", "viewer"], "Admin "];
    for (const role of rejected) {
      const r = validateUserInput({ ...base, role }, { partial: false });
      expect(r.ok, JSON.stringify(role)).toBe(false);
      if (!r.ok) expect(r.fields.role).toBe("Choose one global role: Admin, Responder or Viewer");
    }
  });
});
