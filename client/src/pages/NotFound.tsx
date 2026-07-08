import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function NotFound() {
  return (
    <main className="container flex min-h-screen flex-col items-start justify-center gap-4">
      <p className="text-sm font-medium text-orange-200">404</p>
      <h1 className="text-3xl font-semibold text-white">Page not found</h1>
      <Button asChild>
        <Link to="/">Go home</Link>
      </Button>
    </main>
  );
}
