import { AuthForm } from "@/components/auth-form";

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-[var(--bf-paper)]">
      <AuthForm mode="signup" />
    </main>
  );
}
