import Link from "next/link";
import { signUp } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";

export default function SignupPage() {
  return (
    <AuthForm
      title="Join CookShare"
      description="Create an account to share your recipes"
      submitLabel="Sign up"
      action={signUp}
      fields={[
        { name: "username", label: "Username", type: "text", placeholder: "chef_anna" },
        { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
        { name: "password", label: "Password", type: "password" },
      ]}
      footer={
        <Link href="/login" className="text-orange-600 hover:underline">
          Already have an account? Log in
        </Link>
      }
    />
  );
}
