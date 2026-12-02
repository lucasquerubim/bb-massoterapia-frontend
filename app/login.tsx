import { AuthShell } from "@/components/layout";
import { LoginForm } from "@/features/auth";

export default function LoginRoute() {
  return (
    <AuthShell>
      <LoginForm role="colaborador" />
    </AuthShell>
  );
}
