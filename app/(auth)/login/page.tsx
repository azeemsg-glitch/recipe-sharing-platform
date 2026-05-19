import Link from "next/link";
import { signIn } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { redirect } = await searchParams;

  return (
    <AuthForm
      title="Welcome back"
      description="Sign in to share and save recipes"
      submitLabel="Log in"
      action={signIn}
      redirect={redirect}
      fields={[
        { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
        { name: "password", label: "Password", type: "password" },
      ]}
      footer={
        <>
          <Link href="/signup" className="text-orange-600 hover:underline">
            Create an account
          </Link>
          {" · "}
          <Link href="/reset-password" className="text-orange-600 hover:underline">
            Forgot password?
          </Link>
        </>
      }
    />
  );
}
