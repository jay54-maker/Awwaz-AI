import { AuthForm } from '@/components/AuthForm';
import { PageTransition } from '@/components/PageTransition';

export function Login() {
  return (
    <PageTransition>
      <AuthForm mode="login" />
    </PageTransition>
  );
}
