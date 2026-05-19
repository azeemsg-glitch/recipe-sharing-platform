import Link from "next/link";
import { resetPassword } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";

export default function ResetPasswordPage() {
  return (
    <AuthForm
      title="Reset password"
      description="We'll email you a link to reset your password"
      submitLabel="Send reset link"
      action={resetPassword}
      fields={[
        { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
      ]}
      footer={
        <Link href="/login" className="text-orange-600 hover:underline">
          Back to login
        </Link>
      }
    />
  );
}
