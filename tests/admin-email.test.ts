import { describe, expect, it } from "vitest";
import { isAdmin } from "@/domain/admin";

const env = { ADMIN_EMAIL: " Rav@Example.com " };

describe("administração só com o e-mail do Rav", () => {
  it("aceita o e-mail configurado com o papel admin", () => {
    expect(isAdmin({ role: "admin", email: "rav@example.com" }, env)).toBe(true);
  });
  it("recusa outro e-mail mesmo com o papel admin no banco", () => {
    expect(isAdmin({ role: "admin", email: "outro@example.com" }, env)).toBe(false);
  });
  it("recusa o e-mail do Rav sem o papel admin", () => {
    expect(isAdmin({ role: "member", email: "rav@example.com" }, env)).toBe(false);
  });
  it("sem ADMIN_EMAIL ninguém é administrador", () => {
    expect(isAdmin({ role: "admin", email: "rav@example.com" }, {})).toBe(false);
    expect(isAdmin({ role: "admin", email: "" }, { ADMIN_EMAIL: "  " })).toBe(false);
  });
});
