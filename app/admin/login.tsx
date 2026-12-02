import { AuthShell } from "@/components/layout";
import { LoginForm } from "@/features/auth";

/** Login administrativo. Fica FORA do grupo (painel) para não haver laço de redirecionamento, como na web. */
export default function AdminLoginRoute() {
  return (
    <AuthShell>
      <LoginForm role="admin" />
    </AuthShell>
  );
}
