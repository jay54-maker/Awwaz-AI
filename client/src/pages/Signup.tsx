import { AuthForm } from '@/components/AuthForm';
import { PageTransition } from '@/components/PageTransition';

export function Signup() {
  return (
    <PageTransition>
      <AuthForm mode="signup" />
    </PageTransition>
  );
}
