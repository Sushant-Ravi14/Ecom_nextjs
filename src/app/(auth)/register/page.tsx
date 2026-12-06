import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import { RegisterForm } from "@/components/RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const user = await getSessionUser();
  if (user) {
    redirect("/");
  }

  const sp = await searchParams;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-4 py-12">
      <RegisterForm callbackUrl={sp.callbackUrl} />
    </div>
  );
}
