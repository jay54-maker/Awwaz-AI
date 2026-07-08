import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';

export function AuthLayout() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <Outlet />
    </main>
  );
}
