import { requireUser } from "@/lib/auth/session";
import { DEMO_ACCOUNT_LOCKED_MESSAGE, isProtectedDemoAccount } from "@/lib/demo-accounts";
import { PageHeader } from "@/components/layout/page-header";
import { PasswordForm } from "./password-form";

export const metadata = { title: "Mon compte" };

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Mon compte" description={`${user.firstName} ${user.lastName} · ${user.email}`} />
      {isProtectedDemoAccount(user.email) ? (
        <p className="bg-card text-muted-foreground rounded-xl border p-5 text-sm">{DEMO_ACCOUNT_LOCKED_MESSAGE}</p>
      ) : (
        <PasswordForm />
      )}
    </div>
  );
}
