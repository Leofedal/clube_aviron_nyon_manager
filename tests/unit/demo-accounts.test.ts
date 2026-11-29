import { afterEach, describe, expect, it } from "vitest";
import { DEMO_ADMIN_EMAIL, DEMO_MEMBER_EMAIL, isProtectedDemoAccount } from "@/lib/demo-accounts";

const original = process.env.DEMO_LOGIN;
afterEach(() => {
  if (original === undefined) delete process.env.DEMO_LOGIN;
  else process.env.DEMO_LOGIN = original;
});

describe("comptes de démonstration protégés", () => {
  it("protège les deux comptes en mode démonstration, insensible à la casse", () => {
    process.env.DEMO_LOGIN = "true";
    expect(isProtectedDemoAccount(DEMO_ADMIN_EMAIL)).toBe(true);
    expect(isProtectedDemoAccount(DEMO_MEMBER_EMAIL)).toBe(true);
    expect(isProtectedDemoAccount(" Admin@Aviron.Example ")).toBe(true);
    expect(isProtectedDemoAccount("julie.favre@aviron.example")).toBe(false);
  });
  it("ne protège rien hors mode démonstration", () => {
    delete process.env.DEMO_LOGIN;
    expect(isProtectedDemoAccount(DEMO_ADMIN_EMAIL)).toBe(false);
    process.env.DEMO_LOGIN = "false";
    expect(isProtectedDemoAccount(DEMO_MEMBER_EMAIL)).toBe(false);
  });
});
