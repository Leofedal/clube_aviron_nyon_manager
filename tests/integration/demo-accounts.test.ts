import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { DomainError } from "@/lib/errors";
import { DEMO_MEMBER_EMAIL } from "@/lib/demo-accounts";
import { changeOwnPassword, resetMemberPassword, updateMember } from "@/lib/services/members";
import { hashPassword } from "@/lib/auth/password";
import { actorOf, makeUser, resetDb } from "../helpers";

const original = process.env.DEMO_LOGIN;

async function expectForbidden(p: Promise<unknown>) {
  await expect(p).rejects.toSatisfy((e: unknown) => e instanceof DomainError && e.code === "FORBIDDEN");
}

async function makeDemoMember() {
  return prisma.user.create({
    data: {
      firstName: "Marc",
      lastName: "Dubois",
      email: DEMO_MEMBER_EMAIL,
      passwordHash: await hashPassword("aviron-demo-2026"),
    },
  });
}

const base = { firstName: "Marc", lastName: "Dubois", email: DEMO_MEMBER_EMAIL, role: "MEMBER" as const, isActive: true };

beforeEach(async () => {
  await resetDb();
  process.env.DEMO_LOGIN = "true";
});
afterEach(() => {
  if (original === undefined) delete process.env.DEMO_LOGIN;
  else process.env.DEMO_LOGIN = original;
});
afterAll(() => prisma.$disconnect());

describe("Comptes de démonstration protégés (DEMO_LOGIN=true)", () => {
  it("refuse le changement de mot de passe, la réinitialisation, la désactivation, le changement d'e-mail ou de rôle", async () => {
    const admin = await makeUser({ role: "ADMIN" });
    const marc = await makeDemoMember();
    await expectForbidden(changeOwnPassword(marc.id, "aviron-demo-2026", "nouveau-mot-de-passe"));
    await expectForbidden(resetMemberPassword(actorOf(admin), marc.id));
    await expectForbidden(updateMember(actorOf(admin), marc.id, { ...base, isActive: false }));
    await expectForbidden(updateMember(actorOf(admin), marc.id, { ...base, email: "autre@aviron.example" }));
    await expectForbidden(updateMember(actorOf(admin), marc.id, { ...base, role: "ADMIN" }));
    const after = await prisma.user.findUniqueOrThrow({ where: { id: marc.id } });
    expect(after.passwordHash).toBe(marc.passwordHash);
    expect(after.isActive).toBe(true);
  });

  it("autorise encore le changement de prénom / nom", async () => {
    const admin = await makeUser({ role: "ADMIN" });
    const marc = await makeDemoMember();
    const u = await updateMember(actorOf(admin), marc.id, { ...base, firstName: "Marco" });
    expect(u.firstName).toBe("Marco");
  });

  it("hors mode démonstration, aucune restriction", async () => {
    delete process.env.DEMO_LOGIN;
    const admin = await makeUser({ role: "ADMIN" });
    const marc = await makeDemoMember();
    await expect(resetMemberPassword(actorOf(admin), marc.id)).resolves.toBeTypeOf("string");
  });
});
